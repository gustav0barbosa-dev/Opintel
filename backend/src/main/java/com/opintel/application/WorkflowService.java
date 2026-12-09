package com.opintel.application;

import com.opintel.api.dto.WorkflowDtos;
import com.opintel.domain.WorkflowDefinition;
import com.opintel.domain.WorkflowStage;
import com.opintel.domain.WorkflowTransition;
import com.opintel.domain.WorkflowVersion;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.WorkflowDefinitionRepository;
import com.opintel.infrastructure.persistence.WorkflowStageRepository;
import com.opintel.infrastructure.persistence.WorkflowTransitionRepository;
import com.opintel.infrastructure.persistence.WorkflowVersionRepository;
import com.opintel.infrastructure.persistence.OperationalSystemRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/**
 * Workflows versionados.
 *
 * <p>O rascunho é editável; a publicação gera uma versão imutável com snapshot
 * congelado. Depois de publicada, nenhuma operação altera etapas ou transições
 * dessa versão — para evoluir o fluxo é necessário criar um novo rascunho.</p>
 */
@Service
public class WorkflowService {

    private static final String DRAFT = "Rascunho";
    private static final String PUBLISHED = "Publicado";

    private final WorkflowDefinitionRepository definitionRepository;
    private final WorkflowVersionRepository versionRepository;
    private final WorkflowStageRepository stageRepository;
    private final WorkflowTransitionRepository transitionRepository;
    private final OperationalSystemRepository operationalSystemRepository;
    private final CurrentUserService currentUserService;
    private final ObjectMapper objectMapper;

    public WorkflowService(WorkflowDefinitionRepository definitionRepository,
                           WorkflowVersionRepository versionRepository,
                           WorkflowStageRepository stageRepository,
                           WorkflowTransitionRepository transitionRepository,
                           OperationalSystemRepository operationalSystemRepository,
                           CurrentUserService currentUserService,
                           ObjectMapper objectMapper) {
        this.definitionRepository = definitionRepository;
        this.versionRepository = versionRepository;
        this.stageRepository = stageRepository;
        this.transitionRepository = transitionRepository;
        this.operationalSystemRepository = operationalSystemRepository;
        this.currentUserService = currentUserService;
        this.objectMapper = objectMapper;
    }

