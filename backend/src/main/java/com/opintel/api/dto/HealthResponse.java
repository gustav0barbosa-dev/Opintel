package com.opintel.api.dto;

import java.time.Instant;

/**
 * Resposta do endpoint de health check.
 */
public record HealthResponse(
        String status,
        String application,
        String version,
        Instant timestamp
) {
}
