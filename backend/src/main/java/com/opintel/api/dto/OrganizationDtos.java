package com.opintel.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

/**
 * Contratos da organização ativa.
 */
public final class OrganizationDtos {

    private OrganizationDtos() {
    }

    public record OrganizationView(
            String id,
            String name,
            String subdomain,
            String status,
            String plan,
            Instant createdAt,
            Instant updatedAt
    ) {
    }

    public record UpdateOrganizationRequest(
            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 255, message = "O nome deve ter no máximo 255 caracteres.")
            String name,

            @NotBlank(message = "O subdomínio é obrigatório.")
            @Size(max = 120, message = "O subdomínio deve ter no máximo 120 caracteres.")
            @Pattern(regexp = "^[a-z0-9]([a-z0-9-]*[a-z0-9])?$",
                    message = "Use apenas letras minúsculas, números e hífen.")
            String subdomain,

            @NotBlank(message = "O status é obrigatório.")
            @Pattern(regexp = "Ativo|Inativo|Suspenso", message = "Status inválido.")
            String status,

            @NotBlank(message = "O plano é obrigatório.")
            @Pattern(regexp = "Gratis|Pro|Enterprise", message = "Plano inválido.")
            String plan
    ) {
    }
}
