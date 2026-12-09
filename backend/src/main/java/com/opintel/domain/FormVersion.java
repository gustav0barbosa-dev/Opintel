package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Versão de um formulário dinâmico.
 *
 * <p>Enquanto {@code status} for {@code Rascunho}, o schema serializado em
 * {@code fields_json} e {@code rules_json} pode ser substituído. Após a
 * publicação, a versão é imutável: mudanças exigem um novo rascunho.</p>
 */
@Entity
@Table(name = "form_versions")
public class FormVersion extends BaseEntity {

    @Column(name = "form_definition_id", nullable = false, length = 64)
    private String formDefinitionId;

    @Column(name = "version_number", nullable = false)
    private Integer versionNumber;

    /** Rascunho, Publicado. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Rascunho";

    @Column(name = "published_at")
    private Instant publishedAt;

    @Column(name = "fields_json", length = 1000000)
    private String fieldsJson;

    @Column(name = "rules_json", length = 1000000)
    private String rulesJson;

    @Column(name = "ticket_type_id", length = 64)
    private String ticketTypeId;

    @Column(name = "ticket_type_name", length = 160)
    private String ticketTypeName;

    public String getFormDefinitionId() {
        return formDefinitionId;
    }

    public void setFormDefinitionId(String formDefinitionId) {
        this.formDefinitionId = formDefinitionId;
    }

    public Integer getVersionNumber() {
        return versionNumber;
    }

    public void setVersionNumber(Integer versionNumber) {
        this.versionNumber = versionNumber;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Instant getPublishedAt() {
        return publishedAt;
    }

    public void setPublishedAt(Instant publishedAt) {
        this.publishedAt = publishedAt;
    }

    public String getFieldsJson() {
        return fieldsJson;
    }

    public void setFieldsJson(String fieldsJson) {
        this.fieldsJson = fieldsJson;
    }

    public String getRulesJson() {
        return rulesJson;
    }

    public void setRulesJson(String rulesJson) {
        this.rulesJson = rulesJson;
    }

    public String getTicketTypeId() {
        return ticketTypeId;
    }

    public void setTicketTypeId(String ticketTypeId) {
        this.ticketTypeId = ticketTypeId;
    }

    public String getTicketTypeName() {
        return ticketTypeName;
    }

    public void setTicketTypeName(String ticketTypeName) {
        this.ticketTypeName = ticketTypeName;
    }
}
