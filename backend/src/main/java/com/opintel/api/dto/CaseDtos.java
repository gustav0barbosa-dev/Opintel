package com.opintel.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

/**
 * Contratos de abertura e consulta de tickets.
 *
 * <p>Não há {@code organizationId} no contrato: o tenant vem da sessão. O
 * ticket pode ser aberto informando um {@code ticketTypeId} (que resolve
 * Helpdesk, workflow e padrões) ou, diretamente, o Helpdesk. O workflow é
 * opcional: sem ele o Helpdesk opera normalmente.</p>
 */
public final class CaseDtos {

    private CaseDtos() {
    }

    public record CreateRequest(
            @NotBlank(message = "O solicitante é obrigatório.")
            @Size(max = 255, message = "O solicitante deve ter no máximo 255 caracteres.")
            String solicitante,

            @Size(max = 120, message = "O equipamento deve ter no máximo 120 caracteres.")
            String equipamento,

            @Size(max = 500, message = "A descrição deve ter no máximo 500 caracteres.")
            String descricao,

            @Size(max = 64, message = "O Helpdesk deve ter no máximo 64 caracteres.")
            String operationalSystemId,

            @Size(max = 64, message = "O tipo de ticket deve ter no máximo 64 caracteres.")
            String ticketTypeId,

            @Size(max = 64, message = "O workflow deve ter no máximo 64 caracteres.")
            String workflowDefinitionId,

            @Size(max = 64, message = "A área deve ter no máximo 64 caracteres.")
            String areaId,

            @Size(max = 120, message = "A categoria deve ter no máximo 120 caracteres.")
            String categoria,

            @Size(max = 32, message = "A prioridade deve ter no máximo 32 caracteres.")
            String prioridade,

            @Size(max = 32, message = "O status deve ter no máximo 32 caracteres.")
            String status,

            @Size(max = 1000000, message = "As respostas do formulário devem ter no máximo 1000000 caracteres.")
            String formAnswersJson
    ) {
    }

    public record CaseView(
            String id,
            String operationalSystemId,
            String ticketTypeId,
            String workflowDefinitionId,
            String workflowVersionId,
            String workflowStageId,
            String solicitante,
            String equipamento,
            String descricao,
            String categoria,
            String prioridade,
            String status,
            String areaId,
            Instant dataCriacao,
            String formAnswersJson
    ) {
    }
}
