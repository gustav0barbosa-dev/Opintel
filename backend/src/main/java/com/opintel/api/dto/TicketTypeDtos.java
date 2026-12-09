package com.opintel.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;

/**
 * Contratos de tipos de ticket configuráveis.
 *
 * <p>O tipo de ticket associa o Helpdesk ao formulário de abertura, ao workflow
 * publicado e aos valores padrão do catálogo. Nenhum DTO aceita
 * {@code organizationId}: o tenant vem da sessão.</p>
 */
public final class TicketTypeDtos {

    private TicketTypeDtos() {
    }

    public record Request(
            @NotBlank(message = "O nome do tipo de ticket é obrigatório.")
            @Size(max = 160, message = "O nome deve ter no máximo 160 caracteres.")
            String name,

            @NotBlank(message = "O código do tipo de ticket é obrigatório.")
            @Size(max = 64, message = "O código deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[a-z0-9][a-z0-9-]*$",
                    message = "Use letras minúsculas, números e hífen no código.")
            String code,

            @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
            String description,

            @Size(max = 64, message = "O Helpdesk deve ter no máximo 64 caracteres.")
            String operationalSystemId,

            @Size(max = 64, message = "O formulário deve ter no máximo 64 caracteres.")
            String formDefinitionId,

            @Size(max = 64, message = "O workflow deve ter no máximo 64 caracteres.")
            String workflowDefinitionId,

            @Size(max = 64, message = "A categoria deve ter no máximo 64 caracteres.")
            String defaultCategoryId,

            @Size(max = 64, message = "A prioridade deve ter no máximo 64 caracteres.")
            String defaultPriorityId,

            @NotNull(message = "Informe se o tipo de ticket está ativo.")
            Boolean active
    ) {
    }

    public record TicketTypeView(
            String id,
            String name,
            String code,
            String description,
            String operationalSystemId,
            String formDefinitionId,
            String workflowDefinitionId,
            String defaultCategoryId,
            String defaultPriorityId,
            boolean active,
            Instant createdAt,
            Instant updatedAt
    ) {
    }
}
