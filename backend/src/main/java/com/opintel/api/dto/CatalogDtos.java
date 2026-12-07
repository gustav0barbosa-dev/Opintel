package com.opintel.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

/**
 * Contratos de categorias e prioridades.
 */
public final class CatalogDtos {

    private CatalogDtos() {
    }

    public record CategoryView(
            String id,
            String name,
            String description,
            String color,
            String status,
            Integer sortOrder,
            Instant createdAt,
            Instant updatedAt
    ) {
    }

    public record CategoryRequest(
            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres.")
            String name,

            @Size(max = 500, message = "A descrição deve ter no máximo 500 caracteres.")
            String description,

            @Size(max = 24, message = "A cor deve ter no máximo 24 caracteres.")
            String color,

            @NotBlank(message = "O status é obrigatório.")
            @Pattern(regexp = "Ativo|Inativo", message = "Status inválido.")
            String status,

            @NotNull(message = "A ordem é obrigatória.")
            @Min(value = 0, message = "A ordem não pode ser negativa.")
            Integer sortOrder
    ) {
    }

    public record PriorityView(
            String id,
            String name,
            Integer level,
            String color,
            String status,
            Integer sortOrder,
            Instant createdAt,
            Instant updatedAt
    ) {
    }

    public record PriorityRequest(
            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 60, message = "O nome deve ter no máximo 60 caracteres.")
            String name,

            @NotNull(message = "O nível é obrigatório.")
            @Min(value = 1, message = "O nível mínimo é 1.")
            @Max(value = 9, message = "O nível máximo é 9.")
            Integer level,

            @Size(max = 24, message = "A cor deve ter no máximo 24 caracteres.")
            String color,

            @NotBlank(message = "O status é obrigatório.")
            @Pattern(regexp = "Ativo|Inativo", message = "Status inválido.")
            String status,

            @NotNull(message = "A ordem é obrigatória.")
            @Min(value = 0, message = "A ordem não pode ser negativa.")
            Integer sortOrder
    ) {
    }
}
