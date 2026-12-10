package com.opintel.application;

import com.opintel.api.dto.OrganizationModuleDtos;
import com.opintel.domain.Ids;
import com.opintel.domain.ModuleCatalog;
import com.opintel.domain.OrganizationModule;
import com.opintel.domain.exception.BusinessException;
import com.opintel.infrastructure.persistence.OrganizationModuleRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Módulos funcionais disponíveis para a organização ativa.
 *
 * <p>O catálogo é fixo no código; a organização guarda apenas o estado de cada
 * módulo. Módulos sem registro seguem o padrão habilitado do catálogo.</p>
 */
@Service
public class OrganizationModuleService {

    private final OrganizationModuleRepository repository;
    private final CurrentUserService currentUserService;

    public OrganizationModuleService(OrganizationModuleRepository repository,
                                     CurrentUserService currentUserService) {
        this.repository = repository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<OrganizationModuleDtos.ModuleView> list() {
        String organizationId = currentUserService.require().organizationId();
        return listFor(organizationId);
    }

    @Transactional
    public List<OrganizationModuleDtos.ModuleView> update(
            OrganizationModuleDtos.UpdateModulesRequest request) {
        String organizationId = currentUserService.require().organizationId();

        for (Map.Entry<String, Boolean> entry : request.modules().entrySet()) {
            ModuleCatalog module = ModuleCatalog.fromCode(entry.getKey())
                    .orElseThrow(() -> new BusinessException("UNKNOWN_MODULE",
                            "Módulo desconhecido: " + entry.getKey()));
            if (entry.getValue() == null) {
                throw new BusinessException("INVALID_MODULE_STATE",
                        "Informe o estado do módulo " + module.getCode() + ".");
            }
            apply(organizationId, module, entry.getValue());
        }

        return listFor(organizationId);
    }

    /**
     * Garante que uma organização nova tenha os módulos padrão persistidos.
     * Chamado no cadastro da organização.
     */
    @Transactional
    public void ensureDefaults(String organizationId) {
        for (ModuleCatalog module : ModuleCatalog.values()) {
            if (repository.findByOrganizationIdAndModuleCode(organizationId, module.getCode()).isEmpty()) {
                apply(organizationId, module, module.isDefaultEnabled());
            }
        }
    }

    private void apply(String organizationId, ModuleCatalog module, boolean enabled) {
        OrganizationModule entity = repository
                .findByOrganizationIdAndModuleCode(organizationId, module.getCode())
                .orElseGet(() -> {
                    OrganizationModule created = new OrganizationModule();
                    created.setId(Ids.next("mod"));
                    created.setOrganizationId(organizationId);
                    created.setModuleCode(module.getCode());
                    return created;
                });
        if (entity.isDeleted()) {
            entity.restore();
        }
        entity.setEnabled(enabled);
        repository.save(entity);
    }

    private List<OrganizationModuleDtos.ModuleView> listFor(String organizationId) {
        Map<String, OrganizationModule> saved = repository
                .findByOrganizationIdAndDeletedAtIsNull(organizationId)
                .stream()
                .collect(Collectors.toMap(OrganizationModule::getModuleCode,
                        Function.identity(), (left, right) -> left));

        return java.util.Arrays.stream(ModuleCatalog.values())
                .sorted(Comparator.comparingInt(ModuleCatalog::getSortOrder))
                .map(module -> {
                    OrganizationModule entity = saved.get(module.getCode());
                    boolean enabled = entity == null ? module.isDefaultEnabled() : entity.isEnabled();
                    return new OrganizationModuleDtos.ModuleView(
                            module.getCode(),
                            module.getDisplayName(),
                            module.getDescription(),
                            module.getGroup(),
                            enabled);
                })
                .toList();
    }
}
