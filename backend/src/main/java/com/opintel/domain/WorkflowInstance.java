package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Execução concreta de um workflow.
 *
 * <p>Pode estar vinculada a um caso ({@code origin_type = CASE}) ou ser uma
 * execução independente ({@code origin_type = MANUAL}, {@code origin_id}
 * opcional). Guarda apenas o estado principal e referências leves; tarefas,
 * aprovações, dependências e eventos são consultados em repositórios
 * próprios.</p>
 */
@Entity
@Table(name = "workflow_instances")
public class WorkflowInstance extends BaseEntity {

    /** CASE, TASK, REQUEST, MANUAL. */
    public static final String ORIGIN_CASE = "CASE";
    public static final String ORIGIN_TASK = "TASK";
    public static final String ORIGIN_REQUEST = "REQUEST";
    public static final String ORIGIN_MANUAL = "MANUAL";

    @Column(name = "workflow_definition_id", nullable = false, length = 64)
    private String workflowDefinitionId;

    @Column(name = "workflow_version_id", nullable = false, length = 64)
    private String workflowVersionId;

    @Column(name = "case_id", length = 64)
    private String caseId;

    /** Origem da execução: CASE, TASK, REQUEST ou MANUAL. */
    @Column(name = "origin_type", nullable = false, length = 16)
    private String originType = ORIGIN_CASE;

    /** Identificador da origem opcional (caso, tarefa ou solicitação). */
    @Column(name = "origin_id", length = 64)
    private String originId;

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

    public String getOriginType() {
        return originType;
    }

    public void setOriginType(String originType) {
        this.originType = originType;
    }

    public String getOriginId() {
        return originId;
    }

    public void setOriginId(String originId) {
        this.originId = originId;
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
