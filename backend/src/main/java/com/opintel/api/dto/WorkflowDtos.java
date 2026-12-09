package com.opintel.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

/**
 * Contratos de workflows versionados.
 *
 * <p>O rascunho é editável; a publicação congela a versão. Nenhum DTO de
 * edição aceita {@code organizationId}: o tenant vem da sessão.</p>
 */
public final class WorkflowDtos {

    private WorkflowDtos() {
    }

    public record StageRequest(
            @Size(max = 64, message = "O identificador da etapa deve ter no máximo 64 caracteres.")
            String id,

            @NotBlank(message = "O nome da etapa é obrigatório.")
            @Size(max = 255, message = "O nome da etapa deve ter no máximo 255 caracteres.")
            String name,

            @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres.")
            String description,

            @Size(max = 120, message = "A equipe deve ter no máximo 120 caracteres.")
            String team,

            @Min(value = 1, message = "O SLA deve ser positivo.")
            Integer sla,

            boolean approval,
            boolean evidence,
            List<String> checklist,

            @NotBlank(message = "O tipo da etapa é obrigatório.")
            @Size(max = 48, message = "O tipo da etapa deve ter no máximo 48 caracteres.")
            String type
    ) {
    }

    public record TransitionRequest(
            @Size(max = 64, message = "O identificador da transição deve ter no máximo 64 caracteres.")
            String id,

            @NotBlank(message = "A etapa de origem é obrigatória.")
            String sourceStageId,

            @NotBlank(message = "A etapa de destino é obrigatória.")
            String targetStageId,

            @Pattern(regexp = "FIELD_EQUALS|FIELD_NOT_EQUALS|FIELD_GREATER_THAN|FIELD_LESS_THAN|CUSTOM",
                    message = "Tipo de condição inválido.")
            String conditionType,

            @Size(max = 120, message = "O campo da condição deve ter no máximo 120 caracteres.")
            String conditionField,

            @Size(max = 32, message = "O operador da condição deve ter no máximo 32 caracteres.")
            String conditionOperator,

            @Size(max = 255, message = "O valor da condição deve ter no máximo 255 caracteres.")
            String conditionValue,

            boolean requiredEvidence,
            List<String> requiredApprovals,
            List<String> requiredDependencies,
            List<String> mandatoryChecklist
    ) {
    }

    public record SaveDraftRequest(
            @NotBlank(message = "O nome do workflow é obrigatório.")
            @Size(max = 255, message = "O nome deve ter no máximo 255 caracteres.")
            String name,

            @Size(max = 120, message = "A categoria deve ter no máximo 120 caracteres.")
            String category,

            @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres.")
            String description,

            @Size(max = 120, message = "O responsável deve ter no máximo 120 caracteres.")
            String owner,

            @Min(value = 1, message = "O SLA deve ser positivo.")
            Integer sla,

            @NotEmpty(message = "O workflow precisa de ao menos uma etapa.")
            List<StageRequest> stages,

            @NotNull(message = "A lista de transições é obrigatória.")
            List<TransitionRequest> transitions
    ) {
    }

    public record CreateWorkflowRequest(
            @NotBlank(message = "O nome do workflow é obrigatório.")
            @Size(max = 255, message = "O nome deve ter no máximo 255 caracteres.")
            String name,

            @Size(max = 120, message = "A categoria deve ter no máximo 120 caracteres.")
            String category,

            @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres.")
            String description,

            @Size(max = 120, message = "O responsável deve ter no máximo 120 caracteres.")
            String owner,

            @Min(value = 1, message = "O SLA deve ser positivo.")
            Integer sla,

            @Size(max = 64, message = "O Helpdesk deve ter no máximo 64 caracteres.")
            String operationalSystemId
    ) {
    }

    public record UpdateWorkflowRequest(
            @NotBlank(message = "O nome do workflow é obrigatório.")
            @Size(max = 255, message = "O nome deve ter no máximo 255 caracteres.")
            String name,

            @Size(max = 120, message = "A categoria deve ter no máximo 120 caracteres.")
            String category,

            @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres.")
            String description,

            @Size(max = 120, message = "O responsável deve ter no máximo 120 caracteres.")
            String owner,

            @Min(value = 1, message = "O SLA deve ser positivo.")
            Integer sla,

            @Size(max = 64, message = "O Helpdesk deve ter no máximo 64 caracteres.")
            String operationalSystemId
    ) {
    }

    public record StageView(
            String id,
            String name,
            String description,
            String team,
            Integer sla,
            boolean approval,
            boolean evidence,
            List<String> checklist,
            String type,
            int orderIndex
    ) {
    }

    public record TransitionView(
            String id,
            String sourceStageId,
            String targetStageId,
            String conditionType,
            String conditionField,
            String conditionOperator,
            String conditionValue,
            boolean requiredEvidence,
            List<String> requiredApprovals,
            List<String> requiredDependencies,
            List<String> mandatoryChecklist
    ) {
    }

    public record VersionSummary(
            String id,
            int versionNumber,
            String status,
            Instant publishedAt,
            Instant createdAt,
            boolean editable
    ) {
    }

    public record VersionView(
            String id,
            int versionNumber,
            String status,
            Instant publishedAt,
            Instant createdAt,
            boolean editable,
            List<StageView> stages,
            List<TransitionView> transitions
    ) {
    }

    public record WorkflowSummary(
            String id,
            String name,
            String operationalSystemId,
            String category,
            String description,
            String owner,
            Integer sla,
            String status,
            int version,
            boolean dirty,
            boolean hasDraft,
            Integer draftVersionNumber,
            Integer publishedVersionNumber,
            Instant updatedAt
    ) {
    }

    public record WorkflowDetail(
            WorkflowSummary definition,
            VersionView version,
            List<VersionSummary> versions
    ) {
    }
}
