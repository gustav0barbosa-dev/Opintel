package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.Instant;

/**
 * Política de SLA do Helpdesk.
 *
 * <p>Define como o tempo de serviço é computado: controle de pausas,
 * horário comercial, e prazo total em minutos. O SLA afeta o cálculo do
 * campo {@code paused_ms} nas instâncias de workflow.</p>
 */
@Entity
@Table(name = "ticket_sla_policy")
public class SlaPolicy extends BaseEntity {

    @Column(name = "operational_system_id", length = 64)\n    private String operationalSystemId;\n\n    @Column(name = "code", length = 64, nullable = false)
    private String code;

    @Column(name = "description", length = 1000)
    private String description;

    @Column(name = "pause_enabled", nullable = false)
    private boolean pauseEnabled = true;

    @Column(name = "business_hours_only", nullable = false)
    private boolean businessHoursOnly = true;

    @Column(name = "sla_minutes")
    private Integer slaMinutes;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder = 0;

    @Column(name = "active", nullable = false)
    private boolean active = true;

    public String getOperationalSystemId() { return operationalSystemId; }\n    public void setOperationalSystemId(String operationalSystemId) { this.operationalSystemId = operationalSystemId; }\n\n    public String getCode() {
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

    public boolean isPauseEnabled() {
        return pauseEnabled;
    }

    public void setPauseEnabled(boolean pauseEnabled) {
        this.pauseEnabled = pauseEnabled;
    }

    public boolean isBusinessHoursOnly() {
        return businessHoursOnly;
    }

    public void setBusinessHoursOnly(boolean businessHoursOnly) {
        this.businessHoursOnly = businessHoursOnly;
    }

    public Integer getSlaMinutes() {
        return slaMinutes;
    }

    public void setSlaMinutes(Integer slaMinutes) {
        this.slaMinutes = slaMinutes;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}