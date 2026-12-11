package com.opintel.application;

import tools.jackson.databind.ObjectMapper;
import com.opintel.api.dto.WorkflowInstanceDtos;
import com.opintel.domain.*;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.*;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class WorkflowInstanceService {
    private final WorkflowInstanceRepository instanceRepository;
    private final WorkflowVersionRepository versionRepository;
    private final WorkflowDefinitionRepository definitionRepository;
    private final WorkflowStageRepository stageRepository;
    private final WorkflowTransitionRepository transitionRepository;
    private final TaskRepository taskRepository;
    private final CurrentUserService currentUserService;
    private final ObjectMapper objectMapper;

    public WorkflowInstanceService(WorkflowInstanceRepository instanceRepository,
                                   WorkflowVersionRepository versionRepository,
                                   WorkflowDefinitionRepository definitionRepository,
                                   WorkflowStageRepository stageRepository,
                                   WorkflowTransitionRepository transitionRepository,
                                   TaskRepository taskRepository,
                                   CurrentUserService currentUserService,
                                   ObjectMapper objectMapper) {
        this.instanceRepository = instanceRepository;
        this.versionRepository = versionRepository;
        this.definitionRepository = definitionRepository;
        this.stageRepository = stageRepository;
        this.transitionRepository = transitionRepository;
        this.taskRepository = taskRepository;
        this.currentUserService = currentUserService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<WorkflowInstanceDtos.WorkflowInstanceView> listByWorkflow(String workflowDefinitionId) {
        String organizationId = organizationId();
        requireDefinition(workflowDefinitionId, organizationId);
        return instanceRepository
                .findByWorkflowDefinitionIdAndOrganizationIdAndDeletedAtIsNullOrderByStartedAtDesc(
                        workflowDefinitionId, organizationId)
                .stream().map(this::toView).toList();
    }

    @Transactional(readOnly = true)
    public List<WorkflowInstanceDtos.WorkflowInstanceView> listByOrganization() {
        String organizationId = organizationId();
        return instanceRepository.findByOrganizationIdAndDeletedAtIsNullOrderByStartedAtDesc(organizationId)
                .stream().map(this::toView).toList();
    }

    @Transactional(readOnly = true)
    public WorkflowInstanceDtos.WorkflowInstanceView get(String id) {
        return toView(loadInstance(id, organizationId()));
    }

    @Transactional(readOnly = true)
    public WorkflowInstanceDtos.WorkflowInstanceView get(String workflowDefinitionId, String instanceId) {
        String organizationId = organizationId();
        requireDefinition(workflowDefinitionId, organizationId);
        WorkflowInstance instance = loadInstance(instanceId, organizationId);
        ensureInstanceBelongsToWorkflow(instance, workflowDefinitionId);
        return toView(instance);
    }

    @Transactional
    public WorkflowInstanceDtos.WorkflowInstanceView createInstance(
            String workflowDefinitionId, String originType, String originId) {
        String organizationId = organizationId();
        WorkflowDefinition definition = requireDefinition(workflowDefinitionId, organizationId);

        WorkflowVersion version = versionRepository
                .findFirstByWorkflowDefinitionIdAndOrganizationIdAndStatusAndDeletedAtIsNullOrderByVersionNumberDesc(
                        definition.getId(), organizationId, "Publicado")
                .orElseThrow(() -> new BusinessException("WORKFLOW_NOT_PUBLISHED",
                        "O workflow precisa ter uma versão publicada para ser executado."));

        List<WorkflowStage> stages = stagesOf(version.getId(), organizationId);
        if (stages.isEmpty()) {
            throw new BusinessException("WORKFLOW_WITHOUT_STAGES",
                    "A versão publicada do workflow não possui etapas.");
        }

        String normalizedOrigin = originType == null || originType.isBlank()
                ? WorkflowInstance.ORIGIN_MANUAL : originType.trim().toUpperCase();
        if (!List.of("CASE", "TASK", "REQUEST", "MANUAL").contains(normalizedOrigin)) {
            throw new BusinessException("INVALID_WORKFLOW_ORIGIN", "Tipo de origem da execução inválido.");
        }

        WorkflowStage firstStage = stages.get(0);
        Instant now = Instant.now();
        WorkflowInstance instance = new WorkflowInstance();
        instance.setId(Ids.next("wfinst"));
        instance.setOrganizationId(organizationId);
        instance.setWorkflowDefinitionId(definition.getId());
        instance.setWorkflowVersionId(version.getId());
        instance.setCurrentStageId(firstStage.getId());
        instance.setOriginType(normalizedOrigin);
        instance.setOriginId(originId == null || originId.isBlank() ? null : originId.trim());
        instance.setStartedAt(now);
        instance.setPausedMs(0L);
        instance.setStatus("Aberto");
        instance = instanceRepository.save(instance);

        boolean taskCreated = createStageTask(instance, firstStage, now);
        if (isTerminalStage(firstStage) && !taskCreated) {
            completeInstance(instance);
        }
        return toView(instance);
    }

    /** Compatibilidade com chamadas internas anteriores. */
    @Transactional
    public WorkflowInstanceDtos.WorkflowInstanceView create(
            String workflowDefinitionId, String originType, String originId) {
        return createInstance(workflowDefinitionId, originType, originId);
    }

    @Transactional
    public WorkflowInstanceDtos.WorkflowInstanceView advance(
            String instanceId, Map<String, Object> conditionValues) {
        String organizationId = organizationId();
        WorkflowInstance instance = loadInstance(instanceId, organizationId);
        return advanceLoaded(instance, conditionValues, organizationId);
    }

    @Transactional
    public WorkflowInstanceDtos.WorkflowInstanceView advance(
            String workflowDefinitionId, String instanceId, Map<String, Object> conditionValues) {
        String organizationId = organizationId();
        requireDefinition(workflowDefinitionId, organizationId);
        WorkflowInstance instance = loadInstance(instanceId, organizationId);
        ensureInstanceBelongsToWorkflow(instance, workflowDefinitionId);
        return advanceLoaded(instance, conditionValues, organizationId);
    }

    private WorkflowInstanceDtos.WorkflowInstanceView advanceLoaded(
            WorkflowInstance instance, Map<String, Object> conditionValues, String organizationId) {
        if ("Concluído".equals(instance.getStatus()) || "Cancelado".equals(instance.getStatus())) {
            throw new BusinessException("WORKFLOW_NOT_ACTIVE", "Uma instância encerrada não pode avançar.");
        }

        WorkflowStage currentStage = loadStage(
                instance.getWorkflowVersionId(), instance.getCurrentStageId(), organizationId);
        if (currentStage.isApproval() || currentStage.isEvidence()) {
            ensureStageTasksCompleted(instance, currentStage, organizationId);
        }
        if (isTerminalStage(currentStage)) {
            ensureStageTasksCompleted(instance, currentStage, organizationId);
            completeInstance(instance);
            return toView(instance);
        }

        List<WorkflowTransition> transitions =
                transitionRepository.findByWorkflowVersionIdAndSourceStageIdAndOrganizationIdAndDeletedAtIsNull(
                        instance.getWorkflowVersionId(), instance.getCurrentStageId(), organizationId);
        WorkflowTransition selected = transitions.stream()
                .filter(t -> evaluateCondition(t, conditionValues == null ? Map.of() : conditionValues))
                .findFirst()
                .orElseThrow(() -> new BusinessException("CONDITION_NOT_MET",
                        "Nenhuma transição está habilitada com os valores informados."));

        WorkflowStage nextStage = loadStage(
                instance.getWorkflowVersionId(), selected.getTargetStageId(), organizationId);
        instance.setCurrentStageId(nextStage.getId());
        instance.setStatus("Em andamento");
        instanceRepository.save(instance);

        boolean taskCreated = createStageTask(instance, nextStage, Instant.now());
        if (isTerminalStage(nextStage) && !taskCreated) {
            completeInstance(instance);
        }
        return toView(instance);
    }

    @Transactional
    public WorkflowInstanceDtos.TaskView completeTask(
            String instanceId, String taskId, Map<String, Object> evidence) {
        String organizationId = organizationId();
        WorkflowInstance instance = loadInstance(instanceId, organizationId);
        return completeTaskLoaded(instance, taskId, evidence, organizationId);
    }

    @Transactional
    public WorkflowInstanceDtos.TaskView completeTask(
            String workflowDefinitionId, String instanceId, String taskId, Map<String, Object> evidence) {
        String organizationId = organizationId();
        requireDefinition(workflowDefinitionId, organizationId);
        WorkflowInstance instance = loadInstance(instanceId, organizationId);
        ensureInstanceBelongsToWorkflow(instance, workflowDefinitionId);
        return completeTaskLoaded(instance, taskId, evidence, organizationId);
    }

    private WorkflowInstanceDtos.TaskView completeTaskLoaded(
            WorkflowInstance instance, String taskId, Map<String, Object> evidence, String organizationId) {
        Task task = taskRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(taskId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND", "Tarefa não encontrada."));
        if (!instance.getId().equals(task.getWorkflowInstanceId())
                || !instance.getCurrentStageId().equals(task.getWorkflowStageId())) {
            throw new BusinessException("TASK_NOT_IN_INSTANCE",
                    "A tarefa não pertence à etapa atual desta instância de workflow.");
        }
        if ("Completed".equals(task.getStatus())) {
            throw new BusinessException("TASK_ALREADY_COMPLETED", "A tarefa já foi concluída.");
        }

        try {
            task.setEvidenceJson(objectMapper.writeValueAsString(evidence == null ? Map.of() : evidence));
        } catch (Exception exception) {
            throw new BusinessException("INVALID_TASK_EVIDENCE",
                    "Não foi possível registrar as evidências da tarefa.", exception);
        }
        task.setStatus("Completed");
        task.setCompletedAt(Instant.now());
        Task saved = taskRepository.save(task);

        WorkflowStage currentStage = loadStage(
                instance.getWorkflowVersionId(), instance.getCurrentStageId(), organizationId);
        if (isTerminalStage(currentStage)) {
            ensureStageTasksCompleted(instance, currentStage, organizationId);
            completeInstance(instance);
        }
        return toTaskView(saved);
    }

    private void ensureStageTasksCompleted(
            WorkflowInstance instance, WorkflowStage stage, String organizationId) {
        boolean pending = taskRepository
                .findByWorkflowInstanceIdAndWorkflowStageIdAndOrganizationIdAndDeletedAtIsNull(
                        instance.getId(), stage.getId(), organizationId)
                .stream().anyMatch(task -> !"Completed".equals(task.getStatus()));
        if (pending) {
            throw new BusinessException("WORKFLOW_TASKS_PENDING",
                    "Conclua as tarefas obrigatórias da etapa antes de encerrar o workflow.");
        }
    }

    private boolean createStageTask(WorkflowInstance instance, WorkflowStage stage, Instant now) {
        if (!stage.isApproval() && !stage.isEvidence()) return false;
        Task task = new Task();
        task.setId(Ids.next("task"));
        task.setOrganizationId(instance.getOrganizationId());
        task.setWorkflowInstanceId(instance.getId());
        task.setCaseId(instance.getCaseId());
        task.setWorkflowVersionId(instance.getWorkflowVersionId());
        task.setWorkflowStageId(stage.getId());
        task.setStatus("Pending");
        task.setPriority(3);
        task.setDescription(stage.getDescription() == null || stage.getDescription().isBlank()
                ? stage.getName() : stage.getDescription());
        task.setChecklistJson(stage.getChecklistJson());
        task.setBlockersJson("[]");
        task.setStartedAt(now);
        taskRepository.save(task);
        return true;
    }

    private boolean isTerminalStage(WorkflowStage stage) {
        if (stage.getType() == null) return false;
        String type = stage.getType().trim();
        return "Encerramento".equalsIgnoreCase(type)
                || "Final".equalsIgnoreCase(type)
                || "Fim".equalsIgnoreCase(type);
    }

    private void completeInstance(WorkflowInstance instance) {
        instance.setStatus("Concluído");
        instance.setCompletedAt(Instant.now());
        instanceRepository.save(instance);
    }

    private boolean evaluateCondition(WorkflowTransition transition, Map<String, Object> values) {
        String field = transition.getConditionField();
        String operator = transition.getConditionOperator();
        String expected = transition.getConditionValue();
        if (field == null || operator == null || expected == null) return true;
        Object actual = values.get(field);
        if (actual == null) return false;

        String actualText = String.valueOf(actual);
        return switch (operator.toUpperCase()) {
            case "EQUALS", "FIELD_EQUALS" -> expected.equals(actualText);
            case "NOT_EQUALS", "NOTEQUALS", "FIELD_NOT_EQUALS" -> !expected.equals(actualText);
            case "CONTAINS" -> actualText.contains(expected);
            case "GREATER_THAN", "FIELD_GREATER_THAN" -> compareNumeric(actualText, expected) > 0;
            case "LESS_THAN", "FIELD_LESS_THAN" -> compareNumeric(actualText, expected) < 0;
            default -> false;
        };
    }

    private int compareNumeric(String actual, String expected) {
        try {
            return new BigDecimal(actual).compareTo(new BigDecimal(expected));
        } catch (NumberFormatException exception) {
            return actual.compareTo(expected);
        }
    }

    private WorkflowDefinition requireDefinition(String id, String organizationId) {
        return definitionRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_NOT_FOUND",
                        "Workflow não encontrado na organização atual."));
    }

    private List<WorkflowStage> stagesOf(String versionId, String organizationId) {
        return stageRepository.findByWorkflowVersionIdAndOrganizationIdAndDeletedAtIsNullOrderByOrderIndexAsc(
                versionId, organizationId);
    }

    private WorkflowStage loadStage(String versionId, String stageId, String organizationId) {
        return stagesOf(versionId, organizationId).stream()
                .filter(stage -> stage.getId().equals(stageId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_STAGE_NOT_FOUND",
                        "Etapa não encontrada na versão da instância."));
    }

    private void ensureInstanceBelongsToWorkflow(WorkflowInstance instance, String workflowDefinitionId) {
        if (!workflowDefinitionId.equals(instance.getWorkflowDefinitionId())) {
            throw new ResourceNotFoundException("WORKFLOW_INSTANCE_NOT_FOUND",
                    "Instância não encontrada para este workflow.");
        }
    }

    private String organizationId() {
        return currentUserService.require().organizationId();
    }

    private WorkflowInstance loadInstance(String id, String organizationId) {
        return instanceRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_INSTANCE_NOT_FOUND",
                        "Instância de workflow não encontrada."));
    }

    private WorkflowInstanceDtos.WorkflowInstanceView toView(WorkflowInstance instance) {
        return new WorkflowInstanceDtos.WorkflowInstanceView(instance.getId(),
                instance.getWorkflowDefinitionId(), instance.getWorkflowVersionId(),
                instance.getCurrentStageId(), instance.getOriginType(), instance.getOriginId(),
                instance.getStartedAt(), instance.getCompletedAt(), instance.getStatus(),
                instance.getPausedMs(), instance.getOrganizationId());
    }

    private WorkflowInstanceDtos.TaskView toTaskView(Task task) {
        return new WorkflowInstanceDtos.TaskView(task.getId(), task.getCaseId(),
                task.getWorkflowVersionId(), task.getWorkflowStageId(), task.getAssignedTo(),
                task.getStatus(), task.getPriority(), task.getStartedAt(), task.getCompletedAt(),
                task.getDescription(), task.getChecklistJson(), task.getEvidenceJson());
    }
}