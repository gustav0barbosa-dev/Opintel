package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Versão publicada e imutável de um fluxo de trabalho.
 *
 * <p>Uma vez publicada, não recebe alterações estruturais. Novas mudanças
 * exigem um novo rascunho e uma nova versão.</p>
 */
@Entity
@Table(name = "workflow_versions")
public class WorkflowVersion extends BaseEntity {

    @Column(name = "workflow_definition_id", nullable = false, length = 64)
    private String workflowDefinitionId;

    @Column(name = "version_number", nullable = false)
    private Integer versionNumber;

    /** Rascunho, Publicado, Arquivado. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Rascunho";

    @Column(name = "published_at")
    private Instant publishedAt;

    /** Snapshot congelado da configuração (etapas, transições, políticas). */
    @Lob
    @Column(name = "snapshot_json", columnDefinition = "text")
    private String snapshotJson;

    public String getWorkflowDefinitionId() {
        return workflowDefinitionId;
    }

    public void setWorkflowDefinitionId(String workflowDefinitionId) {
        this.workflowDefinitionId = workflowDefinitionId;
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

    public String getSnapshotJson() {
        return snapshotJson;
    }

    public void setSnapshotJson(String snapshotJson) {
        this.snapshotJson = snapshotJson;
    }
}
