package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

/**
 * Etapa configurada dentro de uma versão de workflow.
 */
@Entity
@Table(name = "workflow_stages")
public class WorkflowStage extends BaseEntity {

    @Column(name = "workflow_version_id", nullable = false, length = 64)
    private String workflowVersionId;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "description", length = 2000)
    private String description;

    @Column(name = "team", length = 120)
    private String team;

    /** SLA da etapa em horas. */
    @Column(name = "sla")
    private Integer sla;

    @Column(name = "approval", nullable = false)
    private boolean approval = false;

    @Column(name = "evidence", nullable = false)
    private boolean evidence = false;

    /** Itens de checklist serializados em JSON. */
    @Lob
    @Column(name = "checklist_json", columnDefinition = "text")
    private String checklistJson;

    /** Abertura, Triagem, Classificação, ... Encerramento. */
    @Column(name = "stage_type", nullable = false, length = 48)
    private String type;

    @Column(name = "order_index", nullable = false)
    private Integer orderIndex = 0;

    public String getWorkflowVersionId() {
        return workflowVersionId;
    }

    public void setWorkflowVersionId(String workflowVersionId) {
        this.workflowVersionId = workflowVersionId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getTeam() {
        return team;
    }

    public void setTeam(String team) {
        this.team = team;
    }

    public Integer getSla() {
        return sla;
    }

    public void setSla(Integer sla) {
        this.sla = sla;
    }

    public boolean isApproval() {
        return approval;
    }

    public void setApproval(boolean approval) {
        this.approval = approval;
    }

    public boolean isEvidence() {
        return evidence;
    }

    public void setEvidence(boolean evidence) {
        this.evidence = evidence;
    }

    public String getChecklistJson() {
        return checklistJson;
    }

    public void setChecklistJson(String checklistJson) {
        this.checklistJson = checklistJson;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Integer getOrderIndex() {
        return orderIndex;
    }

    public void setOrderIndex(Integer orderIndex) {
        this.orderIndex = orderIndex;
    }
}
