package com.opintel.api.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

/**
 * Contratos de políticas de SLA do Helpdesk.
 *
 * <p>Define como o tempo de serviço é computado: controle de pausas,
 * horário comercial, e prazo total em minutos. O SLA afeta o cálculo do
 * campo {@code paused_ms} nas instâncias de workflow.</p>
 */
public final class SlaPolicyDtos {

    private SlaPolicyDtos() {
    }

    public record Request(
            @NotBlank(message = "O código da política SLA é obrigatório.")
            @Size(max = 64, message = "O código deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[a-z0-9][a-z0-9-]*$",
                     message = "Use letras minúsculas, números e hífen no código.")
            String code,

            @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
            String description,

            boolean pauseEnabled,

            boolean businessHoursOnly,

            @DecimalMin(value = "0", message = "O prazo SLA deve ser no mínimo 0 minutos.")
            @DecimalMax(value = "525600", message = "O prazo SLA deve no máximo ser 525600 minutos (1 ano).")
            Integer slaMinutes,

            @NotNull(message = "Ordem de ordenação é obrigatória.")
            @Size(max = 11, message = "A ordem deve ter no máximo 11 caracteres.")
            Integer sortOrder

    ) {
    }

    public record SlaPolicyView(
            String id,
            String code,
            String description,
            boolean pauseEnabled,
            boolean businessHoursOnly,
            Integer slaMinutes,
            Integer sortOrder,
            boolean active,
            Instant createdAt,
            Instant updatedAt
    ) {
    }

    public record CreateRequest(
            @NotBlank(message = "O código da política SLA é obrigatório.")
            @Size(max = 64, message = "O código deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[a-z0-9][a-z0-9-]*$",
                     message = "Use letras minúsculas, números e hífen no código.")
            String code,

            @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
            String description,

            boolean pauseEnabled,

            boolean businessHoursOnly,

            @DecimalMin(value = "0", message = "O prazo SLA deve ser no mínimo 0 minutos.")
            @DecimalMax(value = "525600", message = "O prazo SLA deve no máximo ser 525600 minutos (1 ano).")
            Integer slaMinutes,

            @NotNull(message = "Ordem de ordenação é obrigatória.")
            @Size(max = 11, message = "A ordem deve ter no máximo 11 caracteres.")
            Integer sortOrder

    ) {
    }

    public record UpdateRequest(
            @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
            String description,

            boolean pauseEnabled,

            boolean businessHoursOnly,

            @DecimalMin(value = "0", message = "O prazo SLA deve ser no mínimo 0 minutos.")
            @DecimalMax(value = "525600", message = "O prazo SLA deve no máximo ser 525600 minutos (1 ano).")
            Integer slaMinutes,

            @NotNull(message = "Ordem de ordenação é obrigatória.")
            @Size(max = 11, message = "A ordem deve ter no máximo 11 caracteres.")
            Integer sortOrder

    ) {
    }
}