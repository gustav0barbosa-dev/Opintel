package com.opintel.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;

/**
 * Área / Departamento da organização.
 *
 * <p>Representa uma unidade organizacional dentro da empresa, como TI,
 * Recursos Humanos, Financeiro, Suporte, etc. Cada área pode possuir
 * múltiplas equipes e usuários vinculados.</p>
 *
 * <p>A área garante o isolamento hierárquico: os usuários pertencem a uma
 * área específica, e as permissões/recursos podem ser filtrados por área.</p>
 */
@Entity
@Table(name = "areas")
public class Area extends BaseEntity {

    @Column(name = "name", nullable = false, length = 120)
    private String name;

    @Column(name = "description", length = 500)
    private String description;

    /** Ativo, Inativo. */
    @Column(name = "status", nullable = false, length = 32)
    private String status = "Ativo";

    /** Área pai, para hierarquia opcional (ex: sub-áreas). */
    @Column(name = "parent_area_id", length = 64)
    private String parentAreaId;

    /** Indica se esta área pode ter sub-áreas filhas. */
    @Column(name = "allow_children", nullable = false)
    private boolean allowChildren = false;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "area_members",
            joinColumns = @JoinColumn(name = "area_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id"))
    private Set<UserAccount> members = new LinkedHashSet<>();

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "area_teams",
            joinColumns = @JoinColumn(name = "area_id"),
            inverseJoinColumns = @JoinColumn(name = "team_id"))
    private Set<Team> teams = new LinkedHashSet<>();

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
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

    public String getParentAreaId() {
        return parentAreaId;
    }

    public void setParentAreaId(String parentAreaId) {
        this.parentAreaId = parentAreaId;
    }

    public boolean isAllowChildren() {
        return allowChildren;
    }

    public void setAllowChildren(boolean allowChildren) {
        this.allowChildren = allowChildren;
    }

    public Set<UserAccount> getMembers() {
        return members;
    }

    public void setMembers(Set<UserAccount> members) {
        this.members = members == null ? new LinkedHashSet<>() : members;
    }

    public Set<Team> getTeams() {
        return teams;
    }

    public void setTeams(Set<Team> teams) {
        this.teams = teams == null ? new LinkedHashSet<>() : teams;
    }
}