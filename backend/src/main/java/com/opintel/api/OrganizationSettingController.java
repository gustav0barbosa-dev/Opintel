package com.opintel.api;

import com.opintel.api.dto.OrganizationSettingDtos;
import com.opintel.application.OrganizationSettingService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Parâmetros organizacionais da organização ativa.
 */
@RestController
@RequestMapping("/api/v1/organization/settings")
public class OrganizationSettingController {

    private final OrganizationSettingService settingService;

    public OrganizationSettingController(OrganizationSettingService settingService) {
        this.settingService = settingService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('settings:read')")
    public List<OrganizationSettingDtos.SettingView> list() {
        return settingService.list();
    }

    @PutMapping
    @PreAuthorize("hasAuthority('settings:write')")
    public List<OrganizationSettingDtos.SettingView> update(
            @Valid @RequestBody OrganizationSettingDtos.UpdateSettingsRequest request) {
        return settingService.update(request);
    }
}
