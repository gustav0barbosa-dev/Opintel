package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Dependência externa ao fluxo de trabalho (RDM, deploy, fornecedor etc.).
 */
@Entity
@Table(name = "external_dependencies")
public class ExternalDependency extends BaseEntity {

    @Column(name = "case_id", nullable = false, length = 64)
    private String caseId;

    /** RDM, deploy, mudanca_infra, fornecedor, outro. */
    @Column(name = "dependency_type", nullable = false, length = 32)
    private String type;

    @Column(name = "description", length = 2000)
    private String description;

    @Column(name = "responsible", length = 120)
    private String responsible;

    @Column(name = "opened_at", nullable = false)
    private Instant openedAt;

    @Column(name = "expected_resolution")
    private Instant expectedResolution;

    @Column(name = "resolved_at")
    private Instant resolvedAt;

    /** Aberta, Em_andamento, Resolvida, Cancelada. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Aberta";

    public String getCaseId() {
        return caseId;
    }

    public void setCaseId(String caseId) {
        this.caseId = caseId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getResponsible() {
        return responsible;
    }

    public void setResponsible(String responsible) {
        this.responsible = responsible;
    }

    public Instant getOpenedAt() {
        return openedAt;
    }

    public void setOpenedAt(Instant openedAt) {
        this.openedAt = openedAt;
    }

    public Instant getExpectedResolution() {
        return expectedResolution;
    }

    public void setExpectedResolution(Instant expectedResolution) {
        this.expectedResolution = expectedResolution;
    }

    public Instant getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(Instant resolvedAt) {
        this.resolvedAt = resolvedAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
