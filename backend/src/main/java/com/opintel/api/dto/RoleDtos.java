package com.opintel.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Contratos de papéis e permissões.
 */
public final class RoleDtos {

    private RoleDtos() {
    }

    public record PermissionView(String code, String description, String group) {
    }

    public record RoleView(
            String id,
            String code,
            String name,
            String description,
            boolean systemRole,
            List<PermissionView> permissions
    ) {
    }

    public record RoleRequest(
            @NotBlank(message = "O código é obrigatório.")
            @Size(max = 64, message = "O código deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[A-Z][A-Z0-9_]*$", message = "Use letras maiúsculas, números e sublinhado.")
            String code,

            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres.")
            String name,

            @Size(max = 500, message = "A descrição deve ter no máximo 500 caracteres.")
            String description,

            @NotNull(message = "As permissões são obrigatórias.")
            List<String> permissions
    ) {
    }
}
