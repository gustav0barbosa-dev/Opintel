package com.opintel.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

/**
 * Contratos de equipes e membros.
 */
public final class TeamDtos {

    private TeamDtos() {
    }

    public record MemberView(String id, String name, String email) {
    }

    public record TeamView(
            String id,
            String name,
            String description,
            String status,
            String areaId,
            String areaName,
            List<MemberView> members,
            Instant createdAt,
            Instant updatedAt
    ) {
    }

    public record TeamRequest(
            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres.")
            String name,

            @Size(max = 500, message = "A descrição deve ter no máximo 500 caracteres.")
            String description,

            @NotBlank(message = "O status é obrigatório.")
            @Pattern(regexp = "Ativo|Inativo", message = "Status inválido.")
            String status,

            /** Área da equipe. Opcional para equipes legadas, validada quando informada. */
            String areaId,

            @NotNull(message = "Os membros são obrigatórios.")
            List<String> memberIds
    ) {
    }
}
