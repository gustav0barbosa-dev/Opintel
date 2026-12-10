package com.opintel.api;

import com.opintel.api.dto.OperationalSystemDtos;
import com.opintel.api.dto.SlaPolicyDtos;
import com.opintel.application.OperationalSystemService;
import com.opintel.application.SlaPolicyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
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
 * Sistemas Helpdesk configuráveis da organização ativa.
 */
@RestController
@RequestMapping("/api/v1/operational-systems")
public class OperationalSystemController {

    private final OperationalSystemService service;
    private final SlaPolicyService slaPolicyService;

    public OperationalSystemController(OperationalSystemService service,
                                       SlaPolicyService slaPolicyService) {
        this.service = service;
        this.slaPolicyService = slaPolicyService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('helpdesks:read')")
    public List<OperationalSystemDtos.OperationalSystemView> list() {
        return service.list();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('helpdesks:read')")
    public OperationalSystemDtos.OperationalSystemView get(@PathVariable String id) {
        return service.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public OperationalSystemDtos.OperationalSystemView create(
            @Valid @RequestBody OperationalSystemDtos.CreateRequest request) {
        return service.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public OperationalSystemDtos.OperationalSystemView update(
            @PathVariable String id,
            @Valid @RequestBody OperationalSystemDtos.UpdateRequest request) {
        return service.update(id, request);
    }

    // -------------------------------------------------------------------------
    // Políticas SLA
    // -------------------------------------------------------------------------

    @GetMapping("/{id}/sla-policies")
    @PreAuthorize("hasAuthority('helpdesks:read')")
    public List<SlaPolicyDtos.SlaPolicyView> listSlaPolicies(@PathVariable String id) {
        String organizationId = currentUserService.require().organizationId();
        // Verify the helpdesk belongs to the organization
        service.get(id);
        return slaPolicyService.list();
    }

    @GetMapping("/{id}/sla-policies/{slaId}")
    @PreAuthorize("hasAuthority('helpdesks:read')")
    public SlaPolicyDtos.SlaPolicyView getSlaPolicy(@PathVariable String id,
                                                    @PathVariable String slaId) {
        String organizationId = currentUserService.require().organizationId();
        service.get(id);
        return slaPolicyService.get(slaId);
    }

    @PostMapping("/{id}/sla-policies")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public SlaPolicyDtos.SlaPolicyView createSlaPolicy(@PathVariable String id,
                                                       @Valid @RequestBody SlaPolicyDtos.Request request) {
        String organizationId = currentUserService.require().organizationId();
        // Verify the helpdesk belongs to the organization
        service.get(id);
        return slaPolicyService.create(request);
    }

    @PutMapping("/{id}/sla-policies/{slaId}")
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public SlaPolicyDtos.SlaPolicyView updateSlaPolicy(@PathVariable String id,
                                                       @PathVariable String slaId,
                                                       @Valid @RequestBody SlaPolicyDtos.UpdateRequest request) {
        String organizationId = currentUserService.require().organizationId();
        service.get(id);
        return slaPolicyService.update(slaId, request);
    }

    @DeleteMapping("/{id}/sla-policies/{slaId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public void deleteSlaPolicy(@PathVariable String id,
                                @PathVariable String slaId) {
        String organizationId = currentUserService.require().organizationId();
        service.get(id);
        slaPolicyService.delete(slaId);
    }
}
