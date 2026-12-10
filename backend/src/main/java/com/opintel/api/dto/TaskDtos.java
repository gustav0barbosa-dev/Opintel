package com.opintel.api.dto;

import java.time.Instant;
import java.util.Map;

/**
 * DTOs para tarefas associadas a workflows e casos.
 *
 * <p>Tarefas são entidades independentes que podem estar ligadas a um workflow
 * (através de workflowVersionId e workflowStageId) ou a um caso (caseId). Elas
 * possuem status, prioridade, responsáveis e evidências de conclusão.</p>
 */
public final class TaskDtos {

    private TaskDtos() {
    }

    public record TaskView(
            String id,
            String caseId,
            String workflowVersionId,
            String workflowStageId,
            String assignedTo,
            String status,
            Integer priority,
            Instant startedAt,
            Instant completedAt,
            String description,
            String checklistJson,
            String evidenceJson
    ) {
    }

    public record AssignRequest(
            @NotBlank(message = "O responsável é obrigatório.")
            @Size(max = 120, message = "O responsável deve ter no máximo 120 caracteres.")
            String assignedTo
    ) {
    }

    public record CompleteRequest(
            @NotBlank(message = "As evidências são obrigatórias.")
            Map<String, Object> evidence
    ) {
    }

    public record CountByStatusRequest(
            String status,
            String organizationId
    ) {
    }

    public record CountOverdueRequest(
            Instant threshold,
            String organizationId
    ) {
    }
}