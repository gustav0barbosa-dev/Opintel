package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * Permissão nomeada do catálogo global (ex.: {@code workflows:publish}).
 *
 * <p>O catálogo é global; o vínculo com papéis é feito por organização. A
 * verificação efetiva acontece no backend, nunca apenas na interface.</p>
 */
@Entity
@Table(name = "permissions")
public class Permission {

    @Id
    @Column(name = "code", nullable = false, updatable = false, length = 64)
    private String code;

    @Column(name = "description", nullable = false)
    private String description;

    @Column(name = "permission_group", nullable = false, length = 64)
    private String group;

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

    public String getGroup() {
        return group;
    }

    public void setGroup(String group) {
        this.group = group;
    }
}
