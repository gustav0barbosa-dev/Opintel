package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Sistema operacional configurável (Helpdesk) de uma organização.
 *
 * <p>Representa o contêiner criado pelo próprio cliente para agrupar tipos de
 * ticket, formulários, SLA, regras e workflows. Uma organização nova nasce sem
 * nenhum sistema; o primeiro é criado no onboarding.</p>
 */
@Entity
@Table(name = "operational_systems")
public class OperationalSystem extends BaseEntity {

    /** Rascunho, Validado, Publicado, Desativado. */
    public static final String STATUS_DRAFT = "Rascunho";
    public static final String STATUS_VALIDATED = "Validado";
    public static final String STATUS_PUBLISHED = "Publicado";
    public static final String STATUS_DISABLED = "Desativado";

    @Column(name = "name", nullable = false, length = 160)
    private String name;

    @Column(name = "code", nullable = false, length = 64)
    private String code;

    @Column(name = "description", length = 1000)
    private String description;

    @Column(name = "purpose", length = 500)
    private String purpose;

    @Column(name = "status", nullable = false, length = 32)
    private String status = STATUS_DRAFT;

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

    public String getPurpose() {
        return purpose;
    }

    public void setPurpose(String purpose) {
        this.purpose = purpose;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
