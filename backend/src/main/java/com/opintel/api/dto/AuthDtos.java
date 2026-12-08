package com.opintel.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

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

    /**
     * Cadastro do primeiro usuário e da organização em uma única transação.
     *
     * <p>{@code organizationSubdomain} é opcional: quando ausente, o backend
     * deriva um identificador seguro a partir do nome da organização.</p>
     */
    public record RegisterRequest(
            @NotBlank(message = "O nome do administrador é obrigatório.")
            @Size(max = 255, message = "O nome deve ter no máximo 255 caracteres.")
            String name,

            @NotBlank(message = "O e-mail é obrigatório.")
            @Email(message = "Informe um e-mail válido.")
            String email,

            @NotBlank(message = "A senha é obrigatória.")
            @Size(min = 8, max = 100, message = "A senha deve ter entre 8 e 100 caracteres.")
            String password,

            @NotBlank(message = "O nome da organização é obrigatório.")
            @Size(max = 255, message = "O nome da organização deve ter no máximo 255 caracteres.")
            String organizationName,

            @Size(max = 120, message = "O identificador deve ter no máximo 120 caracteres.")
            @Pattern(regexp = "^$|^[a-z0-9][a-z0-9-]*$",
                    message = "Use letras minúsculas, números e hífen no identificador.")
            String organizationSubdomain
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
