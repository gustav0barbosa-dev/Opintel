package com.opintel.api.dto;

import jakarta.validation.constraints.NotNull;

import java.util.Map;

/**
 * Contratos dos parâmetros organizacionais.
 */
public final class OrganizationSettingDtos {

    private OrganizationSettingDtos() {
    }

    public record SettingView(
            String key,
            String label,
            String description,
            String group,
            String type,
            String value,
            String defaultValue
    ) {
    }

    /**
     * Atualização parcial: apenas as chaves informadas são alteradas.
     * Um valor vazio restaura o padrão do catálogo.
     */
    public record UpdateSettingsRequest(
            @NotNull(message = "Os parâmetros são obrigatórios.")
            Map<String, String> settings
    ) {
    }
}
