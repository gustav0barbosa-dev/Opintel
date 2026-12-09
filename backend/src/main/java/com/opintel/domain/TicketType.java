package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Tipo de ticket configurável de uma organização.
 *
 * <p>É a ponte entre a configuração do Helpdesk e a execução: define o
 * formulário apresentado na abertura, o workflow publicado que rege o
 * atendimento e os valores padrão de categoria e prioridade.</p>
 */
@Entity
@Table(name = "ticket_types")
public class TicketType extends BaseEntity {

    @Column(name = "name", nullable = false, length = 160)
    private String name;

    @Column(name = "code", nullable = false, length = 64)
    private String code;

    @Column(name = "description", length = 1000)
    private String description;

    @Column(name = "operational_system_id", length = 64)
    private String operationalSystemId;

    @Column(name = "form_definition_id", length = 64)
    private String formDefinitionId;

    @Column(name = "workflow_definition_id", length = 64)
    private String workflowDefinitionId;

    @Column(name = "default_category_id", length = 64)
    private String defaultCategoryId;

    @Column(name = "default_priority_id", length = 64)
    private String defaultPriorityId;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getOperationalSystemId() {
        return operationalSystemId;
    }

    public void setOperationalSystemId(String operationalSystemId) {
        this.operationalSystemId = operationalSystemId;
    }

    public String getFormDefinitionId() {
        return formDefinitionId;
    }

    public void setFormDefinitionId(String formDefinitionId) {
        this.formDefinitionId = formDefinitionId;
    }

    public String getWorkflowDefinitionId() {
        return workflowDefinitionId;
    }

    public void setWorkflowDefinitionId(String workflowDefinitionId) {
        this.workflowDefinitionId = workflowDefinitionId;
    }

    public String getDefaultCategoryId() {
        return defaultCategoryId;
    }

    public void setDefaultCategoryId(String defaultCategoryId) {
        this.defaultCategoryId = defaultCategoryId;
    }

    public String getDefaultPriorityId() {
        return defaultPriorityId;
    }

    public void setDefaultPriorityId(String defaultPriorityId) {
        this.defaultPriorityId = defaultPriorityId;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
