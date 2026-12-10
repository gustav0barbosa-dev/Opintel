package com.opintel.api.dto;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * DTOs para instâncias de workflow em execução.
 *
 * <p>Separados dos DTOs de definição/edição (que já existiam em
 * {@link com.opintel.api.dto.WorkflowDtos}) para não misturar conceitos de
 * gestão com conceitos de execução.</p>
 */
public final class WorkflowInstanceDtos {

    private WorkflowInstanceDtos() {
    }

    public record WorkflowInstanceView(
            String id,
            String workflowDefinitionId,
            String workflowVersionId,
            String currentStageId,
            String originType,
            String originId,
            Instant startedAt,
            Instant completedAt,
            String status,
            Long pausedMs,
            String organizationId
    ) {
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

    public record WorkflowDefinitionSummary(
            String id,
            String name,
            String status,
            Integer version
    ) {
    }

    public record CreateInstanceRequest(
            String workflowDefinitionId,
            String originType, // "CASE" | "TASK" | "REQUEST" | "MANUAL"
            String originId    // id do case/task/request que originou (opcional)
    ) {
    }

    public record AdvanceInstanceRequest(
            Map<String, Object> conditionValues // valores para avaliar condições de transição
    ) {
    }

    public record CompleteTaskRequest(
            Map<String, Object> evidence // evidências da conclusão da tarefa
    ) {
    }
}