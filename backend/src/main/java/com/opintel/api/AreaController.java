package com.opintel.api;

import com.opintel.api.dto.AreaDtos;
import com.opintel.application.AreaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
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
 * Áreas / departamentos da organização ativa.
 */
@RestController
@RequestMapping("/api/v1/areas")
public class AreaController {

    private final AreaService areaService;

    public AreaController(AreaService areaService) {
        this.areaService = areaService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('areas:read')")
    public List<AreaDtos.AreaView> list() {
        return areaService.list();
    }

    @PostMapping
    @PreAuthorize("hasAuthority('areas:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public AreaDtos.AreaView create(@Valid @RequestBody AreaDtos.AreaRequest request) {
        return areaService.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('areas:write')")
    public AreaDtos.AreaView update(@PathVariable String id,
                                    @Valid @RequestBody AreaDtos.AreaRequest request) {
        return areaService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('areas:write')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        areaService.delete(id);
    }
}
