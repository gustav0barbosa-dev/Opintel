package com.opintel.infrastructure.security;

import com.opintel.domain.Permission;
import com.opintel.domain.Role;
import com.opintel.domain.UserAccount;
import com.opintel.infrastructure.persistence.OrganizationRepository;
import com.opintel.infrastructure.persistence.UserAccountRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.Set;

/**
 * Carrega o usuário da organização para o Spring Security.
 *
 * <p>A organização ativa vem do vínculo persistido, nunca de um campo enviado
 * pelo cliente. Usuários inativos continuam sendo encontrados, mas ficam
 * desabilitados e não conseguem autenticar.</p>
 */
@Service
public class AppUserDetailsService implements UserDetailsService {

    private final UserAccountRepository userAccountRepository;
    private final OrganizationRepository organizationRepository;

    public AppUserDetailsService(UserAccountRepository userAccountRepository,
                                 OrganizationRepository organizationRepository) {
        this.userAccountRepository = userAccountRepository;
        this.organizationRepository = organizationRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        String email = username == null ? "" : username.trim();
        UserAccount user = userAccountRepository.findByEmailIgnoreCaseAndDeletedAtIsNull(email)
                .orElseThrow(() -> new UsernameNotFoundException("Credenciais inválidas."));

        String organizationName = organizationRepository.findById(user.getOrganizationId())
                .filter(organization -> !organization.isDeleted())
                .map(organization -> organization.getName())
                .orElseThrow(() -> new UsernameNotFoundException("Organização inválida."));

        Set<String> roles = new LinkedHashSet<>();
        Set<String> permissions = new LinkedHashSet<>();
        for (Role role : user.getRoles()) {
            if (role.isDeleted()) {
                continue;
            }
            roles.add(role.getCode());
            for (Permission permission : role.getPermissions()) {
                permissions.add(permission.getCode());
            }
        }

        return new UserPrincipal(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getOrganizationId(),
                organizationName,
                user.getPasswordHash(),
                user.isActive(),
                roles,
                permissions);
    }
}
