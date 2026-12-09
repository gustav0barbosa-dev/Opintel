package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Definição configurável de um formulário dinâmico.
 *
 * <p>Os metadados (nome, código, descrição) são estáveis entre versões. O
 * schema de campos e regras pertence a uma {@link FormVersion}; o rascunho é
 * editável e a publicação congela a versão.</p>
 */
@Entity
@Table(name = "form_definitions")
public class FormDefinition extends BaseEntity {

    @Column(name = "name", nullable = false, length = 160)
    private String name;

    @Column(name = "code", nullable = false, length = 64)
    private String code;

    @Column(name = "description", length = 1000)
    private String description;

    /** Rascunho, Publicado. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Rascunho";

    @Column(name = "version", nullable = false)
    private Integer version = 0;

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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getVersion() {
        return version;
    }

    public void setVersion(Integer version) {
        this.version = version;
    }
}
