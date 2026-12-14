package com.homefinds.ai.controller;

import com.homefinds.ai.service.AiMarketplaceService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private final AiMarketplaceService aiService;

    public AiController(AiMarketplaceService aiService) {
        this.aiService = aiService;
    }

    public record SuggestListingBody(@NotBlank String notes) {}
    public record SearchBody(@NotBlank String query, Integer limit) {}
    public record TriageBody(@NotBlank String reason, @NotBlank String details) {}

    @PostMapping("/suggest-listing")
    public Map<String, Object> suggestListing(@Valid @RequestBody SuggestListingBody body) {
        return aiService.suggestListingCopy(body.notes());
    }

    @PostMapping("/search")
    public Map<String, Object> semanticSearch(@Valid @RequestBody SearchBody body) {
        return aiService.semanticSearch(body.query(), body.limit() != null ? body.limit() : 8);
    }

    @PostMapping("/rag")
    public Map<String, Object> ragContext(@Valid @RequestBody SearchBody body) {
        return aiService.retrieveRagContext(body.query(), body.limit() != null ? body.limit() : 5);
    }

    @PostMapping("/triage-report")
    public Map<String, Object> triageReport(@Valid @RequestBody TriageBody body) {
        return aiService.triageReport(body.reason(), body.details());
    }

    @GetMapping("/metrics")
    public Map<String, Object> metrics() {
        return aiService.getMetrics();
    }
}
