package com.opintel.infrastructure.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

/**
 * Habilita o preenchimento automático de {@code created_at}, {@code updated_at},
 * {@code created_by} e {@code updated_by}.
 *
 * <p>Enquanto a autenticação real não existe, o ator é registrado como
 * {@code system}. Quando a Fase 1 introduzir o usuário autenticado, o nome
 * virá do {@link SecurityContextHolder} sem alterar as entidades.</p>
 */
@Configuration
@EnableJpaAuditing
public class JpaAuditingConfig {

    private static final String SYSTEM_ACTOR = "system";

    @Bean
    AuditorAware<String> auditorAware() {
        return () -> {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null
                    || !authentication.isAuthenticated()
                    || authentication instanceof AnonymousAuthenticationToken) {
                return Optional.of(SYSTEM_ACTOR);
            }
            return Optional.of(authentication.getName());
        };
    }
}
