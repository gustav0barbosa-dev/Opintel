package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Execução concreta de um workflow para um caso.
 *
 * <p>Guarda apenas o estado principal e referências leves. Tarefas,
 * aprovações, dependências e eventos são consultados em repositórios próprios.</p>
 */
@Entity
@Table(name = "workflow_instances")
public class WorkflowInstance extends BaseEntity {

    @Column(name = "workflow_definition_id", nullable = false, length = 64)
    private String workflowDefinitionId;

    @Column(name = "workflow_version_id", nullable = false, length = 64)
    private String workflowVersionId;

    @Column(name = "case_id", nullable = false, length = 64)
    private String caseId;

    @Column(name = "current_stage_id", nullable = false, length = 64)
    private String currentStageId;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    /** Milissegundos acumulados em pausa (SLA considera apenas tempo ativo). */
    @Column(name = "paused_ms", nullable = false)
    private long pausedMs = 0L;

    @Column(name = "paused_at")
    private Instant pausedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    /** Aberto, Em_execução, Aguardando_acao, Concluído, Cancelado. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Aberto";

    public String getWorkflowDefinitionId() {
        return workflowDefinitionId;
    }

    public void setWorkflowDefinitionId(String workflowDefinitionId) {
        this.workflowDefinitionId = workflowDefinitionId;
    }

    public String getWorkflowVersionId() {
        return workflowVersionId;
    }

    public void setWorkflowVersionId(String workflowVersionId) {
        this.workflowVersionId = workflowVersionId;
    }

    public String getCaseId() {
        return caseId;
    }

    public void setCaseId(String caseId) {
        this.caseId = caseId;
    }

    public String getCurrentStageId() {
        return currentStageId;
    }

    public void setCurrentStageId(String currentStageId) {
        this.currentStageId = currentStageId;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(Instant startedAt) {
        this.startedAt = startedAt;
    }

    public long getPausedMs() {
        return pausedMs;
    }

    public void setPausedMs(long pausedMs) {
        this.pausedMs = pausedMs;
    }

    public Instant getPausedAt() {
        return pausedAt;
    }

    public void setPausedAt(Instant pausedAt) {
        this.pausedAt = pausedAt;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(Instant completedAt) {
        this.completedAt = completedAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
