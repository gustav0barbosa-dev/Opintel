package com.opintel.application;

import com.opintel.api.dto.AuthDtos;
import com.opintel.domain.EventoAuditoria;
import com.opintel.domain.Ids;
import com.opintel.domain.Organization;
import com.opintel.domain.Permission;
import com.opintel.domain.Role;
import com.opintel.domain.UserAccount;
import com.opintel.domain.exception.ConflictException;
import com.opintel.infrastructure.config.AppProperties;
import com.opintel.infrastructure.persistence.EventoAuditoriaRepository;
import com.opintel.infrastructure.persistence.OrganizationRepository;
import com.opintel.infrastructure.persistence.PermissionRepository;
import com.opintel.infrastructure.persistence.RoleRepository;
import com.opintel.infrastructure.persistence.UserAccountRepository;
import com.opintel.infrastructure.security.UserPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Autenticação real com sessão de servidor.
 *
 * <p>O login valida e-mail/senha no banco, cria uma nova sessão (evitando
 * fixation), grava o contexto autenticado no repositório de segurança e
 * devolve o usuário com a organização ativa. A expiração é deslizante: cada
 * requisição renova o prazo da sessão no contêiner.</p>
 *
 * <p>O cadastro cria, na mesma transação, a organização, o papel técnico de
 * proprietário e o primeiro usuário administrador. Nenhum catálogo, área,
 * equipe, workflow ou Helpdesk é criado automaticamente: a organização nasce
 * vazia e é configurada pelo próprio cliente no onboarding.</p>
 */
@Service
public class AuthService {

    private static final String OWNER_ROLE_CODE = "OWNER";

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final UserAccountRepository userAccountRepository;
    private final OrganizationRepository organizationRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final EventoAuditoriaRepository auditRepository;
    private final OrganizationModuleService organizationModuleService;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties properties;

    public AuthService(AuthenticationManager authenticationManager,
                       SecurityContextRepository securityContextRepository,
                       UserAccountRepository userAccountRepository,
                       OrganizationRepository organizationRepository,
                       RoleRepository roleRepository,
                       PermissionRepository permissionRepository,
                       EventoAuditoriaRepository auditRepository,
                       OrganizationModuleService organizationModuleService,
                       PasswordEncoder passwordEncoder,
                       AppProperties properties) {
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.userAccountRepository = userAccountRepository;
        this.organizationRepository = organizationRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.auditRepository = auditRepository;
        this.organizationModuleService = organizationModuleService;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
    }

