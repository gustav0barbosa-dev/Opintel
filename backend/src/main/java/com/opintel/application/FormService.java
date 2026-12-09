package com.opintel.application;

import com.opintel.api.dto.FormDtos;
import com.opintel.domain.FormDefinition;
import com.opintel.domain.FormVersion;
import com.opintel.domain.Ids;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.FormDefinitionRepository;
import com.opintel.infrastructure.persistence.FormVersionRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

@Service
public class FormService {

    private static final String DRAFT = "Rascunho";
    private static final String PUBLISHED = "Publicado";

    private final FormDefinitionRepository definitionRepository;
    private final FormVersionRepository versionRepository;
    private final CurrentUserService currentUserService;
    private final ObjectMapper objectMapper;

    public FormService(FormDefinitionRepository definitionRepository,
                       FormVersionRepository versionRepository,
                       CurrentUserService currentUserService,
                       ObjectMapper objectMapper) {
        this.definitionRepository = definitionRepository;
        this.versionRepository = versionRepository;
        this.currentUserService = currentUserService;
        this.objectMapper = objectMapper;
    }

    // ------------------------------------------------------------------
    // Consultas
    // ------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<FormDtos.FormSummary> list() {
        String organizationId = currentUserService.require().organizationId();
        return definitionRepository.findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(organizationId)
                .stream()
                .map(definition -> toSummary(definition, versionsOf(definition), null))
                .toList();
    }

    @Transactional(readOnly = true)
    public FormDtos.FormDetail get(String id) {
        String organizationId = currentUserService.require().organizationId();
        FormDefinition definition = loadDefinition(id, organizationId);
        List<FormVersion> versions = versionsOf(definition);

        FormVersion current = findDraft(versions)
                .or(() -> versions.stream().findFirst())
                .orElseThrow(() -> new ResourceNotFoundException("FORM_VERSION_NOT_FOUND",
                        "O formulário não possui versões."));

        return new FormDtos.FormDetail(
                toSummary(definition, versions, current),
                toVersionView(current),
                versions.stream().map(this::toVersionSummary).toList()
        );
    }

    @Transactional(readOnly = true)
    public List<FormDtos.VersionSummary> listVersions(String id) {
        String organizationId = currentUserService.require().organizationId();
        FormDefinition definition = loadDefinition(id, organizationId);
        return versionsOf(definition).stream().map(this::toVersionSummary).toList();
    }

    @Transactional(readOnly = true)
    public FormDtos.VersionView getVersion(String id, String versionId) {
        String organizationId = currentUserService.require().organizationId();
        loadDefinition(id, organizationId);
        FormVersion version = versionRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(
                        versionId, organizationId)
                .filter(candidate -> candidate.getFormDefinitionId().equals(id))
                .orElseThrow(() -> new ResourceNotFoundException("FORM_VERSION_NOT_FOUND",
                        "Versão do formulário não encontrada."));
        return toVersionView(version);
    }

    @GetMapping("/{id}/with-ticket-type")
    @PreAuthorize("hasAuthority('forms:read')")
    public FormDtos.FormSummary getWithTicketType(String id) {
        String organizationId = currentUserService.require().organizationId();
        FormDefinition definition = loadDefinition(id, organizationId);
        List<FormVersion> versions = versionsOf(definition);
        FormVersion current = findDraft(versions)
                .or(() -> versions.stream().findFirst())
                .orElseThrow(() -> new ResourceNotFoundException("FORM_VERSION_NOT_FOUND",
                        "O formulário não possui versões."));

        FormDtos.FormSummary summary = toSummary(definition, versions, current);
        // Inclui campos de tipo de ticket da versão corrente
        if (current.getTicketTypeId() != null) {
            summary.ticketTypeId = current.getTicketTypeId();
            summary.ticketTypeName = current.getTicketTypeName();
        }
        return summary;
    }

    // ------------------------------------------------------------------
    // Escrita
    // ------------------------------------------------------------------

    @Transactional
    public FormDtos.FormDetail create(FormDtos.CreateFormRequest request) {
        String organizationId = currentUserService.require().organizationId();
        ensureCodeAvailable(organizationId, request.code(), null);

        FormDefinition definition = new FormDefinition();
        definition.setId(Ids.next("form"));
        definition.setOrganizationId(organizationId);
        definition.setName(request.name().trim());
        definition.setCode(normalizeCode(request.code()));
        definition.setDescription(trimToNull(request.description()));
        definition.setStatus(DRAFT);
        definition.setVersion(0);
        definitionRepository.save(definition);

        FormVersion draft = new FormVersion();
        draft.setId(Ids.next("fver"));
        draft.setOrganizationId(organizationId);
        draft.setFormDefinitionId(definition.getId());
        draft.setVersionNumber(1);
        draft.setStatus(DRAFT);
        versionRepository.save(draft);

        return get(definition.getId());
    }

    @Transactional
    public FormDtos.FormSummary update(String id, FormDtos.UpdateFormRequest request) {
        String organizationId = currentUserService.require().organizationId();
        FormDefinition definition = loadDefinition(id, organizationId);
        ensureCodeAvailable(organizationId, request.code(), id);

        applyMetadata(definition, request.name(), request.code(), request.description());
        definitionRepository.save(definition);

        return toSummary(definition, versionsOf(definition), null);
    }

    @Transactional
    public FormDtos.FormDetail saveDraft(String id, FormDtos.SaveDraftRequest request) {
        String organizationId = currentUserService.require().organizationId();
        FormDefinition definition = loadDefinition(id, organizationId);
        List<FormVersion> versions = versionsOf(definition);
        FormVersion draft = findDraft(versions)
                .orElseThrow(() -> new ConflictException("NO_DRAFT",
                        "Não há rascunho editável. Crie um novo rascunho a partir da versão publicada."));

        ensureCodeAvailable(organizationId, request.code(), id);
        validateStructure(request.fields(), request.rules());

        List<FormDtos.FieldView> fields = mapFields(request.fields());
        List<FormDtos.RuleView> rules = mapRules(request.rules());
        draft.setFieldsJson(writeJson(fields));
        draft.setRulesJson(writeJson(rules));
        versionRepository.save(draft);

        applyMetadata(definition, request.name(), request.code(), request.description());
        if (definition.getVersion() == null || definition.getVersion() == 0) {
            definition.setStatus(DRAFT);
        }
        definitionRepository.save(definition);

        return get(id);
    }

    @Transactional
    public FormDtos.VersionView publish(String id) {
        String organizationId = currentUserService.require().organizationId();
        FormDefinition definition = loadDefinition(id, organizationId);
        List<FormVersion> versions = versionsOf(definition);
        FormVersion draft = findDraft(versions)
                .orElseThrow(() -> new ConflictException("NO_DRAFT",
                        "Não há rascunho para publicar."));

        validateStoredVersion(draft);

        draft.setStatus(PUBLISHED);
        draft.setPublishedAt(Instant.now());
        versionRepository.save(draft);

        definition.setVersion(draft.getVersionNumber());
        definition.setStatus(PUBLISHED);
        definitionRepository.save(definition);

        return toVersionView(draft);
    }

    @Transactional
    public FormDtos.FormDetail createDraft(String id) {
        String organizationId = currentUserService.require().organizationId();
        FormDefinition definition = loadDefinition(id, organizationId);
        List<FormVersion> versions = versionsOf(definition);

        if (findDraft(versions).isPresent()) {
            throw new ConflictException("DRAFT_ALREADY_EXISTS", "Já existe um rascunho em edição.");
        }
        FormVersion latest = versions.stream().findFirst()
                .orElseThrow(() -> new ConflictException("NO_PUBLISHED_VERSION",
                        "Publique uma versão antes de criar um novo rascunho."));
        if (!PUBLISHED.equals(latest.getStatus())) {
            throw new ConflictException("NO_PUBLISHED_VERSION",
                    "Publique uma versão antes de criar um novo rascunho.");
        }

        FormVersion draft = new FormVersion();
        draft.setId(Ids.next("fver"));
        draft.setOrganizationId(organizationId);
        draft.setFormDefinitionId(definition.getId());
        draft.setVersionNumber(latest.getVersionNumber() + 1);
        draft.setStatus(DRAFT);
        // Copia o ticket type da versão publicada para o novo rascunho
        if (latest.getTicketTypeId() != null) {
            draft.setTicketTypeId(latest.getTicketTypeId());
            draft.setTicketTypeName(latest.getTicketTypeName());
        }
        draft.setFieldsJson(latest.getFieldsJson());
        draft.setRulesJson(latest.getRulesJson());
        versionRepository.save(draft);

        return get(id);
    }

    @Transactional
    public void delete(String id) {
        String organizationId = currentUserService.require().organizationId();
        FormDefinition definition = loadDefinition(id, organizationId);
        List<FormVersion> versions = versionsOf(definition);
        boolean hasPublished = versions.stream().anyMatch(version -> PUBLISHED.equals(version.getStatus()));
        if (hasPublished) {
            throw new ConflictException("FORM_PUBLISHED",
                    "Não é possível excluir um formulário com versão publicada.");
        }
        versions.forEach(version -> {
            version.markDeleted();
            versionRepository.save(version);
        });
        definition.markDeleted();
        definitionRepository.save(definition);
    }

    // ------------------------------------------------------------------
    // Validação e mapeamento
    // ------------------------------------------------------------------

    private void validateStructure(List<FormDtos.FieldRequest> fields,
                                   List<FormDtos.RuleRequest> rules) {
        if (fields == null || fields.isEmpty()) {
            throw new BusinessException("FORM_WITHOUT_FIELDS",
                    "O formulário precisa de ao menos um campo.");
        }

        Set<String> keys = new LinkedHashSet<>();
        for (FormDtos.FieldRequest field : fields) {
            String key = field.key().trim().toLowerCase(Locale.ROOT);
            if (!keys.add(key)) {
                throw new BusinessException("DUPLICATE_FIELD_KEY",
                        "Há campos com a mesma chave.");
            }
            if (isSelect(field.type()) && (field.options() == null || field.options().isEmpty())) {
                throw new BusinessException("FIELD_OPTIONS_REQUIRED",
                        "Campos de seleção precisam de ao menos uma opção.");
            }
        }

        if (rules == null) {
            return;
        }
        for (FormDtos.RuleRequest rule : rules) {
            String source = rule.sourceFieldKey().trim().toLowerCase(Locale.ROOT);
            String target = rule.targetFieldKey().trim().toLowerCase(Locale.ROOT);
            if (!keys.contains(source) || !keys.contains(target)) {
                throw new BusinessException("UNKNOWN_RULE_FIELD",
                        "Uma regra referencia um campo inexistente.");
            }
            if (source.equals(target)) {
                throw new BusinessException("SELF_RULE",
                        "Uma regra não pode ter origem e destino iguais.");
            }
        }
    }

    private void validateStoredVersion(FormVersion version) {
        List<FormDtos.FieldView> fields = readFields(version.getFieldsJson());
        if (fields.isEmpty()) {
            throw new BusinessException("FORM_WITHOUT_FIELDS",
                    "O formulário precisa de ao menos um campo para ser publicado.");
        }
        Set<String> keys = new LinkedHashSet<>();
        for (FormDtos.FieldView field : fields) {
            keys.add(field.key().toLowerCase(Locale.ROOT));
        }
        for (FormDtos.RuleView rule : readRules(version.getRulesJson())) {
            String source = rule.sourceFieldKey().toLowerCase(Locale.ROOT);
            String target = rule.targetFieldKey().toLowerCase(Locale.ROOT);
            if (!keys.contains(source) || !keys.contains(target)) {
                throw new BusinessException("UNKNOWN_RULE_FIELD",
                        "Uma regra referencia um campo inexistente.");
            }
            if (source.equals(target)) {
                throw new BusinessException("SELF_RULE",
                        "Uma regra não pode ter origem e destino iguais.");
            }
        }
    }

    private void ensureCodeAvailable(String organizationId, String code, String currentId) {
        String normalized = normalizeCode(code);
        boolean exists = currentId == null
                ? definitionRepository.existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(
                        organizationId, normalized)
                : definitionRepository.existsByOrganizationIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(
                        organizationId, normalized, currentId);
        if (exists) {
            throw new ConflictException("FORM_CODE_EXISTS",
                    "Já existe um formulário com este código.");
        }
    }

    private void applyMetadata(FormDefinition definition, String name, String code, String description) {
        definition.setName(name.trim());
        definition.setCode(normalizeCode(code));
        definition.setDescription(trimToNull(description));
    }

    private FormDefinition loadDefinition(String id, String organizationId) {
        return definitionRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("FORM_NOT_FOUND",
                        "Formulário não encontrado."));
    }

    private List<FormVersion> versionsOf(FormDefinition definition) {
        return versionRepository.findByFormDefinitionIdAndOrganizationIdAndDeletedAtIsNullOrderByVersionNumberDesc(
                definition.getId(), definition.getOrganizationId());
    }

    private Optional<FormVersion> findDraft(List<FormVersion> versions) {
        return versions.stream().filter(version -> DRAFT.equals(version.getStatus())).findFirst();
    }

    private FormDtos.FormSummary toSummary(FormDefinition definition,
                                           List<FormVersion> versions,
                                           FormVersion current) {
        FormVersion draft = findDraft(versions).orElse(null);
        FormVersion published = versions.stream()
                .filter(version -> PUBLISHED.equals(version.getStatus()))
                .findFirst()
                .orElse(null);
        FormVersion currentRef = draft != null ? draft : versions.stream().findFirst().orElse(null);
        int fieldCount = currentRef == null ? 0 : readFields(currentRef.getFieldsJson()).size();

        String ticketTypeId = currentRef != null && currentRef.getTicketTypeId() != null
                ? currentRef.getTicketTypeId()
                : null;
        String ticketTypeName = currentRef != null && currentRef.getTicketTypeName() != null
                ? currentRef.getTicketTypeName()
                : null;

        return new FormDtos.FormSummary(
                definition.getId(),
                definition.getName(),
                definition.getCode(),
                definition.getDescription(),
                definition.getStatus(),
                definition.getVersion() == null ? 0 : definition.getVersion(),
                fieldCount,
                draft != null,
                draft == null ? null : draft.getVersionNumber(),
                published == null ? null : published.getVersionNumber(),
                definition.getUpdatedAt(),
                ticketTypeId,
                ticketTypeName
        );
    }

    private FormDtos.VersionSummary toVersionSummary(FormVersion version) {
        return new FormDtos.VersionSummary(
                version.getId(),
                version.getVersionNumber(),
                version.getStatus(),
                version.getPublishedAt(),
                version.getCreatedAt(),
                DRAFT.equals(version.getStatus()));
    }

    private FormDtos.VersionView toVersionView(FormVersion version) {
        return new FormDtos.VersionView(
                version.getId(),
                version.getVersionNumber(),
                version.getStatus(),
                version.getPublishedAt(),
                version.getCreatedAt(),
                DRAFT.equals(version.getStatus()),
                readFields(version.getFieldsJson()),
                readRules(version.getRulesJson()));
    }

    private List<FormDtos.FieldView> mapFields(List<FormDtos.FieldRequest> requests) {
        List<FormDtos.FieldView> views = new java.util.ArrayList<>();
        for (int index = 0; index < requests.size(); index++) {
            views.add(toFieldView(requests.get(index), index));
        }
        return views;
    }

    private FormDtos.FieldView toFieldView(FormDtos.FieldRequest field, int index) {
        List<FormDtos.FieldOptionView> options = field.options() == null
                ? List.of()
                : field.options().stream()
                        .filter(Objects::nonNull)
                        .map(option -> new FormDtos.FieldOptionView(
                                trimToNull(option.value()), trimToNull(option.label())))
                        .filter(option -> option.value() != null)
                        .toList();

        return new FormDtos.FieldView(
                field.id() == null || field.id().isBlank() ? Ids.next("fld") : field.id().trim(),
                field.key().trim().toLowerCase(Locale.ROOT),
                field.label().trim(),
                trimToNull(field.description()),
                field.type().trim().toUpperCase(Locale.ROOT),
                field.required() != null && field.required(),
                trimToNull(field.defaultValue()),
                trimToNull(field.placeholder()),
                index,
                options,
                trimToNull(field.validation()),
                trimToNull(field.mask()),
                field.visible() == null || field.visible(),
                field.editable() == null || field.editable(),
                field.listVisible() != null && field.listVisible(),
                field.filterable() != null && field.filterable());
    }

    private List<FormDtos.RuleView> mapRules(List<FormDtos.RuleRequest> requests) {
        List<FormDtos.RuleView> views = new java.util.ArrayList<>();
        for (int index = 0; index < requests.size(); index++) {
            FormDtos.RuleRequest rule = requests.get(index);
            views.add(new FormDtos.RuleView(
                    rule.id() == null || rule.id().isBlank() ? Ids.next("frl") : rule.id().trim(),
                    rule.sourceFieldKey().trim().toLowerCase(Locale.ROOT),
                    rule.operator().trim().toUpperCase(Locale.ROOT),
                    trimToNull(rule.value()),
                    rule.action().trim().toUpperCase(Locale.ROOT),
                    rule.targetFieldKey().trim().toLowerCase(Locale.ROOT),
                    index));
        }
        return views;
    }

    private List<FormDtos.FieldView> readFields(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            FormDtos.FieldView[] values = objectMapper.readValue(json, FormDtos.FieldView[].class);
            return Arrays.stream(values).filter(Objects::nonNull).toList();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private List<FormDtos.RuleView> readRules(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            FormDtos.RuleView[] values = objectMapper.readValue(json, FormDtos.RuleView[].class);
            return Arrays.stream(values).filter(Objects::nonNull).toList();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            throw new BusinessException("FORM_SERIALIZATION_ERROR",
                    "Não foi possível serializar o formulário.");
        }
    }

    private boolean isSelect(String type) {
        return "SELECT".equalsIgnoreCase(type) || "MULTISELECT".equalsIgnoreCase(type);
    }

    private String normalizeCode(String code) {
        return code == null ? "" : code.trim().toLowerCase(Locale.ROOT);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
