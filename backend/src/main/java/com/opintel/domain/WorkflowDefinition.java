package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Definição configurável de um fluxo de trabalho.
 *
 * <p>O rascunho é editável; a publicação gera uma {@link WorkflowVersion}
 * imutável. Termo canônico: WorkflowDefinition.</p>
 */
@Entity
@Table(name = "workflow_definitions")
public class WorkflowDefinition extends BaseEntity {

    @Column(name = "name", nullable = false)
    private String name;

    /** Helpdesk ao qual o workflow pertence; nulo em fluxos legados. */
    @Column(name = "operational_system_id", length = 64)
    private String operationalSystemId;

    @Column(name = "category", length = 120)
    private String category;

    @Column(name = "description", length = 2000)
    private String description;

    @Column(name = "owner", length = 120)
    private String owner;

    /** SLA total em horas. */
    @Column(name = "sla")
    private Integer sla;

    /** Rascunho, Publicado. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Rascunho";

    @Column(name = "version", nullable = false)
    private Integer version = 0;

    @Column(name = "dirty", nullable = false)
    private boolean dirty = false;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getOperationalSystemId() {
        return operationalSystemId;
    }

    public void setOperationalSystemId(String operationalSystemId) {
        this.operationalSystemId = operationalSystemId;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getOwner() {
        return owner;
    }

    public void setOwner(String owner) {
        this.owner = owner;
    }

    public Integer getSla() {
        return sla;
    }

    public void setSla(Integer sla) {
        this.sla = sla;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getVersion() {
        return version;
    }

    public void setVersion(Integer version) {
        this.version = version;
    }

    public boolean isDirty() {
        return dirty;
    }

    public void setDirty(boolean dirty) {
        this.dirty = dirty;
    }
}
