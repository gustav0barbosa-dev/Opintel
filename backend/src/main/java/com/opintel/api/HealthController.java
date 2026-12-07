package com.opintel.api;

import com.opintel.api.dto.HealthResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;

/**
 * Endpoint público usado para verificar a disponibilidade da API.
 */
@RestController
@Tag(name = "Health", description = "Disponibilidade da API")
public class HealthController {

    @GetMapping("/api/v1/health")
    @Operation(summary = "Verifica se a API está disponível")
    public HealthResponse health() {
        return new HealthResponse("UP", "OpIntel", "v1", Instant.now());
    }
}
