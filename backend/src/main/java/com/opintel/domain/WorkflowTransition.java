package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

/**
 * Transição entre etapas, com condição estruturada.
 *
 * <p>O campo livre {@code when} é substituído por uma condição declarativa
 * ({@code FIELD_EQUALS}, {@code FIELD_GREATER_THAN}, etc.) validada no backend.</p>
 */
@Entity
@Table(name = "workflow_transitions")
public class WorkflowTransition extends BaseEntity {

    @Column(name = "workflow_version_id", nullable = false, length = 64)
    private String workflowVersionId;

    @Column(name = "source_stage_id", nullable = false, length = 64)
    private String sourceStageId;

    @Column(name = "target_stage_id", nullable = false, length = 64)
    private String targetStageId;

    /** FIELD_EQUALS, FIELD_NOT_EQUALS, FIELD_GREATER_THAN, FIELD_LESS_THAN, CUSTOM. */
    @Column(name = "condition_type", nullable = false, length = 32)
    private String conditionType = "FIELD_EQUALS";

    @Column(name = "condition_field", length = 120)
    private String conditionField;

    /** EQUALS, NOT_EQUALS, GREATER_THAN, LESS_THAN. */
    @Column(name = "condition_operator", length = 32)
    private String conditionOperator;

    @Column(name = "condition_value", length = 255)
    private String conditionValue;

    @Column(name = "required_evidence", nullable = false)
    private boolean requiredEvidence = false;

    /** IDs de papéis/usuários exigidos, serializados em JSON. */
    @Lob
    @Column(name = "required_approvals_json", columnDefinition = "text")
    private String requiredApprovalsJson;

    /** IDs de dependências externas exigidas, serializados em JSON. */
    @Lob
    @Column(name = "required_dependencies_json", columnDefinition = "text")
    private String requiredDependenciesJson;

    /** Itens de checklist obrigatórios, serializados em JSON. */
    @Lob
    @Column(name = "mandatory_checklist_json", columnDefinition = "text")
    private String mandatoryChecklistJson;

    public String getWorkflowVersionId() {
        return workflowVersionId;
    }

    public void setWorkflowVersionId(String workflowVersionId) {
        this.workflowVersionId = workflowVersionId;
    }

    public String getSourceStageId() {
        return sourceStageId;
    }

    public void setSourceStageId(String sourceStageId) {
        this.sourceStageId = sourceStageId;
    }

    public String getTargetStageId() {
        return targetStageId;
    }

    public void setTargetStageId(String targetStageId) {
        this.targetStageId = targetStageId;
    }

    public String getConditionType() {
        return conditionType;
    }

    public void setConditionType(String conditionType) {
        this.conditionType = conditionType;
    }

    public String getConditionField() {
        return conditionField;
    }

    public void setConditionField(String conditionField) {
        this.conditionField = conditionField;
    }

    public String getConditionOperator() {
        return conditionOperator;
    }

    public void setConditionOperator(String conditionOperator) {
        this.conditionOperator = conditionOperator;
    }

    public String getConditionValue() {
        return conditionValue;
    }

    public void setConditionValue(String conditionValue) {
        this.conditionValue = conditionValue;
    }

    public boolean isRequiredEvidence() {
        return requiredEvidence;
    }

    public void setRequiredEvidence(boolean requiredEvidence) {
        this.requiredEvidence = requiredEvidence;
    }

    public String getRequiredApprovalsJson() {
        return requiredApprovalsJson;
    }

    public void setRequiredApprovalsJson(String requiredApprovalsJson) {
        this.requiredApprovalsJson = requiredApprovalsJson;
    }

    public String getRequiredDependenciesJson() {
        return requiredDependenciesJson;
    }

    public void setRequiredDependenciesJson(String requiredDependenciesJson) {
        this.requiredDependenciesJson = requiredDependenciesJson;
    }

    public String getMandatoryChecklistJson() {
        return mandatoryChecklistJson;
    }

    public void setMandatoryChecklistJson(String mandatoryChecklistJson) {
        this.mandatoryChecklistJson = mandatoryChecklistJson;
    }
}
