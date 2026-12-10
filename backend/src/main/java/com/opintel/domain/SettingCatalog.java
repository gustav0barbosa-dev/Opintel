package com.opintel.domain;

import java.util.Arrays;
import java.util.Optional;

/**
 * Catálogo de parâmetros organizacionais editáveis pelo gestor.
 *
 * <p>O catálogo define chave, tipo, valor padrão e agrupamento. Os valores
 * efetivos ficam em {@code organization_settings}; quando não há registro, o
 * valor padrão do catálogo é usado.</p>
 */
public enum SettingCatalog {

    TIMEZONE("organization.timezone", "Fuso horário",
            "Fuso horário usado em datas e relatórios da organização.",
            "Geral", SettingType.TEXT, "America/Sao_Paulo", 1),
    LOCALE("organization.locale", "Idioma",
            "Idioma padrão de textos e formatação da organização.",
            "Geral", SettingType.TEXT, "pt-BR", 2),
    DEFAULT_PRIORITY("tickets.default_priority", "Prioridade padrão",
            "Prioridade aplicada quando o ticket não informa uma prioridade.",
            "Atendimento", SettingType.TEXT, "Média", 3),
    SLA_HOURS("tickets.sla_hours", "SLA padrão (horas)",
            "Prazo padrão de atendimento em horas, usado como referência.",
            "Atendimento", SettingType.NUMBER, "24", 4),
    ALLOW_EXTERNAL_REQUESTS("tickets.allow_external_requests", "Solicitações externas",
            "Permite que pessoas fora da organização abram solicitações.",
            "Atendimento", SettingType.BOOLEAN, "false", 5),
    SESSION_TIMEOUT("security.session_timeout_minutes", "Timeout de sessão (minutos)",
            "Tempo de inatividade até o encerramento da sessão.",
            "Segurança", SettingType.NUMBER, "60", 6);

    /** Tipo do valor aceito pelo parâmetro. */
    public enum SettingType {
        TEXT,
        NUMBER,
        BOOLEAN
    }

    private final String key;
    private final String label;
    private final String description;
    private final String group;
    private final SettingType type;
    private final String defaultValue;
    private final int sortOrder;

    SettingCatalog(String key,
                   String label,
                   String description,
                   String group,
                   SettingType type,
                   String defaultValue,
                   int sortOrder) {
        this.key = key;
        this.label = label;
        this.description = description;
        this.group = group;
        this.type = type;
        this.defaultValue = defaultValue;
        this.sortOrder = sortOrder;
    }

    public String getKey() {
        return key;
    }

    public String getLabel() {
        return label;
    }

    public String getDescription() {
        return description;
    }

    public String getGroup() {
        return group;
    }

    public SettingType getType() {
        return type;
    }

    public String getDefaultValue() {
        return defaultValue;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public static Optional<SettingCatalog> fromKey(String key) {
        if (key == null) {
            return Optional.empty();
        }
        return Arrays.stream(values())
                .filter(setting -> setting.key.equalsIgnoreCase(key.trim()))
                .findFirst();
    }
}
