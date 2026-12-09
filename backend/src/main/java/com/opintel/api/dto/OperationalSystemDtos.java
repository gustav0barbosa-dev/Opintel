package com.opintel.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

/**
 * Contratos do sistema operacional (Helpdesk) configurável.
 */
public final class OperationalSystemDtos {

    private OperationalSystemDtos() {
    }

    public record CreateRequest(
            @NotBlank(message = "O nome do sistema é obrigatório.")
            @Size(max = 160, message = "O nome deve ter no máximo 160 caracteres.")
            String name,

            @NotBlank(message = "O código é obrigatório.")
            @Size(max = 64, message = "O código deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[a-z0-9][a-z0-9-]*$",
                    message = "Use letras minúsculas, números e hífen (ex.: atendimento-suporte).")
            String code,

            @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
            String description,

            @Size(max = 500, message = "A finalidade deve ter no máximo 500 caracteres.")
            String purpose
    ) {
    }

    public record UpdateRequest(
            @NotBlank(message = "O nome do sistema é obrigatório.")
            @Size(max = 160, message = "O nome deve ter no máximo 160 caracteres.")
            String name,

            @NotBlank(message = "O código é obrigatório.")
            @Size(max = 64, message = "O código deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[a-z0-9][a-z0-9-]*$",
                    message = "Use letras minúsculas, números e hífen (ex.: atendimento-suporte).")
            String code,

            @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
            String description,

            @Size(max = 500, message = "A finalidade deve ter no máximo 500 caracteres.")
            String purpose,

            @NotBlank(message = "O status é obrigatório.")
            @Pattern(regexp = "Rascunho|Validado|Publicado|Desativado",
                    message = "Status inválido. Use Rascunho, Validado, Publicado ou Desativado.")
            String status
    ) {
    }

    public record OperationalSystemView(
            String id,
            String name,
            String code,
            String description,
            String purpose,
            String status,
            Instant createdAt,
            Instant updatedAt
    ) {
    }
}
