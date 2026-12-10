package com.opintel.application;

import com.opintel.api.dto.OrganizationSettingDtos;
import com.opintel.domain.Ids;
import com.opintel.domain.OrganizationSetting;
import com.opintel.domain.SettingCatalog;
import com.opintel.domain.exception.BusinessException;
import com.opintel.infrastructure.persistence.OrganizationSettingRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * Parâmetros organizacionais editáveis pelo gestor.
 *
 * <p>Valores são validados pelo {@link SettingCatalog}. Chaves sem registro usam
 * o valor padrão; enviar um valor vazio restaura o padrão.</p>
 */
@Service
public class OrganizationSettingService {

    private final OrganizationSettingRepository repository;
    private final CurrentUserService currentUserService;

    public OrganizationSettingService(OrganizationSettingRepository repository,
                                      CurrentUserService currentUserService) {
        this.repository = repository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<OrganizationSettingDtos.SettingView> list() {
        String organizationId = currentUserService.require().organizationId();
        Map<String, OrganizationSetting> saved = repository
                .findByOrganizationIdAndDeletedAtIsNull(organizationId)
                .stream()
                .collect(Collectors.toMap(OrganizationSetting::getSettingKey,
                        Function.identity(), (left, right) -> left));

        return java.util.Arrays.stream(SettingCatalog.values())
                .sorted(Comparator.comparingInt(SettingCatalog::getSortOrder))
                .map(setting -> {
                    OrganizationSetting entity = saved.get(setting.getKey());
                    String value = entity == null || entity.getSettingValue() == null
                            ? setting.getDefaultValue()
                            : entity.getSettingValue();
                    return toView(setting, value);
                })
                .toList();
    }

    @Transactional
    public List<OrganizationSettingDtos.SettingView> update(
            OrganizationSettingDtos.UpdateSettingsRequest request) {
        String organizationId = currentUserService.require().organizationId();

        for (Map.Entry<String, String> entry : request.settings().entrySet()) {
            SettingCatalog setting = SettingCatalog.fromKey(entry.getKey())
                    .orElseThrow(() -> new BusinessException("UNKNOWN_SETTING",
                            "Parâmetro desconhecido: " + entry.getKey()));
            apply(organizationId, setting, normalize(setting, entry.getValue()));
        }

        return list();
    }

    private void apply(String organizationId, SettingCatalog setting, String value) {
        OrganizationSetting entity = repository
                .findByOrganizationIdAndSettingKey(organizationId, setting.getKey())
                .orElseGet(() -> {
                    OrganizationSetting created = new OrganizationSetting();
                    created.setId(Ids.next("set"));
                    created.setOrganizationId(organizationId);
                    created.setSettingKey(setting.getKey());
                    return created;
                });
        if (entity.isDeleted()) {
            entity.restore();
        }
        entity.setSettingValue(value);
        repository.save(entity);
    }

    /**
     * Valida e normaliza o valor recebido. Valor vazio restaura o padrão
     * (armazenado como {@code null}).
     */
    private String normalize(SettingCatalog setting, String rawValue) {
        String value = rawValue == null ? "" : rawValue.trim();
        if (value.isEmpty()) {
            return null;
        }
        if (value.length() > 500) {
            throw new BusinessException("INVALID_SETTING_VALUE",
                    "O valor do parâmetro " + setting.getLabel() + " deve ter no máximo 500 caracteres.");
        }

        return switch (setting.getType()) {
            case TEXT -> value;
            case NUMBER -> normalizeNumber(setting, value);
            case BOOLEAN -> normalizeBoolean(setting, value);
        };
    }

    private String normalizeNumber(SettingCatalog setting, String value) {
        try {
            long number = Long.parseLong(value);
            if (number < 0) {
                throw new NumberFormatException();
            }
            return Long.toString(number);
        } catch (NumberFormatException exception) {
            throw new BusinessException("INVALID_SETTING_VALUE",
                    "O parâmetro " + setting.getLabel() + " deve ser um número inteiro não negativo.");
        }
    }

    private String normalizeBoolean(SettingCatalog setting, String value) {
        if ("true".equalsIgnoreCase(value) || "false".equalsIgnoreCase(value)) {
            return value.toLowerCase(java.util.Locale.ROOT);
        }
        throw new BusinessException("INVALID_SETTING_VALUE",
                "O parâmetro " + setting.getLabel() + " deve ser true ou false.");
    }

    private OrganizationSettingDtos.SettingView toView(SettingCatalog setting, String value) {
        return new OrganizationSettingDtos.SettingView(
                setting.getKey(),
                setting.getLabel(),
                setting.getDescription(),
                setting.getGroup(),
                setting.getType().name(),
                value,
                setting.getDefaultValue());
    }
}
