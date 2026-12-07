package com.opintel.infrastructure.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;
import java.util.List;

/**
 * Configurações da aplicação lidas de {@code application.yml}.
 */
@ConfigurationProperties(prefix = "app")
public record AppProperties(Cors cors, Security security) {

    public record Cors(List<String> allowedOrigins) {
    }

    public record Security(List<String> publicPaths, Duration sessionTimeout) {
    }
}
