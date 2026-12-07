package com.opintel.api;

import com.opintel.api.dto.OrganizationDtos;
import com.opintel.application.OrganizationService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Organização ativa do usuário autenticado.
 */
@RestController
@RequestMapping("/api/v1/organization")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(OrganizationService organizationService) {
        this.organizationService = organizationService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('organization:read')")
    public OrganizationDtos.OrganizationView get() {
        return organizationService.getCurrent();
    }

    @PutMapping
    @PreAuthorize("hasAuthority('organization:write')")
    public OrganizationDtos.OrganizationView update(
            @Valid @RequestBody OrganizationDtos.UpdateOrganizationRequest request) {
        return organizationService.update(request);
    }
}
