package com.opintel.api;

import com.opintel.api.dto.RoleDtos;
import com.opintel.application.RoleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Papéis e catálogo de permissões.
 */
@RestController
@RequestMapping("/api/v1/roles")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('roles:read')")
    public List<RoleDtos.RoleView> list() {
        return roleService.list();
    }

    @GetMapping("/permissions")
    @PreAuthorize("hasAuthority('roles:read')")
    public List<RoleDtos.PermissionView> listPermissions() {
        return roleService.listPermissions();
    }

    @PostMapping
    @PreAuthorize("hasAuthority('roles:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public RoleDtos.RoleView create(@Valid @RequestBody RoleDtos.RoleRequest request) {
        return roleService.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('roles:write')")
    public RoleDtos.RoleView update(@PathVariable String id,
                                    @Valid @RequestBody RoleDtos.RoleRequest request) {
        return roleService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('roles:write')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        roleService.delete(id);
    }
}
