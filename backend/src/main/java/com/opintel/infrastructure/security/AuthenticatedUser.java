package com.opintel.infrastructure.security;

import java.util.Set;

/**
 * Usuário autenticado da requisição, com a organização ativa resolvida a partir
 * da sessão. Serviços usam este contrato para isolar consultas por tenant.
 */
public record AuthenticatedUser(
        String id,
        String name,
        String email,
        String organizationId,
        String organizationName,
        Set<String> roles,
        Set<String> permissions
) {

    public boolean hasPermission(String permission) {
        return permissions.contains(permission);
    }
}
