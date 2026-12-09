package com.opintel.api;

import com.opintel.api.dto.OperationalSystemDtos;
import com.opintel.application.OperationalSystemService;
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

    public OperationalSystemController(OperationalSystemService service) {
        this.service = service;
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
}
