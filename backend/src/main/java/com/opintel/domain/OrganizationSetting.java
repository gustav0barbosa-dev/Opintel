package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Parâmetro organizacional persistido.
 *
 * <p>A chave é validada contra o {@link SettingCatalog}. Valores ausentes usam
 * o padrão do catálogo.</p>
 */
@Entity
@Table(name = "organization_settings")
public class OrganizationSetting extends BaseEntity {

    @Column(name = "setting_key", nullable = false, length = 120)
    private String settingKey;

    @Column(name = "setting_value", length = 500)
    private String settingValue;

    public String getSettingKey() {
        return settingKey;
    }

    public void setSettingKey(String settingKey) {
        this.settingKey = settingKey;
    }

    public String getSettingValue() {
        return settingValue;
    }

    public void setSettingValue(String settingValue) {
        this.settingValue = settingValue;
    }
}
