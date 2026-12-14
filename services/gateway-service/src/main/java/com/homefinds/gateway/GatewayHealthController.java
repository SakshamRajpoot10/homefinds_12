package com.homefinds.gateway;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/health")
public class GatewayHealthController {

    private final RestClient restClient = RestClient.create();
    private final Map<String, String> serviceUrls;

    public GatewayHealthController(
            @Value("${homefinds.services.auth}") String authUrl,
            @Value("${homefinds.services.marketplace}") String marketplaceUrl,
            @Value("${homefinds.services.messaging}") String messagingUrl,
            @Value("${homefinds.services.ai}") String aiUrl,
            @Value("${homefinds.services.admin}") String adminUrl
    ) {
        this.serviceUrls = Map.of(
                "auth-service", authUrl,
                "marketplace-service", marketplaceUrl,
                "messaging-service", messagingUrl,
                "ai-service", aiUrl,
                "admin-service", adminUrl
        );
    }

    @GetMapping
    public Map<String, Object> health() {
        Map<String, String> services = new LinkedHashMap<>();
        serviceUrls.forEach((name, url) -> {
            try {
                restClient.get().uri(url + "/actuator/health").retrieve().toBodilessEntity();
                services.put(name, "up");
            } catch (Exception ex) {
                services.put(name, "down");
            }
        });

        return Map.of(
                "status", "ok",
                "service", "homefinds-gateway",
                "timestamp", Instant.now().toString(),
                "services", services
        );
    }
}
