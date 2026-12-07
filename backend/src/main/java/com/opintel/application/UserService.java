package com.opintel.application;

import com.opintel.api.dto.UserDtos;
import com.opintel.domain.Role;
import com.opintel.domain.UserAccount;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.RoleRepository;
import com.opintel.infrastructure.persistence.UserAccountRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Cadastro de usuários da organização ativa.
 *
 * <p>Papéis são validados contra a organização do usuário autenticado. Um
 * usuário não pode desativar nem excluir a própria conta.</p>
 */
@Service
public class UserService {

    private final UserAccountRepository userAccountRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final CurrentUserService currentUserService;

    public UserService(UserAccountRepository userAccountRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       CurrentUserService currentUserService) {
        this.userAccountRepository = userAccountRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<UserDtos.UserView> list() {
        String organizationId = currentUserService.require().organizationId();
        return userAccountRepository.findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    @Transactional
    public UserDtos.UserView create(UserDtos.CreateUserRequest request) {
        String organizationId = currentUserService.require().organizationId();
        String email = normalizeEmail(request.email());
        if (userAccountRepository.existsByOrganizationIdAndEmailIgnoreCaseAndDeletedAtIsNull(
                organizationId, email)) {
            throw new ConflictException("EMAIL_IN_USE", "Já existe um usuário com este e-mail.");
        }

        UserAccount user = new UserAccount();
        user.setId(com.opintel.domain.Ids.next("user"));
        user.setOrganizationId(organizationId);
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setStatus("Ativo");
        user.setRoles(resolveRoles(organizationId, request.roleIds()));

        return toView(userAccountRepository.save(user));
    }

    @Transactional
    public UserDtos.UserView update(String id, UserDtos.UpdateUserRequest request) {
        String currentUserId = currentUserService.require().id();
        String organizationId = currentUserService.require().organizationId();
        UserAccount user = load(id, organizationId);

        String email = normalizeEmail(request.email());
        if (userAccountRepository.existsByOrganizationIdAndEmailIgnoreCaseAndIdNotAndDeletedAtIsNull(
                organizationId, email, id)) {
            throw new ConflictException("EMAIL_IN_USE", "Já existe um usuário com este e-mail.");
        }
        if (id.equals(currentUserId) && "Inativo".equals(request.status())) {
            throw new BusinessException("SELF_DEACTIVATION", "Você não pode desativar a própria conta.");
        }

        user.setName(request.name().trim());
        user.setEmail(email);
        user.setStatus(request.status());
        user.setRoles(resolveRoles(organizationId, request.roleIds()));
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }

        return toView(userAccountRepository.save(user));
    }

    @Transactional
    public void delete(String id) {
        String currentUserId = currentUserService.require().id();
        String organizationId = currentUserService.require().organizationId();
        if (id.equals(currentUserId)) {
            throw new BusinessException("SELF_DELETE", "Você não pode excluir a própria conta.");
        }
        UserAccount user = load(id, organizationId);
        user.markDeleted();
        userAccountRepository.save(user);
    }

    private UserAccount load(String id, String organizationId) {
        return userAccountRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("USER_NOT_FOUND", "Usuário não encontrado."));
    }

    private Set<Role> resolveRoles(String organizationId, List<String> roleIds) {
        List<String> distinct = roleIds == null ? List.of() : roleIds.stream().distinct().toList();
        if (distinct.isEmpty()) {
            throw new BusinessException("ROLE_REQUIRED", "Selecione ao menos um papel.");
        }
        List<Role> roles = distinct.stream()
                .map(roleId -> roleRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(roleId, organizationId)
                        .orElseThrow(() -> new BusinessException("INVALID_ROLE",
                                "Um ou mais papéis são inválidos para esta organização.")))
                .toList();
        return new LinkedHashSet<>(roles);
    }

    private UserDtos.UserView toView(UserAccount user) {
        List<UserDtos.RoleSummary> roles = user.getRoles().stream()
                .filter(role -> !role.isDeleted())
                .map(role -> new UserDtos.RoleSummary(role.getId(), role.getCode(), role.getName()))
                .sorted((a, b) -> a.name().compareTo(b.name()))
                .toList();
        return new UserDtos.UserView(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getStatus(),
                roles,
                user.getLastLoginAt(),
                user.getCreatedAt(),
                user.getUpdatedAt());
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase();
    }
}
