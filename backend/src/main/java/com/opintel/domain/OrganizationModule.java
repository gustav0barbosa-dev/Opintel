package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Módulo funcional habilitado (ou desabilitado) para uma organização.
 *
 * <p>A ausência de registro significa que o módulo segue o padrão do
 * {@link ModuleCatalog}. O isolamento é garantido por
 * {@code organization_id}.</p>
 */
@Entity
@Table(name = "organization_modules")
public class OrganizationModule extends BaseEntity {

    @Column(name = "module_code", nullable = false, length = 64)
    private String moduleCode;

    @Column(name = "enabled", nullable = false)
    private boolean enabled = true;

    public String getModuleCode() {
        return moduleCode;
    }

    public void setModuleCode(String moduleCode) {
        this.moduleCode = moduleCode;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }
}
