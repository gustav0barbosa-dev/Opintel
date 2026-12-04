package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Registro de aprovação ou rejeição vinculado a um caso e etapa.
 */
@Entity
@Table(name = "approvals")
public class Approval extends BaseEntity {

    @Column(name = "case_id", nullable = false, length = 64)
    private String caseId;

    @Column(name = "workflow_stage_id", nullable = false, length = 64)
    private String workflowStageId;

    /** aprovacao_gerencial, prioridade, categoria, fechamento. */
    @Column(name = "approval_type", nullable = false, length = 32)
    private String type;

    /** pending, approved, rejected. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "pending";

    @Column(name = "approved_by", length = 120)
    private String approvedBy;

    @Column(name = "approved_at")
    private Instant approvedAt;

    @Column(name = "justificativa", length = 2000)
    private String justificativa;

    public String getCaseId() {
        return caseId;
    }

    public void setCaseId(String caseId) {
        this.caseId = caseId;
    }

    public String getWorkflowStageId() {
        return workflowStageId;
    }

    public void setWorkflowStageId(String workflowStageId) {
        this.workflowStageId = workflowStageId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getApprovedBy() {
        return approvedBy;
    }

    public void setApprovedBy(String approvedBy) {
        this.approvedBy = approvedBy;
    }

    public Instant getApprovedAt() {
        return approvedAt;
    }

    public void setApprovedAt(Instant approvedAt) {
        this.approvedAt = approvedAt;
    }

    public String getJustificativa() {
        return justificativa;
    }

    public void setJustificativa(String justificativa) {
        this.justificativa = justificativa;
    }
}
