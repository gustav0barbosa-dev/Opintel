package com.opintel.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;\nimport jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.Map;

public final class TaskDtos {
    private TaskDtos() {}

    public record TaskView(
            String id, String caseId, String workflowInstanceId,
            String workflowVersionId, String workflowStageId,
            String assignedTo, String status, Integer priority,
            Instant startedAt, Instant completedAt, String description,
            String checklistJson, String evidenceJson
    ) {}

    public record CreateRequest(
            String caseId,
            String workflowInstanceId,
            @NotBlank(message = "A descrição é obrigatória.")
            @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres.")
            String description,
            @Size(max = 120, message = "O responsável deve ter no máximo 120 caracteres.")
            String assignedTo,
            @Min(1) @Max(5) Integer priority
    ) {}

    public record UpdateRequest(
            @NotBlank(message = "A descrição é obrigatória.")
            @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres.")
            String description,
            @Min(1) @Max(5) Integer priority
    ) {}

    public record AssignRequest(
            @NotBlank(message = "O responsável é obrigatório.")
            @Size(max = 120, message = "O responsável deve ter no máximo 120 caracteres.")
            String assignedTo
    ) {}

    public record CompleteRequest(Map<String, Object> evidence) {}
    public record CountByStatusRequest(@NotBlank String status) {}
    public record CountOverdueRequest(@NotNull Instant threshold) {}
}