package com.opintel.api.dto;

import jakarta.validation.constraints.NotNull;

import java.util.Map;

/**
 * Contratos dos módulos disponíveis na organização ativa.
 */
public final class OrganizationModuleDtos {

    private OrganizationModuleDtos() {
    }

    public record ModuleView(
            String code,
            String name,
            String description,
            String group,
            boolean enabled
    ) {
    }

    /**
     * Atualização parcial: apenas os módulos informados são alterados.
     * O mapa usa o código do módulo como chave e o estado desejado como valor.
     */
    public record UpdateModulesRequest(
            @NotNull(message = "Os módulos são obrigatórios.")
            Map<String, Boolean> modules
    ) {
    }
}
