package com.opintel.application;

import com.opintel.api.dto.AuthDtos;
import com.opintel.domain.UserAccount;
import com.opintel.infrastructure.config.AppProperties;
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
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

/**
 * Autenticação real com sessão de servidor.
 *
 * <p>O login valida e-mail/senha no banco, cria uma nova sessão (evitando
 * fixation), grava o contexto autenticado no repositório de segurança e
 * devolve o usuário com a organização ativa. A expiração é deslizante: cada
 * requisição renova o prazo da sessão no contêiner.</p>
 */
@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final UserAccountRepository userAccountRepository;
    private final AppProperties properties;

    public AuthService(AuthenticationManager authenticationManager,
                       SecurityContextRepository securityContextRepository,
                       UserAccountRepository userAccountRepository,
                       AppProperties properties) {
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.userAccountRepository = userAccountRepository;
        this.properties = properties;
    }

    @Transactional
    public AuthDtos.LoginResponse login(AuthDtos.LoginRequest request,
                                        HttpServletRequest httpRequest,
                                        HttpServletResponse httpResponse) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim(), request.password()));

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
