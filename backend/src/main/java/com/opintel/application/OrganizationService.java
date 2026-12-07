package com.opintel.application;

import com.opintel.api.dto.OrganizationDtos;
import com.opintel.domain.Organization;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.OrganizationRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Consulta e edição da organização ativa.
 *
 * <p>A organização é sempre a do usuário autenticado; o cliente não informa
 * {@code organizationId}.</p>
 */
@Service
public class OrganizationService {

    private final OrganizationRepository organizationRepository;
    private final CurrentUserService currentUserService;

    public OrganizationService(OrganizationRepository organizationRepository,
                               CurrentUserService currentUserService) {
        this.organizationRepository = organizationRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public OrganizationDtos.OrganizationView getCurrent() {
        return toView(loadCurrent());
    }

    @Transactional
    public OrganizationDtos.OrganizationView update(OrganizationDtos.UpdateOrganizationRequest request) {
        Organization organization = loadCurrent();

        organizationRepository.findBySubdomain(request.subdomain())
                .filter(other -> !other.getId().equals(organization.getId()))
                .ifPresent(other -> {
                    throw new ConflictException("SUBDOMAIN_IN_USE", "O subdomínio já está em uso.");
                });

        organization.setName(request.name().trim());
        organization.setSubdomain(request.subdomain().trim().toLowerCase());
        organization.setStatus(request.status());
        organization.setPlan(request.plan());

        return toView(organizationRepository.save(organization));
    }

    private Organization loadCurrent() {
        String organizationId = currentUserService.require().organizationId();
        return organizationRepository.findById(organizationId)
                .filter(organization -> !organization.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("ORGANIZATION_NOT_FOUND",
                        "Organização ativa não encontrada."));
    }

    private OrganizationDtos.OrganizationView toView(Organization organization) {
        return new OrganizationDtos.OrganizationView(
                organization.getId(),
                organization.getName(),
                organization.getSubdomain(),
                organization.getStatus(),
                organization.getPlan(),
                organization.getCreatedAt(),
                organization.getUpdatedAt());
    }
}
