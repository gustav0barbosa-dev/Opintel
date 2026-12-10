package com.opintel.application;

import com.opintel.api.dto.WorkflowInstanceDtos;
import com.opintel.domain.Ids;
import com.opintel.domain.WorkflowInstance;
import com.opintel.domain.WorkflowVersion;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.TaskRepository;
import com.opintel.infrastructure.persistence.WorkflowInstanceRepository;
import com.opintel.infrastructure.persistence.WorkflowVersionRepository;
import com.opintel.infrastructure.persistence.WorkflowStageRepository;
import com.opintel.infrastructure.persistence.WorkflowTransitionRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class WorkflowInstanceService {

    private final WorkflowInstanceRepository instanceRepository;
    private final WorkflowVersionRepository versionRepository;
    private final WorkflowStageRepository stageRepository;
    private final WorkflowTransitionRepository transitionRepository;
    private final TaskRepository taskRepository;
    private final CurrentUserService currentUserService;

    public WorkflowInstanceService(WorkflowInstanceRepository instanceRepository,
                                   WorkflowVersionRepository versionRepository,
                                   WorkflowStageRepository stageRepository,
                                   WorkflowTransitionRepository transitionRepository,
                                   TaskRepository taskRepository,
                                   CurrentUserService currentUserService) {
        this.instanceRepository = instanceRepository;
        this.versionRepository = versionRepository;
        this.stageRepository = stageRepository;
        this.transitionRepository = transitionRepository;
        this.taskRepository = taskRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<WorkflowInstanceDtos.WorkflowInstanceView> listByOrganization() {
        String organizationId = currentUserService.require().organizationId();
        return instanceRepository.findByOrganizationIdAndDeletedAtIsNullOrderByStartedAtDesc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    @Transactional(readOnly = true)
    public WorkflowInstanceDtos.WorkflowInstanceView get(String id) {
        String organizationId = currentUserService.require().organizationId();
        return toView(instanceRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_INSTANCE_NOT_FOUND",
                        "Instância de workflow não encontrada.")));
    }

    @Transactional
    public WorkflowInstanceDtos.WorkflowInstanceView create(String workflowDefinitionId, String originType, String originId) {
        String organizationId = currentUserService.require().organizationId();

        WorkflowDefinition definition = verifyDefinition(workflowDefinitionId, organizationId);
        List<WorkflowVersion> versions = versionRepository.findByWorkflowDefinitionIdAndOrganizationIdAndDeletedAtIsNullOrderByVersionNumberDesc(
                definition.getId(), organizationId);
        WorkflowVersion version = versions.stream()
                .filter(v -> "Publicado".equals(v.getStatus()))
                .findFirst()
                .orElseThrow(() -> new BusinessException("WORKFLOW_NOT_PUBLISHED",
                        "O workflow precisa ter uma versão publicada para ser executado."));

        // Find first stage
        List<WorkflowStage> stages = stageRepository.findByWorkflowVersionIdAndOrganizationIdAndDeletedAtIsNullOrderByOrderIndexAsc(
                version.getId(), organizationId);
        if (stages.isEmpty()) {
            throw new BusinessException("WORKFLOW_WITHOUT_STAGES",
                    "A versão publicada do workflow não possui etapas.");
        }
        WorkflowStage firstStage = stages.get(0);

        // Create instance
        WorkflowInstance instance = new WorkflowInstance();
        instance.setId(Ids.next("wfinst"));
        instance.setOrganizationId(organizationId);
        instance.setWorkflowDefinitionId(definition.getId());
        instance.setWorkflowVersionId(version.getId());
        instance.setCurrentStageId(firstStage.getId());
        instance.setOriginType(originType);
        instance.setOriginId(originId != null ? originId : "");
        instance.setStartedAt(java.time.Instant.now());
        instance.setPausedMs(0L);
        instance.setStatus("Aberto");
        instance = instanceRepository.save(instance);

        // Create initial task if stage requires it
        if (firstStage.getApproval() != null && firstStage.getApproval()) {
            Task task = new Task();
            task.setId(com.opintel.domain.Ids.next("task"));
            task.setOrganizationId(organizationId);
            task.setCaseId(null); // manual instance, no case
            task.setWorkflowVersionId(version.getId());
            task.setWorkflowStageId(firstStage.getId());
            task.setAssignedTo(null);
            task.setStatus("Pending");
            task.setPriority(3);
            task.setDescription(firstStage.getName() == null ? firstStage.getDescription() : firstStage.getName());
            task.setChecklistJson(firstStage.getChecklistJson());
            task.setBlockersJson("[]");
            task.setStartedAt(java.time.Instant.now());
            taskRepository.save(task);
        }

        return toView(instance);
    }

    @Transactional
    public WorkflowInstanceDtos.WorkflowInstanceView advance(String instanceId, Map<String, Object> conditionValues) {
        WorkflowInstance instance = instanceRepository.findByIdAndDeletedAtIsNull(instanceId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_INSTANCE_NOT_FOUND",
                        "Instância de workflow não encontrada."));

        if (!"Aberto".equals(instance.getStatus())) {
            throw new BusinessException("WORKFLOW_NOT_ACTIVE",
                    "Apenas instâncias com status 'Aberto' podem ser avançadas.");
        }

        // Find current stage and its transitions
        List<WorkflowTransition> transitions = transitionRepository.findByWorkflowVersionIdAndSourceStageIdAndDeletedAtIsNull(
                instance.getWorkflowVersionId(), instance.getCurrentStageId());

        if (transitions.isEmpty()) {
            throw new BusinessException("NO_TRANSITIONS_FROM_STAGE",
                    "Não há transições definidas a partir da etapa atual.");
        }

        // Find enabled transition based on condition values
        WorkflowTransition enabledTransition = null;
        for (WorkflowTransition transition : transitions) {
            if (evaluateCondition(transition, conditionValues)) {
                enabledTransition = transition;
                break;
            }
        }

        if (enabledTransition == null) {
            throw new BusinessException("CONDITION_NOT_MET",
                    "Nenhuma transição está habilitada com os valores atuais. Verifique as condições definidas.");
        }

        // Move to target stage
        List<WorkflowStage> stages = stageRepository.findByWorkflowVersionIdAndOrganizationIdAndDeletedAtIsNullOrderByOrderIndexAsc(
                instance.getWorkflowVersionId(), instance.getOrganizationId());
        WorkflowStage nextStage = stages.stream()
                .filter(s -> s.getId().equals(enabledTransition.getTargetStageId()))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("TARGET_STAGE_NOT_FOUND",
                        "Etapa destino não encontrada no workflow version."));

        // Update instance
        instance.setCurrentStageId(nextStage.getId());
        // If stage has approval and it's met, we can complete
        if (nextStage.getApproval() != null && nextStage.getApproval()) {
            instance.setStatus("Aprovado");
        } else {
            instance.setStatus("Em andamento");
        }
        instance = instanceRepository.save(instance);

        // Create or update task for the new stage
        Optional<Task> existingTask = taskRepository.findByWorkflowVersionIdAndWorkflowStageIdAndCaseIdNullAndStatusNotNull(
                instance.getWorkflowVersionId(), nextStage.getId(), "Pending");
        if (existingTask.isPresent()) {
            Task task = existingTask.get();
            task.setStatus("In_progress");
            task.setAssignedTo(null);
            task.setStartedAt(java.time.Instant.now());
            taskRepository.save(task);
        } else {
            // Create new task
            Task task = new Task();
            task.setId(com.opintel.domain.Ids.next("task"));
            task.setOrganizationId(instance.getOrganizationId());
            task.setCaseId(null);
            task.setWorkflowVersionId(instance.getWorkflowVersionId());
            task.setWorkflowStageId(nextStage.getId());
            task.setAssignedTo(null);
            task.setStatus("Pending");
            task.setPriority(3);
            task.setDescription(nextStage.getName() == null ? nextStage.getDescription() : nextStage.getDescription());
            task.setChecklistJson(nextStage.getChecklistJson());
            task.setBlockersJson("[]");
            task.setStartedAt(java.time.time());
            taskRepository.save(task);
        }

        return toView(instance);
    }

    @Transactional
    public WorkflowInstanceDtos.TaskView completeTask(String instanceId, String taskId, Map<String, Object> evidence) {
        WorkflowInstance instance = instanceRepository.findByIdAndDeletedAtIsNull(instanceId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_INSTANCE_NOT_FOUND",
                        "Instância de workflow não encontrada."));

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND",
                        "Tarefa não encontrada."));

        if (!instance.getOrganizationId().equals(task.getOrganizationId())) {
            throw new BusinessException("TASK_NOT_IN_INSTANCE",
                    "Esta tarefa não pertence à esta instância de workflow.");
        }

        // Update task status and evidence
        task.setStatus("Completed");
        task.setCompletedAt(java.time.Instant.now());
        // Store evidence as JSON (simplified - in production would use proper mapping)
        task.setEvidenceJson(evidence != null ? toJson(evidence) : "{}");
        taskRepository.save(task);

        // Check if all tasks in this stage are completed - if so, advance
        // (simplified logic - real implementation would check all tasks in stage)
        List<Task> stageTasks = taskRepository.findByWorkflowVersionIdAndWorkflowStageId(
                instance.getWorkflowVersionId(), task.getWorkflowStageId());
        long completedCount = stageTasks.stream()
                .filter(t -> "Completed".equals(t.getStatus()))
                .count();

        if (completedCount >= stageTasks.size() && !stageTasks.isEmpty()) {
            // Advance to next stage
            return advance(instanceId, new HashMap<>());
        }

        return toView(instance);
    }

    private boolean evaluateCondition(WorkflowTransition transition, Map<String, Object> conditionValues) {
        String conditionType = transition.getConditionType();
        String conditionField = transition.getConditionField();
        String conditionOperator = transition.getConditionOperator();
        Object conditionValue = transition.getConditionValue();

        if (conditionType == null || conditionField == null || conditionOperator == null || conditionValue == null) {
            // No condition defined - transition is always enabled
            return true;
        }

        Object fieldValue = conditionValues.get(conditionField);
        if (fieldValue == null) {
            return false;
        }

        try {
            switch (conditionOperator) {
                case "EQUALS":
                    return conditionValue.equals(fieldValue);
                case "NOTEQUALS":
                    return !conditionValue.equals(fieldValue);
                case "CONTAINS":
                    return String.valueOf(fieldValue).contains(String.valueOf(conditionValue));
                case "GREATER_THAN":
                    Comparable<?> cv = (Comparable<?>) conditionValue;
                    Comparable<?> fv = (Comparable<?>) fieldValue;
                    return cv.compareTo(fv) > 0;
                case "LESS_THAN":
                    Comparable<?> cv2 = (Comparable<?>) conditionValue;
                    Comparable<?> fv2 = (Comparable<?>) fieldValue;
                    return cv2.compareTo(fv2) < 0;
                default:
                    return false;
            }
        } catch (Exception e) {
            return false;
        }
    }

    private String toJson(Object obj) {
        try {
            return new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }

    // ---- Views ----

    private WorkflowInstanceDtos.WorkflowInstanceView toView(WorkflowInstance instance) {
        return new WorkflowInstanceDtos.WorkflowInstanceView(
                instance.getId(),
                instance.getWorkflowDefinitionId(),
                instance.getWorkflowVersionId(),
                instance.getCurrentStageId(),
                instance.getOriginType(),
                instance.getOriginId(),
                instance.getStartedAt(),
                instance.getCompletedAt(),
                instance.getStatus(),
                instance.getPausedMs(),
                instance.getOrganizationId());
    }

    private WorkflowInstanceDtos.TaskView toTaskView(Task task) {
        return new WorkflowInstanceDtos.TaskView(
                task.getId(),
                task.getCaseId(),
                task.getWorkflowVersionId(),
                task.getWorkflowStageId(),
                task.getAssignedTo(),
                task.getStatus(),
                task.getPriority(),
                task.getStartedAt(),
                task.getCompletedAt(),
                task.getDescription(),
                task.getChecklistJson(),
                task.getEvidenceJson());
    }

    private WorkflowInstanceDtos.WorkflowDefinitionSummary toDefinitionSummary(WorkflowDefinition def) {
        return new WorkflowInstanceDtos.WorkflowDefinitionSummary(
                def.getId(),
                def.getName(),
                def.getStatus(),
                def.getVersion());
    }
}