    @Transactional
    public AuthDtos.LoginResponse register(AuthDtos.RegisterRequest request,
                                           HttpServletRequest httpRequest,
                                           HttpServletResponse httpResponse) {
        String email = normalizeEmail(request.email());
        if (userAccountRepository.existsByEmailIgnoreCaseAndDeletedAtIsNull(email)) {
            throw new ConflictException("EMAIL_IN_USE", "Já existe uma conta com este e-mail.");
        }

        Organization organization = createOrganization(request.organizationName(), request.organizationSubdomain());
        organizationModuleService.ensureDefaults(organization.getId());
        Role ownerRole = createOwnerRole(organization.getId());

        UserAccount user = new UserAccount();
        user.setId(Ids.next("user"));
        user.setOrganizationId(organization.getId());
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setStatus("Ativo");
        user.setRoles(new LinkedHashSet<>(Set.of(ownerRole)));
        userAccountRepository.saveAndFlush(user);

        recordAudit(organization.getId(), user.getId(), "Criação de conta e organização", user);

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.password()));
        establishSession(authentication, httpRequest, httpResponse);

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        userAccountRepository.findById(principal.getId()).ifPresent(account -> markLogin(account));

        return new AuthDtos.LoginResponse(toView(principal), expiresAt());
    }

    @Transactional
    public AuthDtos.LoginResponse login(AuthDtos.LoginRequest request,
                                        HttpServletRequest httpRequest,
                                        HttpServletResponse httpResponse) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizeEmail(request.email()), request.password()));

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();

        HttpSession existing = httpRequest.getSession(false);
        if (existing != null) {
            existing.invalidate();
        }
        HttpSession session = httpRequest.getSession(true);
        session.setMaxInactiveInterval((int) sessionTimeout().toSeconds());

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, httpRequest, httpResponse);

        userAccountRepository.findById(principal.getId()).ifPresent(user -> markLogin(user, principal));

        return new AuthDtos.LoginResponse(toView(principal), expiresAt());
    }

    @Transactional(readOnly = true)
    public AuthDtos.UserView currentUser() {
        return toView(requirePrincipal());
    }

    public Instant expiresAt() {
        return Instant.now().plus(sessionTimeout());
    }

    public void logout(HttpServletRequest httpRequest) {
        HttpSession session = httpRequest.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
    }

    private Organization createOrganization(String name, String requestedSubdomain) {
        Organization organization = new Organization();
        organization.setId(Ids.next("org"));
        organization.setName(name.trim());
        organization.setSubdomain(uniqueSubdomain(requestedSubdomain, name));
        return organizationRepository.save(organization);
    }

    private Role createOwnerRole(String organizationId) {
        Role role = new Role();
        role.setId(Ids.next("role"));
        role.setOrganizationId(organizationId);
        role.setCode(OWNER_ROLE_CODE);
        role.setName("Proprietário");
        role.setDescription("Acesso administrativo completo à organização.");
        role.setSystemRole(true);
        List<Permission> permissions = permissionRepository.findAllByOrderByGroupAscCodeAsc();
        role.setPermissions(new LinkedHashSet<>(permissions));
        return roleRepository.save(role);
    }

    private void establishSession(Authentication authentication,
                                  HttpServletRequest httpRequest,
                                  HttpServletResponse httpResponse) {
        HttpSession existing = httpRequest.getSession(false);
        if (existing != null) {
            existing.invalidate();
        }
        HttpSession session = httpRequest.getSession(true);
        session.setMaxInactiveInterval((int) sessionTimeout().toSeconds());

        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, httpRequest, httpResponse);
    }

    private void recordAudit(String organizationId, String userId, String action, UserAccount user) {
        EventoAuditoria event = new EventoAuditoria();
        event.setId(Ids.next("audit"));
        event.setOrganizationId(organizationId);
        event.setLoggedAt(Instant.now());
        event.setLoggedBy(user.getEmail());
        event.setOperation("INSERT");
        event.setAffectedEntity("UserAccount");
        event.setAffectedId(userId);
        event.setDetailsJson("{\"action\":\"" + action + "\"}");
        auditRepository.save(event);
    }

    private String uniqueSubdomain(String requested, String organizationName) {
        String base = requested == null || requested.isBlank()
                ? slugify(organizationName)
                : requested.trim().toLowerCase(Locale.ROOT);
        String candidate = base;
        int suffix = 2;
        while (organizationRepository.findBySubdomain(candidate).isPresent()) {
            candidate = base + "-" + suffix;
            suffix++;
        }
        return candidate;
    }

    private String slugify(String value) {
        String normalized = Normalizer.normalize(value, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        String slug = normalized.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (slug.isBlank()) {
            slug = "organizacao";
        }
        return slug.length() > 100 ? slug.substring(0, 100) : slug;
    }

    private void markLogin(UserAccount user) {
        user.setLastLoginAt(Instant.now());
        userAccountRepository.save(user);
    }

    private void markLogin(UserAccount user, UserPrincipal principal) {
        user.setLastLoginAt(Instant.now());
        userAccountRepository.save(user);
    }

    private Duration sessionTimeout() {
        Duration configured = properties.security() == null ? null : properties.security().sessionTimeout();
        return configured == null || configured.isNegative() || configured.isZero()
                ? Duration.ofMinutes(60)
                : configured;
    }

    private UserPrincipal requirePrincipal() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new org.springframework.security.access.AccessDeniedException("Autenticação necessária.");
        }
        return principal;
    }

    private String normalizeEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    private AuthDtos.UserView toView(UserPrincipal principal) {
        return new AuthDtos.UserView(
                principal.getId(),
                principal.getName(),
                principal.getEmail(),
                principal.getOrganizationId(),
                principal.getOrganizationName(),
                List.copyOf(principal.getRoles()),
                List.copyOf(principal.getPermissions()));
    }
}
