package com.opintel.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

/**
 * Contratos de formulários dinâmicos versionados.
 *
 * <p>O schema da versão é enviado como lista de campos e regras. O rascunho é
 * editável; a publicação congela a versão. Nenhum DTO aceita
 * {@code organizationId}: o tenant vem da sessão.</p>
 */
public final class FormDtos {

    private static final String FIELD_TYPE_PATTERN =
            "TEXT|TEXTAREA|NUMBER|DATE|DATETIME|SELECT|MULTISELECT|CHECKBOX|EMAIL|PHONE|CPF_CNPJ|FILE|USER|TEAM|REFERENCE";
    private static final String RULE_OPERATOR_PATTERN =
            "EQUALS|NOT_EQUALS|FILLED|EMPTY|CONTAINS";
    private static final String RULE_ACTION_PATTERN =
            "SHOW|HIDE|REQUIRED|OPTIONAL|SET_DEFAULT";

    private FormDtos() {
    }

    public record FieldOptionView(String value, String label) {
    }

    public record FieldView(
            String id,
            String key,
            String label,
            String description,
            String type,
            boolean required,
            String defaultValue,
            String placeholder,
            int sortOrder,
            List<FieldOptionView> options,
            String validation,
            String mask,
            boolean visible,
            boolean editable,
            boolean listVisible,
            boolean filterable
    ) {
    }

    public record FieldRequest(
            @Size(max = 64, message = "O identificador do campo deve ter no máximo 64 caracteres.")
            String id,

            @NotBlank(message = "A chave do campo é obrigatória.")
            @Size(max = 64, message = "A chave deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[a-z][a-z0-9_]*$",
                    message = "Use letras minúsculas, números e sublinhado na chave do campo.")
            String key,

            @NotBlank(message = "O rótulo do campo é obrigatório.")
            @Size(max = 160, message = "O rótulo deve ter no máximo 160 caracteres.")
            String label,

            @Size(max = 500, message = "A ajuda do campo deve ter no máximo 500 caracteres.")
            String description,

            @NotBlank(message = "O tipo do campo é obrigatório.")
            @Pattern(regexp = FIELD_TYPE_PATTERN, message = "Tipo de campo inválido.")
            String type,

            Boolean required,

            @Size(max = 500, message = "O valor padrão deve ter no máximo 500 caracteres.")
            String defaultValue,

            @Size(max = 160, message = "O placeholder deve ter no máximo 160 caracteres.")
            String placeholder,

            List<FieldOptionView> options,

            @Size(max = 1000, message = "A validação deve ter no máximo 1000 caracteres.")
            String validation,

            @Size(max = 64, message = "A máscara deve ter no máximo 64 caracteres.")
            String mask,

            Boolean visible,
            Boolean editable,
            Boolean listVisible,
            Boolean filterable
    ) {
    }

    public record RuleView(
            String id,
            String sourceFieldKey,
            String operator,
            String value,
            String action,
            String targetFieldKey,
            int sortOrder
    ) {
    }

    public record RuleRequest(
            @Size(max = 64, message = "O identificador da regra deve ter no máximo 64 caracteres.")
            String id,

            @NotBlank(message = "A chave do campo de origem é obrigatória.")
            @Size(max = 64, message = "A chave de origem deve ter no máximo 64 caracteres.")
            String sourceFieldKey,

            @NotBlank(message = "O operador é obrigatório.")
            @Pattern(regexp = RULE_OPERATOR_PATTERN, message = "Operador de regra inválido.")
            String operator,

            @Size(max = 255, message = "O valor da comparação deve ter no máximo 255 caracteres.")
            String value,

            @NotBlank(message = "A ação é obrigatória.")
            @Pattern(regexp = RULE_ACTION_PATTERN, message = "Ação de regra inválida.")
            String action,

            @NotBlank(message = "A chave do campo de destino é obrigatória.")
            @Size(max = 64, message = "A chave de destino deve ter no máximo 64 caracteres.")
            String targetFieldKey
    ) {
    }

    public record CreateFormRequest(
            @NotBlank(message = "O nome do formulário é obrigatório.")
            @Size(max = 160, message = "O nome deve ter no máximo 160 caracteres.")
            String name,

            @NotBlank(message = "O código do formulário é obrigatório.")
            @Size(max = 64, message = "O código deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[a-z0-9][a-z0-9-]*$",
                    message = "Use letras minúsculas, números e hífen no código.")
            String code,

            @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
            String description
    ) {
    }

    public record UpdateFormRequest(
            @NotBlank(message = "O nome do formulário é obrigatório.")
            @Size(max = 160, message = "O nome deve ter no máximo 160 caracteres.")
            String name,

            @NotBlank(message = "O código do formulário é obrigatório.")
            @Size(max = 64, message = "O código deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[a-z0-9][a-z0-9-]*$",
                    message = "Use letras minúsculas, números e hífen no código.")
            String code,

            @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
            String description
    ) {
    }

    public record SaveDraftRequest(
            @NotBlank(message = "O nome do formulário é obrigatório.")
            @Size(max = 160, message = "O nome deve ter no máximo 160 caracteres.")
            String name,

            @NotBlank(message = "O código do formulário é obrigatório.")
            @Size(max = 64, message = "O código deve ter no máximo 64 caracteres.")
            @Pattern(regexp = "^[a-z0-9][a-z0-9-]*$",
                    message = "Use letras minúsculas, números e hífen no código.")
            String code,

            @Size(max = 1000, message = "A descrição deve ter no máximo 1000 caracteres.")
            String description,

            @NotEmpty(message = "O formulário precisa de ao menos um campo.")
            @Valid
            List<FieldRequest> fields,

            @NotNull(message = "A lista de regras é obrigatória.")
            @Valid
            List<RuleRequest> rules
    ) {
    }

    public record VersionSummary(
            String id,
            int versionNumber,
            String status,
            Instant publishedAt,
            Instant createdAt,
            boolean editable
    ) {
    }

    public record VersionView(
            String id,
            int versionNumber,
            String status,
            Instant publishedAt,
            Instant createdAt,
            boolean editable,
            List<FieldView> fields,
            List<RuleView> rules
    ) {
    }

    public record FormSummary(
            String id,
            String name,
            String code,
            String description,
            String status,
            int version,
            int fieldCount,
            boolean hasDraft,
            Integer draftVersionNumber,
            Integer publishedVersionNumber,
            Instant updatedAt,
            String ticketTypeId,
            String ticketTypeName
    ) {
    }

    public record FormDetail(
            FormSummary definition,
            VersionView version,
            List<VersionSummary> versions
    ) {
    }
}
