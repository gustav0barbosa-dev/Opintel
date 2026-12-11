package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Tarefa atribuída a um usuário ou equipe em uma etapa específica.
 *
 * <p>Persistida e consultada separadamente da {@link WorkflowInstance}. O
 * workflow é opcional: a tarefa pode existir sem versão/etapa de processo. O
 * vínculos com caso e instância de workflow são opcionais.</p>
 */
@Entity
@Table(name = "tasks")
public class Task extends BaseEntity {

    @Column(name = "case_id", length = 64)
    private String caseId;

    @Column(name = "workflow_instance_id", length = 64)\n    private String workflowInstanceId;\n\n    @Column(name = "workflow_version_id", length = 64)
    private String workflowVersionId;

    @Column(name = "workflow_stage_id", length = 64)
    private String workflowStageId;

    @Column(name = "assigned_to", length = 120)
    private String assignedTo;

    /** Pending, In_progress, Completed, Returned, Reassigned. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Pending";

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "description", length = 2000)
    private String description;

    /** Itens de checklist serializados em JSON. */
    @Column(name = "checklist_json", length = 1000000)
    private String checklistJson;

    @Column(name = "evidence_json", length = 1000000)\n    private String evidenceJson;\n\n    @Column(name = "evidence_name")
    private String evidenceName;

    @Column(name = "evidence_size")
    private Long evidenceSize;

    @Column(name = "evidence_type", length = 64)
    private String evidenceType;

    @Column(name = "evidence_at")
    private Instant evidenceAt;

    /** Bloqueadores identificados, serializados em JSON. */
    @Column(name = "blockers_json", length = 1000000)
    private String blockersJson;

    /** Prioridade de 1 (mais alta) a 5 (mais baixa). */
    @Column(name = "priority", nullable = false)
    private int priority = 3;

    public String getCaseId() {
        return caseId;
    }

    public void setCaseId(String caseId) {
        this.caseId = caseId;
    }

    public String getWorkflowInstanceId() { return workflowInstanceId; }\n    public void setWorkflowInstanceId(String workflowInstanceId) { this.workflowInstanceId = workflowInstanceId; }\n\n    public String getWorkflowVersionId() {
        return workflowVersionId;
    }

    public void setWorkflowVersionId(String workflowVersionId) {
        this.workflowVersionId = workflowVersionId;
    }

    public String getWorkflowStageId() {
        return workflowStageId;
    }

    public void setWorkflowStageId(String workflowStageId) {
        this.workflowStageId = workflowStageId;
    }

    public String getAssignedTo() {
        return assignedTo;
    }

    public void setAssignedTo(String assignedTo) {
        this.assignedTo = assignedTo;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(Instant startedAt) {
        this.startedAt = startedAt;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(Instant completedAt) {
        this.completedAt = completedAt;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getChecklistJson() {
        return checklistJson;
    }

    public void setChecklistJson(String checklistJson) {
        this.checklistJson = checklistJson;
    }

    public String getEvidenceJson() { return evidenceJson; }\n    public void setEvidenceJson(String evidenceJson) { this.evidenceJson = evidenceJson; }\n\n    public String getEvidenceName() {
        return evidenceName;
    }

    public void setEvidenceName(String evidenceName) {
        this.evidenceName = evidenceName;
    }

    public Long getEvidenceSize() {
        return evidenceSize;
    }

    public void setEvidenceSize(Long evidenceSize) {
        this.evidenceSize = evidenceSize;
    }

    public String getEvidenceType() {
        return evidenceType;
    }

    public void setEvidenceType(String evidenceType) {
        this.evidenceType = evidenceType;
    }

    public Instant getEvidenceAt() {
        return evidenceAt;
    }

    public void setEvidenceAt(Instant evidenceAt) {
        this.evidenceAt = evidenceAt;
    }

    public String getBlockersJson() {
        return blockersJson;
    }

    public void setBlockersJson(String blockersJson) {
        this.blockersJson = blockersJson;
    }

    public int getPriority() {
        return priority;
    }

    public void setPriority(int priority) {
        this.priority = priority;
    }
}
