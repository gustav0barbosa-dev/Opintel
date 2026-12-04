package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Evento de auditoria: registro técnico para compliance.
 */
@Entity
@Table(name = "audit_events")
public class EventoAuditoria extends BaseEntity {

    @Column(name = "logged_at", nullable = false)
    private Instant loggedAt;

    @Column(name = "logged_by", length = 120)
    private String loggedBy;

    /** INSERT, UPDATE, DELETE. */
    @Column(name = "operation", nullable = false, length = 32)
    private String operation;

    @Column(name = "affected_entity", nullable = false, length = 120)
    private String affectedEntity;

    @Column(name = "affected_id", nullable = false, length = 64)
    private String affectedId;

    @Lob
    @Column(name = "details_json", columnDefinition = "text")
    private String detailsJson;

    public Instant getLoggedAt() {
        return loggedAt;
    }

    public void setLoggedAt(Instant loggedAt) {
        this.loggedAt = loggedAt;
    }

    public String getLoggedBy() {
        return loggedBy;
    }

    public void setLoggedBy(String loggedBy) {
        this.loggedBy = loggedBy;
    }

    public String getOperation() {
        return operation;
    }

    public void setOperation(String operation) {
        this.operation = operation;
    }

    public String getAffectedEntity() {
        return affectedEntity;
    }

    public void setAffectedEntity(String affectedEntity) {
        this.affectedEntity = affectedEntity;
    }

    public String getAffectedId() {
        return affectedId;
    }

    public void setAffectedId(String affectedId) {
        this.affectedId = affectedId;
    }

    public String getDetailsJson() {
        return detailsJson;
    }

    public void setDetailsJson(String detailsJson) {
        this.detailsJson = detailsJson;
    }
}