    // ------------------------------------------------------------------
    // Consultas
    // ------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<WorkflowDtos.WorkflowSummary> list() {
        String organizationId = currentUserService.require().organizationId();
        return definitionRepository.findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(organizationId)
                .stream()
                .map(definition -> toSummary(definition, versionsOf(definition)))
                .toList();
    }

    @Transactional(readOnly = true)
    public WorkflowDtos.WorkflowDetail get(String id) {
        String organizationId = currentUserService.require().organizationId();
        WorkflowDefinition definition = loadDefinition(id, organizationId);
        List<WorkflowVersion> versions = versionsOf(definition);

        WorkflowVersion current = findDraft(versions)
                .or(() -> versions.stream().findFirst())
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_VERSION_NOT_FOUND",
                        "O workflow não possui versões."));

        return new WorkflowDtos.WorkflowDetail(
                toSummary(definition, versions),
                toVersionView(current),
                versions.stream().map(this::toVersionSummary).toList());
    }

    @Transactional(readOnly = true)
    public List<WorkflowDtos.VersionSummary> listVersions(String id) {
        String organizationId = currentUserService.require().organizationId();
        WorkflowDefinition definition = loadDefinition(id, organizationId);
        return versionsOf(definition).stream().map(this::toVersionSummary).toList();
    }

    @Transactional(readOnly = true)
    public WorkflowDtos.VersionView getVersion(String id, String versionId) {
        String organizationId = currentUserService.require().organizationId();
        loadDefinition(id, organizationId);
        WorkflowVersion version = versionRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(
                        versionId, organizationId)
                .filter(candidate -> candidate.getWorkflowDefinitionId().equals(id))
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_VERSION_NOT_FOUND",
                        "Versão do workflow não encontrada."));
        return toVersionView(version);
    }

    // ------------------------------------------------------------------
    // Comandos
    // ------------------------------------------------------------------

    @Transactional
    public WorkflowDtos.WorkflowDetail create(WorkflowDtos.CreateWorkflowRequest request) {
        String organizationId = currentUserService.require().organizationId();
        ensureNameAvailable(organizationId, request.name(), null);

        WorkflowDefinition definition = new WorkflowDefinition();
        definition.setId(com.opintel.domain.Ids.next("wf"));
        definition.setOrganizationId(organizationId);
        definition.setName(request.name().trim());
        definition.setOperationalSystemId(validateOperationalSystem(
                organizationId, request.operationalSystemId()));
        definition.setCategory(trimToNull(request.category()));
        definition.setDescription(trimToNull(request.description()));
        definition.setOwner(trimToNull(request.owner()));
        definition.setSla(request.sla());
        definition.setStatus(DRAFT);
        definition.setVersion(0);
        definition.setDirty(true);
        definitionRepository.save(definition);

        WorkflowVersion draft = new WorkflowVersion();
        draft.setId(com.opintel.domain.Ids.next("wfv"));
        draft.setOrganizationId(organizationId);
        draft.setWorkflowDefinitionId(definition.getId());
        draft.setVersionNumber(1);
        draft.setStatus(DRAFT);
        versionRepository.save(draft);

        return get(definition.getId());
    }

    @Transactional
    public WorkflowDtos.WorkflowSummary update(String id, WorkflowDtos.UpdateWorkflowRequest request) {
        String organizationId = currentUserService.require().organizationId();
        WorkflowDefinition definition = loadDefinition(id, organizationId);
        ensureNameAvailable(organizationId, request.name(), id);

        definition.setName(request.name().trim());
        definition.setOperationalSystemId(validateOperationalSystem(
                organizationId, request.operationalSystemId()));
        definition.setCategory(trimToNull(request.category()));
        definition.setDescription(trimToNull(request.description()));
        definition.setOwner(trimToNull(request.owner()));
        definition.setSla(request.sla());
        definitionRepository.save(definition);

        return toSummary(definition, versionsOf(definition));
    }

    @Transactional
    public WorkflowDtos.WorkflowDetail saveDraft(String id, WorkflowDtos.SaveDraftRequest request) {
        String organizationId = currentUserService.require().organizationId();
        WorkflowDefinition definition = loadDefinition(id, organizationId);
        List<WorkflowVersion> versions = versionsOf(definition);
        WorkflowVersion draft = findDraft(versions)
                .orElseThrow(() -> new ConflictException("NO_DRAFT",
                        "Não há rascunho editável. Crie um novo rascunho a partir da versão publicada."));

        ensureNameAvailable(organizationId, request.name(), id);
        validateStructure(request.stages(), request.transitions());

        transitionRepository.deleteByVersion(draft.getId(), organizationId);
        transitionRepository.flush();
        stageRepository.deleteByVersion(draft.getId(), organizationId);
        stageRepository.flush();

        Map<String, String> stageIds = new LinkedHashMap<>();
        List<WorkflowStage> stages = new ArrayList<>();
        for (int index = 0; index < request.stages().size(); index++) {
            WorkflowDtos.StageRequest stageRequest = request.stages().get(index);

            // Os IDs persistidos são sempre novos. O ID enviado pelo cliente é
            // apenas uma chave local para ligar transições do próprio payload;
            // reutilizá-lo poderia sobrescrever uma etapa de versão publicada
            // (merge por chave primária), quebrando a imutabilidade.
            String stageId = com.opintel.domain.Ids.next("stg");
            if (stageRequest.id() != null && !stageRequest.id().isBlank()) {
                stageIds.put(stageRequest.id().trim(), stageId);
            }

            WorkflowStage stage = new WorkflowStage();
            stage.setId(stageId);
            stage.setOrganizationId(organizationId);
            stage.setWorkflowVersionId(draft.getId());
            stage.setName(stageRequest.name().trim());
            stage.setDescription(trimToNull(stageRequest.description()));
            stage.setTeam(trimToNull(stageRequest.team()));
            stage.setSla(stageRequest.sla());
            stage.setApproval(stageRequest.approval());
            stage.setEvidence(stageRequest.evidence());
            stage.setChecklistJson(writeJson(stageRequest.checklist()));
            stage.setType(stageRequest.type().trim());
            stage.setOrderIndex(index);
            stages.add(stage);
        }
        stageRepository.saveAll(stages);
        stageRepository.flush();

        List<WorkflowTransition> transitions = new ArrayList<>();
        for (WorkflowDtos.TransitionRequest transitionRequest : request.transitions()) {
            WorkflowTransition transition = new WorkflowTransition();
            transition.setId(com.opintel.domain.Ids.next("trn"));
            transition.setOrganizationId(organizationId);
            transition.setWorkflowVersionId(draft.getId());
            transition.setSourceStageId(stageIds.get(transitionRequest.sourceStageId()));
            transition.setTargetStageId(stageIds.get(transitionRequest.targetStageId()));
            transition.setConditionType(transitionRequest.conditionType() == null
                    ? "FIELD_EQUALS" : transitionRequest.conditionType());
            transition.setConditionField(trimToNull(transitionRequest.conditionField()));
            transition.setConditionOperator(trimToNull(transitionRequest.conditionOperator()));
            transition.setConditionValue(trimToNull(transitionRequest.conditionValue()));
            transition.setRequiredEvidence(transitionRequest.requiredEvidence());
            transition.setRequiredApprovalsJson(writeJson(transitionRequest.requiredApprovals()));
            transition.setRequiredDependenciesJson(writeJson(transitionRequest.requiredDependencies()));
            transition.setMandatoryChecklistJson(writeJson(transitionRequest.mandatoryChecklist()));
            transitions.add(transition);
        }
        transitionRepository.saveAll(transitions);

        definition.setName(request.name().trim());
        definition.setCategory(trimToNull(request.category()));
        definition.setDescription(trimToNull(request.description()));
        definition.setOwner(trimToNull(request.owner()));
        definition.setSla(request.sla());
        definition.setDirty(true);
        if (definition.getVersion() == null || definition.getVersion() == 0) {
            definition.setStatus(DRAFT);
        }
        definitionRepository.save(definition);

        return get(id);
    }

    @Transactional
    public WorkflowDtos.VersionView publish(String id) {
        String organizationId = currentUserService.require().organizationId();
        WorkflowDefinition definition = loadDefinition(id, organizationId);
        List<WorkflowVersion> versions = versionsOf(definition);
        WorkflowVersion draft = findDraft(versions)
                .orElseThrow(() -> new ConflictException("NO_DRAFT",
                        "Não há rascunho para publicar."));

        List<WorkflowStage> stages = activeStages(draft);
        List<WorkflowTransition> transitions = activeTransitions(draft);
        validateForPublish(stages, transitions);

        draft.setStatus(PUBLISHED);
        draft.setPublishedAt(Instant.now());
        draft.setSnapshotJson(writeSnapshot(definition, stages, transitions));
        versionRepository.save(draft);

        definition.setVersion(draft.getVersionNumber());
        definition.setStatus(PUBLISHED);
        definition.setDirty(false);
        definitionRepository.save(definition);

        return toVersionView(draft);
    }

    @Transactional
    public WorkflowDtos.WorkflowDetail createDraft(String id) {
        String organizationId = currentUserService.require().organizationId();
        WorkflowDefinition definition = loadDefinition(id, organizationId);
        List<WorkflowVersion> versions = versionsOf(definition);

        if (findDraft(versions).isPresent()) {
            throw new ConflictException("DRAFT_ALREADY_EXISTS", "Já existe um rascunho em edição.");
        }
        WorkflowVersion latest = versions.stream().findFirst()
                .orElseThrow(() -> new ConflictException("NO_PUBLISHED_VERSION",
                        "Publique uma versão antes de criar um novo rascunho."));
        if (!PUBLISHED.equals(latest.getStatus())) {
            throw new ConflictException("NO_PUBLISHED_VERSION",
                    "Publique uma versão antes de criar um novo rascunho.");
        }

        WorkflowVersion draft = new WorkflowVersion();
        draft.setId(com.opintel.domain.Ids.next("wfv"));
        draft.setOrganizationId(organizationId);
        draft.setWorkflowDefinitionId(definition.getId());
        draft.setVersionNumber(latest.getVersionNumber() + 1);
        draft.setStatus(DRAFT);
        versionRepository.save(draft);

        Map<String, String> stageIds = new LinkedHashMap<>();
        List<WorkflowStage> copies = new ArrayList<>();
        for (WorkflowStage source : activeStages(latest)) {
            WorkflowStage copy = new WorkflowStage();
            String newId = com.opintel.domain.Ids.next("stg");
            stageIds.put(source.getId(), newId);
            copy.setId(newId);
            copy.setOrganizationId(organizationId);
            copy.setWorkflowVersionId(draft.getId());
            copy.setName(source.getName());
            copy.setDescription(source.getDescription());
            copy.setTeam(source.getTeam());
            copy.setSla(source.getSla());
            copy.setApproval(source.isApproval());
            copy.setEvidence(source.isEvidence());
            copy.setChecklistJson(source.getChecklistJson());
            copy.setType(source.getType());
            copy.setOrderIndex(source.getOrderIndex());
            copies.add(copy);
        }
        stageRepository.saveAll(copies);
        stageRepository.flush();

        List<WorkflowTransition> copiesTransitions = new ArrayList<>();
        for (WorkflowTransition source : activeTransitions(latest)) {
            WorkflowTransition copy = new WorkflowTransition();
            copy.setId(com.opintel.domain.Ids.next("trn"));
            copy.setOrganizationId(organizationId);
            copy.setWorkflowVersionId(draft.getId());
            copy.setSourceStageId(stageIds.get(source.getSourceStageId()));
            copy.setTargetStageId(stageIds.get(source.getTargetStageId()));
            copy.setConditionType(source.getConditionType());
            copy.setConditionField(source.getConditionField());
            copy.setConditionOperator(source.getConditionOperator());
            copy.setConditionValue(source.getConditionValue());
            copy.setRequiredEvidence(source.isRequiredEvidence());
            copy.setRequiredApprovalsJson(source.getRequiredApprovalsJson());
            copy.setRequiredDependenciesJson(source.getRequiredDependenciesJson());
            copy.setMandatoryChecklistJson(source.getMandatoryChecklistJson());
            copiesTransitions.add(copy);
        }
        transitionRepository.saveAll(copiesTransitions);

        definition.setDirty(true);
        definitionRepository.save(definition);

        return get(id);
    }

    @Transactional
    public void delete(String id) {
        String organizationId = currentUserService.require().organizationId();
        WorkflowDefinition definition = loadDefinition(id, organizationId);
        List<WorkflowVersion> versions = versionsOf(definition);
        boolean hasPublished = versions.stream().anyMatch(version -> PUBLISHED.equals(version.getStatus()));
        if (hasPublished) {
            throw new ConflictException("WORKFLOW_PUBLISHED",
                    "Não é possível excluir um workflow com versão publicada.");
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

    private void validateStructure(List<WorkflowDtos.StageRequest> stages,
                                   List<WorkflowDtos.TransitionRequest> transitions) {
        if (stages == null || stages.isEmpty()) {
            throw new BusinessException("WORKFLOW_WITHOUT_STAGES", "O workflow precisa de ao menos uma etapa.");
        }

        Set<String> providedIds = new LinkedHashSet<>();
        Set<String> names = new LinkedHashSet<>();
        for (WorkflowDtos.StageRequest stage : stages) {
            if (stage.id() != null && !stage.id().isBlank()) {
                if (!providedIds.add(stage.id())) {
                    throw new BusinessException("DUPLICATE_STAGE_ID",
                            "Há etapas com o mesmo identificador.");
                }
            }
            if (!names.add(stage.name().trim().toLowerCase())) {
                throw new BusinessException("DUPLICATE_STAGE_NAME",
                        "Há etapas com o mesmo nome.");
            }
        }

        Set<String> transitionIds = new LinkedHashSet<>();
        for (WorkflowDtos.TransitionRequest transition : transitions) {
            if (transition.id() != null && !transition.id().isBlank()
                    && !transitionIds.add(transition.id())) {
                throw new BusinessException("DUPLICATE_TRANSITION_ID",
                        "Há transições com o mesmo identificador.");
            }
            if (!providedIds.contains(transition.sourceStageId())
                    || !providedIds.contains(transition.targetStageId())) {
                throw new BusinessException("UNKNOWN_TRANSITION_STAGE",
                        "Uma transição referencia uma etapa inexistente.");
            }
            if (transition.sourceStageId().equals(transition.targetStageId())) {
                throw new BusinessException("SELF_TRANSITION",
                        "Uma transição não pode ligar uma etapa a ela mesma.");
            }
        }
    }

    private void validateForPublish(List<WorkflowStage> stages, List<WorkflowTransition> transitions) {
        if (stages.isEmpty()) {
            throw new BusinessException("WORKFLOW_WITHOUT_STAGES",
                    "O workflow precisa de ao menos uma etapa para ser publicado.");
        }
        Set<String> stageIds = new LinkedHashSet<>();
        for (WorkflowStage stage : stages) {
            stageIds.add(stage.getId());
        }
        for (WorkflowTransition transition : transitions) {
            if (!stageIds.contains(transition.getSourceStageId())
                    || !stageIds.contains(transition.getTargetStageId())) {
                throw new BusinessException("UNKNOWN_TRANSITION_STAGE",
                        "Uma transição referencia uma etapa inexistente.");
            }
        }
    }

    private void ensureNameAvailable(String organizationId, String name, String currentId) {
        boolean exists = currentId == null
                ? definitionRepository.existsByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(
                        organizationId, name.trim())
                : definitionRepository.existsByOrganizationIdAndNameIgnoreCaseAndIdNotAndDeletedAtIsNull(
                        organizationId, name.trim(), currentId);
        if (exists) {
            throw new ConflictException("WORKFLOW_NAME_EXISTS", "Já existe um workflow com este nome.");
        }
    }

    private WorkflowDefinition loadDefinition(String id, String organizationId) {
        return definitionRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_NOT_FOUND",
                        "Workflow não encontrado."));
    }

    private String validateOperationalSystem(String organizationId, String operationalSystemId) {
        if (operationalSystemId == null || operationalSystemId.isBlank()) {
            return null;
        }
        String id = operationalSystemId.trim();
        operationalSystemRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("SYSTEM_NOT_FOUND",
                        "Sistema Helpdesk não encontrado."));
        return id;
    }

    private List<WorkflowVersion> versionsOf(WorkflowDefinition definition) {
        return versionRepository.findByWorkflowDefinitionIdAndOrganizationIdAndDeletedAtIsNullOrderByVersionNumberDesc(
                definition.getId(), definition.getOrganizationId());
    }

    private Optional<WorkflowVersion> findDraft(List<WorkflowVersion> versions) {
        return versions.stream().filter(version -> DRAFT.equals(version.getStatus())).findFirst();
    }

    private List<WorkflowStage> activeStages(WorkflowVersion version) {
        return stageRepository.findByWorkflowVersionIdAndOrganizationIdAndDeletedAtIsNullOrderByOrderIndexAsc(
                version.getId(), version.getOrganizationId());
    }

    private List<WorkflowTransition> activeTransitions(WorkflowVersion version) {
        return transitionRepository.findByWorkflowVersionIdAndOrganizationIdAndDeletedAtIsNull(
                version.getId(), version.getOrganizationId());
    }

    private WorkflowDtos.WorkflowSummary toSummary(WorkflowDefinition definition,
                                                    List<WorkflowVersion> versions) {
        WorkflowVersion draft = findDraft(versions).orElse(null);
        WorkflowVersion published = versions.stream()
                .filter(version -> PUBLISHED.equals(version.getStatus()))
                .findFirst()
                .orElse(null);
        return new WorkflowDtos.WorkflowSummary(
                definition.getId(),
                definition.getName(),
                definition.getOperationalSystemId(),
                definition.getCategory(),
                definition.getDescription(),
                definition.getOwner(),
                definition.getSla(),
                definition.getStatus(),
                definition.getVersion(),
                definition.isDirty(),
                draft != null,
                draft == null ? null : draft.getVersionNumber(),
                published == null ? null : published.getVersionNumber(),
                definition.getUpdatedAt());
    }

    private WorkflowDtos.VersionSummary toVersionSummary(WorkflowVersion version) {
        return new WorkflowDtos.VersionSummary(
                version.getId(),
                version.getVersionNumber(),
                version.getStatus(),
                version.getPublishedAt(),
                version.getCreatedAt(),
                DRAFT.equals(version.getStatus()));
    }

    private WorkflowDtos.VersionView toVersionView(WorkflowVersion version) {
        List<WorkflowDtos.StageView> stages = activeStages(version).stream()
                .map(this::toStageView)
                .toList();
        List<WorkflowDtos.TransitionView> transitions = activeTransitions(version).stream()
                .map(this::toTransitionView)
                .toList();
        return new WorkflowDtos.VersionView(
                version.getId(),
                version.getVersionNumber(),
                version.getStatus(),
                version.getPublishedAt(),
                version.getCreatedAt(),
                DRAFT.equals(version.getStatus()),
                stages,
                transitions);
    }

    private WorkflowDtos.StageView toStageView(WorkflowStage stage) {
        return new WorkflowDtos.StageView(
                stage.getId(),
                stage.getName(),
                stage.getDescription(),
                stage.getTeam(),
                stage.getSla(),
                stage.isApproval(),
                stage.isEvidence(),
                readJson(stage.getChecklistJson()),
                stage.getType(),
                stage.getOrderIndex());
    }

    private WorkflowDtos.TransitionView toTransitionView(WorkflowTransition transition) {
        return new WorkflowDtos.TransitionView(
                transition.getId(),
                transition.getSourceStageId(),
                transition.getTargetStageId(),
                transition.getConditionType(),
                transition.getConditionField(),
                transition.getConditionOperator(),
                transition.getConditionValue(),
                transition.isRequiredEvidence(),
                readJson(transition.getRequiredApprovalsJson()),
                readJson(transition.getRequiredDependenciesJson()),
                readJson(transition.getMandatoryChecklistJson()));
    }

    private String writeSnapshot(WorkflowDefinition definition,
                                 List<WorkflowStage> stages,
                                 List<WorkflowTransition> transitions) {
        Map<String, Object> snapshot = new LinkedHashMap<>();
        snapshot.put("workflowDefinitionId", definition.getId());
        snapshot.put("name", definition.getName());
        snapshot.put("category", definition.getCategory());
        snapshot.put("description", definition.getDescription());
        snapshot.put("owner", definition.getOwner());
        snapshot.put("sla", definition.getSla());
        snapshot.put("stages", stages.stream().map(this::toStageView).toList());
        snapshot.put("transitions", transitions.stream().map(this::toTransitionView).toList());
        snapshot.put("publishedAt", Instant.now().toString());
        try {
            return objectMapper.writeValueAsString(snapshot);
        } catch (Exception ex) {
            throw new BusinessException("SNAPSHOT_ERROR", "Não foi possível gerar o snapshot da versão.");
        }
    }

    private String writeJson(List<String> values) {
        if (values == null || values.isEmpty()) {
            return null;
        }
        List<String> clean = values.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .toList();
        if (clean.isEmpty()) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(clean);
        } catch (Exception ex) {
            throw new BusinessException("CHECKLIST_ERROR", "Não foi possível serializar o checklist.");
        }
    }

    private List<String> readJson(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            String[] values = objectMapper.readValue(json, String[].class);
            return Arrays.stream(values).filter(Objects::nonNull).toList();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
