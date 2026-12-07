package com.opintel.application;

import com.opintel.api.dto.RoleDtos;
import com.opintel.domain.Permission;
import com.opintel.domain.Role;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.PermissionRepository;
import com.opintel.infrastructure.persistence.RoleRepository;
import com.opintel.infrastructure.persistence.UserAccountRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Papéis e permissões da organização ativa.
 *
 * <p>Papéis de sistema não podem ser editados nem excluídos. Papéis em uso por
 * usuários também não podem ser excluídos.</p>
 */
@Service
public class RoleService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserAccountRepository userAccountRepository;
    private final CurrentUserService currentUserService;

    public RoleService(RoleRepository roleRepository,
                       PermissionRepository permissionRepository,
                       UserAccountRepository userAccountRepository,
                       CurrentUserService currentUserService) {
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.userAccountRepository = userAccountRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<RoleDtos.RoleView> list() {
        String organizationId = currentUserService.require().organizationId();
        return roleRepository.findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<RoleDtos.PermissionView> listPermissions() {
        return permissionRepository.findAllByOrderByGroupAscCodeAsc().stream()
                .map(permission -> new RoleDtos.PermissionView(
                        permission.getCode(), permission.getDescription(), permission.getGroup()))
                .toList();
    }

    @Transactional
    public RoleDtos.RoleView create(RoleDtos.RoleRequest request) {
        String organizationId = currentUserService.require().organizationId();
        if (roleRepository.existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(
                organizationId, request.code())) {
            throw new ConflictException("ROLE_CODE_EXISTS", "Já existe um papel com este código.");
        }

        Role role = new Role();
        role.setId(com.opintel.domain.Ids.next("role"));
        role.setOrganizationId(organizationId);
        role.setCode(request.code().trim().toUpperCase());
        role.setName(request.name().trim());
        role.setDescription(trimToNull(request.description()));
        role.setSystemRole(false);
        role.setPermissions(resolvePermissions(request.permissions()));

        return toView(roleRepository.save(role));
    }

    @Transactional
    public RoleDtos.RoleView update(String id, RoleDtos.RoleRequest request) {
        String organizationId = currentUserService.require().organizationId();
        Role role = load(id, organizationId);
        if (role.isSystemRole()) {
            throw new ConflictException("SYSTEM_ROLE_LOCKED", "Papéis de sistema não podem ser alterados.");
        }

        if (!role.getCode().equalsIgnoreCase(request.code())
                && roleRepository.existsByOrganizationIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(
                        organizationId, request.code(), id)) {
            throw new ConflictException("ROLE_CODE_EXISTS", "Já existe um papel com este código.");
        }

        role.setCode(request.code().trim().toUpperCase());
        role.setName(request.name().trim());
        role.setDescription(trimToNull(request.description()));
        role.setPermissions(resolvePermissions(request.permissions()));

        return toView(roleRepository.save(role));
    }

    @Transactional
    public void delete(String id) {
        String organizationId = currentUserService.require().organizationId();
        Role role = load(id, organizationId);
        if (role.isSystemRole()) {
            throw new ConflictException("SYSTEM_ROLE_LOCKED", "Papéis de sistema não podem ser excluídos.");
        }
        if (userAccountRepository.countByOrganizationIdAndRolesId(organizationId, id) > 0) {
            throw new ConflictException("ROLE_IN_USE", "O papel está atribuído a usuários.");
        }
        role.markDeleted();
        roleRepository.save(role);
    }

    private Role load(String id, String organizationId) {
        return roleRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("ROLE_NOT_FOUND", "Papel não encontrado."));
    }

    private Set<Permission> resolvePermissions(List<String> codes) {
        List<String> distinct = codes == null ? List.of() : codes.stream().distinct().toList();
        List<Permission> found = permissionRepository.findAllById(distinct);
        if (found.size() != distinct.size()) {
            throw new BusinessException("INVALID_PERMISSION", "Uma ou mais permissões são inválidas.");
        }
        return new LinkedHashSet<>(found);
    }

    private RoleDtos.RoleView toView(Role role) {
        List<RoleDtos.PermissionView> permissions = role.getPermissions().stream()
                .map(permission -> new RoleDtos.PermissionView(
                        permission.getCode(), permission.getDescription(), permission.getGroup()))
                .sorted((a, b) -> a.code().compareTo(b.code()))
                .toList();
        return new RoleDtos.RoleView(
                role.getId(),
                role.getCode(),
                role.getName(),
                role.getDescription(),
                role.isSystemRole(),
                permissions);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
