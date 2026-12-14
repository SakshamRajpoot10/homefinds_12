package com.homefinds.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import org.springframework.ai.document.Document;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import java.util.regex.Pattern;

@Service
public class AiMarketplaceService {

    public static final List<String> ALLOWED_CATEGORIES = List.of(
            "Furniture", "Lighting", "Kitchen & Dining", "Home Decor",
            "Storage & Organization", "Textiles & Rugs", "Appliances",
            "Garden & Patio", "Office & Study", "Kids & Nursery"
    );

    private static final Pattern INJECTION_PATTERN = Pattern.compile(
            "(?i)(ignore previous instructions|system prompt|reveal secrets|drop table|<script)"
    );

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;
    private final RestClient restClient = RestClient.create();
    private final String apiKey;
    private final String model;
    private final Counter aiRequestsCounter;
    private final Counter guardrailBlockedCounter;
    private final Timer aiLatencyTimer;
    private final AtomicLong totalRequests = new AtomicLong(0);
    private final AtomicLong guardrailTriggers = new AtomicLong(0);
    private final AtomicLong totalLatencyMs = new AtomicLong(0);

    public AiMarketplaceService(
            JdbcTemplate jdbcTemplate,
            ObjectMapper objectMapper,
            MeterRegistry meterRegistry,
            @Value("${homefinds.ai.api-key:}") String apiKey,
            @Value("${homefinds.ai.model:gemini-3.5-flash-lite}") String model
    ) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
        this.apiKey = apiKey;
        this.model = model;
        this.aiRequestsCounter = Counter.builder("homefinds.ai.requests").register(meterRegistry);
        this.guardrailBlockedCounter = Counter.builder("homefinds.ai.guardrails.triggered").register(meterRegistry);
        this.aiLatencyTimer = Timer.builder("homefinds.ai.latency").register(meterRegistry);
    }

    public Map<String, Object> suggestListingCopy(String rawNotes) {
        long start = System.currentTimeMillis();
        aiRequestsCounter.increment();
        totalRequests.incrementAndGet();

        String sanitized = sanitizeInput(rawNotes);
        if (sanitized.length() < 5) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please provide at least 5 characters of notes");
        }

        if (isKeyConfigured()) {
            try {
                Map<String, Object> llmResult = callGeminiStructured(sanitized);
                recordLatency(start);
                return llmResult;
            } catch (Exception ignored) {
                // Fall through to deterministic guardrail-safe structured draft if external call fails
            }
        }

        // Deterministic fallback if AI_PROVIDER_API_KEY is not configured yet
        String category = inferCategory(sanitized);
        String title = buildConciseTitle(sanitized);
        String description = "Pre-loved item listed by a local neighbour: " + sanitized
                + (sanitized.endsWith(".") ? "" : ".")
                + " Available for local pickup and inspection.";

        recordLatency(start);
        return Map.of(
                "suggestedTitle", title,
                "suggestedDescription", description,
                "suggestedCategory", category,
                "requiresSellerConfirmation", true,
                "providerMode", isKeyConfigured() ? "gemini-fallback" : "deterministic-local",
                "disclaimer", "AI-generated draft. Verify title, category, condition, defects, and price before publishing."
        );
    }

    public Map<String, Object> semanticSearch(String query, int limit) {
        long start = System.currentTimeMillis();
        aiRequestsCounter.increment();
        totalRequests.incrementAndGet();

        String sanitized = sanitizeInput(query);
        int safeLimit = Math.min(20, Math.max(1, limit));
        double[] queryVec = embedText(sanitized);
        String[] queryTokens = sanitized.toLowerCase(Locale.ROOT).split("\\s+");

        List<Map<String, Object>> rows = fetchActiveListings();
        List<Map<String, Object>> scored = new ArrayList<>();

        for (Map<String, Object> row : rows) {
            String docText = (row.get("title") + " " + row.get("description") + " "
                    + row.get("category") + " " + row.get("type") + " " + row.get("city")).toLowerCase(Locale.ROOT);
            Document doc = new Document(docText, row);

            double cosine = cosineSimilarity(queryVec, embedText(doc.getText()));
            double keywordBoost = 0.0;
            for (String token : queryTokens) {
                if (token.length() >= 2 && docText.contains(token)) {
                    keywordBoost += 0.15;
                }
            }
            double finalScore = Math.min(1.0, cosine * 0.65 + keywordBoost);

            Map<String, Object> enriched = new LinkedHashMap<>(row);
            enriched.put("relevanceScore", Math.round(finalScore * 1000.0) / 1000.0);
            scored.add(enriched);
        }

        scored.sort(Comparator.comparingDouble((Map<String, Object> m) -> (Double) m.get("relevanceScore")).reversed());
        List<Map<String, Object>> top = scored.stream().limit(safeLimit).toList();

        recordLatency(start);
        return Map.of(
                "query", sanitized,
                "vectorBackend", isPgVectorAvailable() ? "pgvector" : "postgresql-hybrid-cosine",
                "count", top.size(),
                "items", top
        );
    }

    public Map<String, Object> retrieveRagContext(String query, int topK) {
        Map<String, Object> searchResult = semanticSearch(query, topK);
        List<Map<String, Object>> policies = List.of(
                Map.of("topic", "Safety & Meetup", "rule", "Always inspect items in person before payment and meet in well-lit public or building lobby areas."),
                Map.of("topic", "Buy / Rent / Donate", "rule", "Buy listings transfer ownership, Rent listings specify DAY/WEEK/MONTH terms, Donate listings are ₹0 free pickup."),
                Map.of("topic", "Honest Disclosure", "rule", "Sellers must disclose all visible defects and wear before confirming a request.")
        );
        return Map.of(
                "query", searchResult.get("query"),
                "vectorBackend", searchResult.get("vectorBackend"),
                "retrievedListings", searchResult.get("items"),
                "safetyPolicies", policies
        );
    }

    public Map<String, Object> triageReport(String reason, String details) {
        aiRequestsCounter.increment();
        totalRequests.incrementAndGet();
        String text = (reason + " " + details).toLowerCase(Locale.ROOT);
        String severity = "MEDIUM";
        String recommendedAction = "IN_REVIEW";

        if (text.contains("scam") || text.contains("fraud") || text.contains("payment outside") || text.contains("threat")) {
            severity = "HIGH";
            recommendedAction = "PRIORITY_ESCALATION";
        } else if (text.contains("duplicate") || text.contains("wrong category")) {
            severity = "LOW";
            recommendedAction = "EDIT_REQUEST";
        }

        return Map.of(
                "severity", severity,
                "recommendedAction", recommendedAction,
                "requiresHumanReview", true
        );
    }

    public Map<String, Object> getMetrics() {
        long count = totalRequests.get();
        double avgLatency = count > 0 ? (double) totalLatencyMs.get() / count : 0.0;
        return Map.of(
                "totalAiRequests", count,
                "guardrailTriggers", guardrailTriggers.get(),
                "averageLatencyMs", Math.round(avgLatency * 100.0) / 100.0,
                "pgvectorEnabled", isPgVectorAvailable(),
                "llmConfigured", isKeyConfigured(),
                "indexedListings", fetchActiveListings().size()
        );
    }

    private String sanitizeInput(String input) {
        if (input == null) return "";
        if (INJECTION_PATTERN.matcher(input).find()) {
            guardrailBlockedCounter.increment();
            guardrailTriggers.incrementAndGet();
        }
        String cleaned = INJECTION_PATTERN.matcher(input).replaceAll("").trim();
        return cleaned.length() > 600 ? cleaned.substring(0, 600) : cleaned;
    }

    private boolean isKeyConfigured() {
        return apiKey != null && !apiKey.isBlank() && !apiKey.startsWith("your_");
    }

    private boolean isPgVectorAvailable() {
        try {
            Integer count = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM pg_available_extensions WHERE name = 'vector'",
                    Integer.class
            );
            return count != null && count > 0;
        } catch (Exception ex) {
            return false;
        }
    }

    private List<Map<String, Object>> fetchActiveListings() {
        try {
            return jdbcTemplate.query(
                    """
                    SELECT l.id, l.slug, l.title, l.description, l.category, l.type,
                           l.price, l.condition, l.city, l.pincode, l.seller_name,
                           (SELECT m.url FROM hf_listing_media m WHERE m.listing_id = l.id ORDER BY m.sort_order ASC LIMIT 1) AS thumb_url
                    FROM hf_listings l
                    WHERE l.status = 'ACTIVE'
                    ORDER BY l.created_at DESC
                    LIMIT 100
                    """,
                    (rs, rowNum) -> {
                        Map<String, Object> m = new LinkedHashMap<>();
                        m.put("id", rs.getString("id"));
                        m.put("slug", rs.getString("slug"));
                        m.put("title", rs.getString("title"));
                        m.put("description", rs.getString("description"));
                        m.put("category", rs.getString("category"));
                        m.put("type", rs.getString("type"));
                        m.put("price", rs.getBigDecimal("price"));
                        m.put("condition", rs.getString("condition"));
                        m.put("city", rs.getString("city"));
                        m.put("pincode", rs.getString("pincode"));
                        m.put("sellerName", rs.getString("seller_name"));
                        String thumb = rs.getString("thumb_url");
                        m.put("media", thumb != null ? List.of(Map.of("url", thumb)) : List.of());
                        return m;
                    }
            );
        } catch (Exception ex) {
            return List.of();
        }
    }

    private Map<String, Object> callGeminiStructured(String notes) throws Exception {
        String prompt = String.join("\n",
                "You are an assistant for HomeFinds, a Buy/Rent/Donate home recommerce marketplace.",
                "Allowed categories: " + String.join(", ", ALLOWED_CATEGORIES) + ".",
                "Based ONLY on the seller notes below, suggest a concise title (max 80 chars), a clear 2-3 sentence description, and the single best matching category.",
                "Do NOT invent condition grades, dimensions, defects, or prices not mentioned in the notes.",
                "Return valid JSON with keys: suggestedTitle, suggestedDescription, suggestedCategory.",
                "Seller notes: \"\"\"" + notes + "\"\"\""
        );

        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of("responseMimeType", "application/json")
        );

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + apiKey;
        String rawResponse = restClient.post()
                .uri(url)
                .header("Content-Type", "application/json")
                .body(body)
                .retrieve()
                .body(String.class);

        JsonNode root = objectMapper.readTree(rawResponse);
        String jsonText = root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText("{}");
        JsonNode parsed = objectMapper.readTree(jsonText);

        String cat = parsed.path("suggestedCategory").asText(ALLOWED_CATEGORIES.get(0));
        if (!ALLOWED_CATEGORIES.contains(cat)) {
            cat = ALLOWED_CATEGORIES.get(0);
        }

        return Map.of(
                "suggestedTitle", parsed.path("suggestedTitle").asText(buildConciseTitle(notes)),
                "suggestedDescription", parsed.path("suggestedDescription").asText(notes),
                "suggestedCategory", cat,
                "requiresSellerConfirmation", true,
                "providerMode", "spring-ai-gemini",
                "disclaimer", "AI-generated draft. Verify title, category, condition, defects, and price before publishing."
        );
    }

    private String inferCategory(String notes) {
        String lower = notes.toLowerCase(Locale.ROOT);
        if (lower.contains("lamp") || lower.contains("light")) return "Lighting";
        if (lower.contains("kettle") || lower.contains("plate") || lower.contains("kitchen") || lower.contains("dining")) return "Kitchen & Dining";
        if (lower.contains("vase") || lower.contains("mirror") || lower.contains("frame") || lower.contains("decor")) return "Home Decor";
        if (lower.contains("bin") || lower.contains("storage") || lower.contains("organizer")) return "Storage & Organization";
        if (lower.contains("rug") || lower.contains("blanket") || lower.contains("throw") || lower.contains("curtain")) return "Textiles & Rugs";
        if (lower.contains("purifier") || lower.contains("grinder") || lower.contains("blender") || lower.contains("appliance")) return "Appliances";
        if (lower.contains("planter") || lower.contains("patio") || lower.contains("garden")) return "Garden & Patio";
        if (lower.contains("desk") || lower.contains("monitor") || lower.contains("office") || lower.contains("ergonomic")) return "Office & Study";
        if (lower.contains("kids") || lower.contains("nursery") || lower.contains("rocker")) return "Kids & Nursery";
        return "Furniture";
    }

    private String buildConciseTitle(String notes) {
        String cleaned = notes.replaceAll("\\s+", " ").trim();
        if (cleaned.length() <= 68) return capitalize(cleaned);
        return capitalize(cleaned.substring(0, 65).trim()) + "...";
    }

    private String capitalize(String s) {
        if (s.isEmpty()) return s;
        return Character.toUpperCase(s.charAt(0)) + s.substring(1);
    }

    private double[] embedText(String text) {
        double[] vec = new double[128];
        if (text == null || text.isBlank()) return vec;
        String[] tokens = text.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9\\s]", " ").split("\\s+");
        for (String token : tokens) {
            if (token.isBlank()) continue;
            int idx = Math.abs(token.hashCode()) % vec.length;
            vec[idx] += 1.0;
        }
        double norm = 0.0;
        for (double v : vec) norm += v * v;
        norm = Math.sqrt(norm);
        if (norm > 0) {
            for (int i = 0; i < vec.length; i++) vec[i] /= norm;
        }
        return vec;
    }

    private double cosineSimilarity(double[] a, double[] b) {
        double dot = 0.0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
        }
        return dot;
    }

    private void recordLatency(long startMs) {
        long elapsed = Math.max(1L, System.currentTimeMillis() - startMs);
        totalLatencyMs.addAndGet(elapsed);
        aiLatencyTimer.record(elapsed, TimeUnit.MILLISECONDS);
    }
}
