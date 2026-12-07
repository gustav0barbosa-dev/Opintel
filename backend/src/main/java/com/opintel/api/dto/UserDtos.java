package com.opintel.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

/**
 * Contratos de usuários da organização.
 */
public final class UserDtos {

    private UserDtos() {
    }

    public record RoleSummary(String id, String code, String name) {
    }

    public record UserView(
            String id,
            String name,
            String email,
            String status,
            List<RoleSummary> roles,
            Instant lastLoginAt,
            Instant createdAt,
            Instant updatedAt
    ) {
    }

    public record CreateUserRequest(
            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 255, message = "O nome deve ter no máximo 255 caracteres.")
            String name,

            @NotBlank(message = "O e-mail é obrigatório.")
            @Email(message = "Informe um e-mail válido.")
            @Size(max = 255, message = "O e-mail deve ter no máximo 255 caracteres.")
            String email,

            @NotBlank(message = "A senha é obrigatória.")
            @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres.")
            String password,

            @NotEmpty(message = "Selecione ao menos um papel.")
            List<String> roleIds
    ) {
    }

    public record UpdateUserRequest(
            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 255, message = "O nome deve ter no máximo 255 caracteres.")
            String name,

            @NotBlank(message = "O e-mail é obrigatório.")
            @Email(message = "Informe um e-mail válido.")
            @Size(max = 255, message = "O e-mail deve ter no máximo 255 caracteres.")
            String email,

            @NotBlank(message = "O status é obrigatório.")
            @Pattern(regexp = "Ativo|Inativo", message = "Status inválido.")
            String status,

            @NotEmpty(message = "Selecione ao menos um papel.")
            List<String> roleIds,

            @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres.")
            String password
    ) {
    }
}
