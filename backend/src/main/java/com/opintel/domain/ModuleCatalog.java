package com.opintel.domain;

import java.util.Arrays;
import java.util.Optional;

/**
 * Catálogo de módulos funcionais oferecidos pelo produto.
 *
 * <p>O catálogo é estável e pertence ao código. Cada organização escolhe quais
 * módulos ficam habilitados; a ausência de registro significa que o padrão do
 * catálogo vale para a organização.</p>
 */
public enum ModuleCatalog {

    HELPDESK("HELPDESK", "Helpdesk",
            "Sistemas de atendimento, tipos de ticket e abertura de solicitações.",
            "Operação", 1, true),
    CASES("CASES", "Casos e tarefas",
            "Acompanhamento de casos, tarefas e execução operacional.",
            "Operação", 2, true),
    FORMS("FORMS", "Formulários",
            "Formulários dinâmicos com versionamento e publicação.",
            "Configuração", 3, true),
    WORKFLOW("WORKFLOW", "Workflows",
            "Definição de etapas, transições e publicação de workflows.",
            "Configuração", 4, true),
    CATALOG("CATALOG", "Catálogo",
            "Categorias e prioridades usadas nos atendimentos.",
            "Configuração", 5, true);

    private final String code;
    private final String displayName;
    private final String description;
    private final String group;
    private final int sortOrder;
    private final boolean defaultEnabled;

    ModuleCatalog(String code,
                  String displayName,
                  String description,
                  String group,
                  int sortOrder,
                  boolean defaultEnabled) {
        this.code = code;
        this.displayName = displayName;
        this.description = description;
        this.group = group;
        this.sortOrder = sortOrder;
        this.defaultEnabled = defaultEnabled;
    }

    public String getCode() {
        return code;
    }

    public String getDisplayName() {
        return displayName;
    }

    public String getDescription() {
        return description;
    }

    public String getGroup() {
        return group;
    }

    public int getSortOrder() {
        return sortOrder;
    }

    public boolean isDefaultEnabled() {
        return defaultEnabled;
    }

    public static Optional<ModuleCatalog> fromCode(String code) {
        if (code == null) {
            return Optional.empty();
        }
        return Arrays.stream(values())
                .filter(module -> module.code.equalsIgnoreCase(code.trim()))
                .findFirst();
    }
}
