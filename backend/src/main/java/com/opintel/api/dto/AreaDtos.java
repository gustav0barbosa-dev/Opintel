package com.opintel.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

/**
 * Contratos de áreas e membros.
 */
public final class AreaDtos {

    private AreaDtos() {
    }

    public record AreaMemberView(String id, String name, String email) {
    }

    public record AreaView(
            String id,
            String name,
            String description,
            String status,
            String parentAreaId,
            boolean allowChildren,
            List<AreaMemberView> members,
            List<String> teamIds,
            Instant createdAt,
            Instant updatedAt
    ) {
    }

    public record AreaRequest(
            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres.")
            String name,

            @Size(max = 500, message = "A descrição deve ter no máximo 500 caracteres.")
            String description,

            @NotBlank(message = "O status é obrigatório.")
            @Pattern(regexp = "Ativo|Inativo", message = "Status inválido.")
            String status,

            String parentAreaId,

            boolean allowChildren,

            List<String> memberIds
    ) {
    }
}
