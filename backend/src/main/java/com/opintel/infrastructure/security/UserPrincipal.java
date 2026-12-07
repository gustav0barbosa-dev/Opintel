package com.opintel.infrastructure.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Identidade autenticada carregada do banco.
 *
 * <p>As autoridades combinam os papéis ({@code ROLE_ADMIN}) com as permissões
 * nomeadas ({@code workflows:publish}). A autorização é verificada no backend
 * com {@code @PreAuthorize}.</p>
 */
public final class UserPrincipal implements UserDetails {

    private final String id;
    private final String name;
    private final String email;
    private final String organizationId;
    private final String organizationName;
    private final String passwordHash;
    private final boolean active;
    private final Set<String> roles;
    private final Set<String> permissions;

    public UserPrincipal(String id, String name, String email, String organizationId, String organizationName,
                         String passwordHash, boolean active, Set<String> roles, Set<String> permissions) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.organizationId = organizationId;
        this.organizationName = organizationName;
        this.passwordHash = passwordHash;
        this.active = active;
        this.roles = roles == null ? Set.of() : new LinkedHashSet<>(roles);
        this.permissions = permissions == null ? Set.of() : new LinkedHashSet<>(permissions);
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getOrganizationId() {
        return organizationId;
    }

    public String getOrganizationName() {
        return organizationName;
    }

    public Set<String> getRoles() {
        return roles;
    }

    public Set<String> getPermissions() {
        return permissions;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        Set<GrantedAuthority> authorities = new LinkedHashSet<>();
        roles.forEach(role -> authorities.add(new SimpleGrantedAuthority("ROLE_" + role)));
        permissions.forEach(permission -> authorities.add(new SimpleGrantedAuthority(permission)));
        return List.copyOf(authorities);
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return active;
    }
}
