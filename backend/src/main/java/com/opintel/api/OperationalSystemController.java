package com.opintel.api;

import com.opintel.api.dto.OperationalSystemDtos;
import com.opintel.api.dto.SlaPolicyDtos;
import com.opintel.application.OperationalSystemService;
import com.opintel.application.SlaPolicyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/operational-systems")
public class OperationalSystemController {
    private final OperationalSystemService service;
    private final SlaPolicyService slaPolicyService;

    public OperationalSystemController(OperationalSystemService service, SlaPolicyService slaPolicyService) {
        this.service = service;
        this.slaPolicyService = slaPolicyService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('helpdesks:read')")
    public List<OperationalSystemDtos.OperationalSystemView> list() { return service.list(); }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('helpdesks:read')")
    public OperationalSystemDtos.OperationalSystemView get(@PathVariable String id) { return service.get(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public OperationalSystemDtos.OperationalSystemView create(
            @Valid @RequestBody OperationalSystemDtos.CreateRequest request) { return service.create(request); }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public OperationalSystemDtos.OperationalSystemView update(
            @PathVariable String id, @Valid @RequestBody OperationalSystemDtos.UpdateRequest request) {
        return service.update(id, request);
    }

    @GetMapping("/{id}/sla-policies")
    @PreAuthorize("hasAuthority('helpdesks:read')")
    public List<SlaPolicyDtos.SlaPolicyView> listSlaPolicies(@PathVariable String id) {
        service.get(id);
        return slaPolicyService.list(id);
    }

    @GetMapping("/{id}/sla-policies/{slaId}")
    @PreAuthorize("hasAuthority('helpdesks:read')")
    public SlaPolicyDtos.SlaPolicyView getSlaPolicy(@PathVariable String id, @PathVariable String slaId) {
        service.get(id);
        return slaPolicyService.get(id, slaId);
    }

    @PostMapping("/{id}/sla-policies")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public SlaPolicyDtos.SlaPolicyView createSlaPolicy(
            @PathVariable String id, @Valid @RequestBody SlaPolicyDtos.CreateRequest request) {
        service.get(id);
        return slaPolicyService.create(id, request);
    }

    @PutMapping("/{id}/sla-policies/{slaId}")
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public SlaPolicyDtos.SlaPolicyView updateSlaPolicy(
            @PathVariable String id, @PathVariable String slaId,
            @Valid @RequestBody SlaPolicyDtos.UpdateRequest request) {
        service.get(id);
        return slaPolicyService.update(id, slaId, request);
    }

    @DeleteMapping("/{id}/sla-policies/{slaId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasAuthority('helpdesks:write')")
    public void deleteSlaPolicy(@PathVariable String id, @PathVariable String slaId) {
        service.get(id);
        slaPolicyService.delete(id, slaId);
    }
}