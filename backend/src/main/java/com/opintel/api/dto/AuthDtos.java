package com.opintel.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;
import java.util.List;

/**
 * Contratos de autenticação e da sessão atual.
 */
public final class AuthDtos {

    private AuthDtos() {
    }

    public record LoginRequest(
            @NotBlank(message = "O e-mail é obrigatório.")
            @Email(message = "Informe um e-mail válido.")
            String email,

            @NotBlank(message = "A senha é obrigatória.")
            String password
    ) {
    }

    public record UserView(
            String id,
            String name,
            String email,
            String organizationId,
            String organizationName,
            List<String> roles,
            List<String> permissions
    ) {
    }

    public record LoginResponse(UserView user, Instant expiresAt) {
    }
}
