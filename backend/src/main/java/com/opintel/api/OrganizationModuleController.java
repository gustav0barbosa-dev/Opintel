package com.opintel.api;

import com.opintel.api.dto.OrganizationModuleDtos;
import com.opintel.application.OrganizationModuleService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Módulos disponíveis na organização ativa.
 *
 * <p>A leitura é liberada para qualquer usuário autenticado porque a navegação
 * da interface depende dos módulos habilitados. A alteração exige
 * {@code modules:write}.</p>
 */
@RestController
@RequestMapping("/api/v1/organization/modules")
public class OrganizationModuleController {

    private final OrganizationModuleService moduleService;

    public OrganizationModuleController(OrganizationModuleService moduleService) {
        this.moduleService = moduleService;
    }

    @GetMapping
    public List<OrganizationModuleDtos.ModuleView> list() {
        return moduleService.list();
    }

    @PutMapping
    @PreAuthorize("hasAuthority('modules:write')")
    public List<OrganizationModuleDtos.ModuleView> update(
            @Valid @RequestBody OrganizationModuleDtos.UpdateModulesRequest request) {
        return moduleService.update(request);
    }
}
