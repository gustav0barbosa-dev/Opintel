package com.opintel.infrastructure.security;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * Acesso ao usuário autenticado da requisição.
 *
 * <p>É a única fonte confiável para descobrir a organização ativa. Nenhum
 * endpoint aceita {@code organizationId} do cliente.</p>
 */
@Component
public class CurrentUserService {

    public AuthenticatedUser require() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new AccessDeniedException("Autenticação necessária.");
        }
        return new AuthenticatedUser(
                principal.getId(),
                principal.getName(),
                principal.getEmail(),
                principal.getOrganizationId(),
                principal.getOrganizationName(),
                principal.getRoles(),
                principal.getPermissions());
    }
}
