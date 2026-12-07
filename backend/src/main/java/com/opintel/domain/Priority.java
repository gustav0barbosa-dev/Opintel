package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

/**
 * Prioridade de caso/workflow, ordenada por nível dentro da organização.
 */
@Entity
@Table(name = "priorities")
public class Priority extends BaseEntity {

    @Column(name = "name", nullable = false, length = 60)
    private String name;

    @Column(name = "priority_level", nullable = false)
    private Integer level;

    @Column(name = "color", length = 24)
    private String color;

    /** Ativo, Inativo. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Ativo";

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder = 0;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getLevel() {
        return level;
    }

    public void setLevel(Integer level) {
        this.level = level;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }
}
