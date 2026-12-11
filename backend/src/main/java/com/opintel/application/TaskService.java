package com.opintel.application;

import tools.jackson.databind.ObjectMapper;
import com.opintel.api.dto.TaskDtos;
import com.opintel.domain.Case;
import com.opintel.domain.Ids;
import com.opintel.domain.Task;
import com.opintel.domain.WorkflowInstance;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.CaseRepository;
import com.opintel.infrastructure.persistence.TaskRepository;
import com.opintel.infrastructure.persistence.UserAccountRepository;
import com.opintel.infrastructure.persistence.WorkflowInstanceRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class TaskService {
    private final TaskRepository taskRepository;
    private final WorkflowInstanceRepository instanceRepository;
    private final CaseRepository caseRepository;
    private final UserAccountRepository userRepository;
    private final CurrentUserService currentUserService;
    private final ObjectMapper objectMapper;

    public TaskService(TaskRepository taskRepository,
                       WorkflowInstanceRepository instanceRepository,
                       CaseRepository caseRepository,
                       UserAccountRepository userRepository,
                       CurrentUserService currentUserService,
                       ObjectMapper objectMapper) {
        this.taskRepository = taskRepository;
        this.instanceRepository = instanceRepository;
        this.caseRepository = caseRepository;
        this.userRepository = userRepository;
        this.currentUserService = currentUserService;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<TaskDtos.TaskView> list() {
        String organizationId = organizationId();
        return taskRepository.findByOrganizationIdAndDeletedAtIsNullOrderByStartedAtDesc(organizationId)
                .stream().map(this::toView).toList();
    }

    @Transactional(readOnly = true)
    public List<TaskDtos.TaskView> listByInstance(String instanceId) {
        String organizationId = organizationId();
        requireInstance(instanceId, organizationId);
        return taskRepository.findByWorkflowInstanceIdAndOrganizationIdAndDeletedAtIsNullOrderByStartedAtDesc(
                        instanceId, organizationId)
                .stream().map(this::toView).toList();
    }

    @Transactional(readOnly = true)
    public List<TaskDtos.TaskView> listByWorkflowInstance(String workflowDefinitionId, String instanceId) {
        String organizationId = organizationId();
        WorkflowInstance instance = requireInstance(instanceId, organizationId);
        if (!workflowDefinitionId.equals(instance.getWorkflowDefinitionId())) {
            throw new ResourceNotFoundException("WORKFLOW_INSTANCE_NOT_FOUND",
                    "Instância não encontrada para este workflow.");
        }
        return listByInstance(instanceId);
    }

    @Transactional(readOnly = true)
    public TaskDtos.TaskView get(String id) {
        return toView(load(id, organizationId()));
    }

    @Transactional(readOnly = true)
    public TaskDtos.TaskView getByInstance(String instanceId, String taskId) {
        String orgId = organizationId();
        requireInstance(instanceId, orgId);
        Task task = load(taskId, orgId);
        ensureTaskBelongsToInstance(task, instanceId);
        return toView(task);
    }

    @Transactional(readOnly = true)
    public TaskDtos.TaskView getByWorkflowInstance(String workflowDefinitionId, String instanceId, String taskId) {
        WorkflowInstance instance = requireInstance(instanceId, organizationId());
        if (!workflowDefinitionId.equals(instance.getWorkflowDefinitionId())) {
            throw new ResourceNotFoundException("WORKFLOW_INSTANCE_NOT_FOUND",
                    "Instância não encontrada para este workflow.");
        }
        return getByInstance(instanceId, taskId);
    }

    @Transactional
    public TaskDtos.TaskView create(TaskDtos.CreateRequest request) {
        String organizationId = organizationId();
        Task task = new Task();
        task.setId(Ids.next("task"));
        task.setOrganizationId(organizationId);
        task.setDescription(request.description().trim());
        task.setPriority(request.priority() == null ? 3 : request.priority());
        task.setStatus("Pending");
        task.setBlockersJson("[]");

        if (request.caseId() != null && !request.caseId().isBlank()) {
            Case linkedCase = caseRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(
                            request.caseId().trim(), organizationId)
                    .orElseThrow(() -> new ResourceNotFoundException("CASE_NOT_FOUND",
                            "O chamado informado não pertence à organização atual."));
            task.setCaseId(linkedCase.getId());
        }

        if (request.workflowInstanceId() != null && !request.workflowInstanceId().isBlank()) {
            WorkflowInstance instance = requireInstance(request.workflowInstanceId().trim(), organizationId);
            task.setWorkflowInstanceId(instance.getId());
            task.setWorkflowVersionId(instance.getWorkflowVersionId());
            task.setWorkflowStageId(instance.getCurrentStageId());
            if (task.getCaseId() != null && instance.getCaseId() != null
                    && !task.getCaseId().equals(instance.getCaseId())) {
                throw new BusinessException("TASK_ORIGIN_MISMATCH",
                        "O chamado informado não corresponde à origem da instância.");
            }
            if (task.getCaseId() == null) {
                task.setCaseId(instance.getCaseId());
            }
        }

        if (request.assignedTo() != null && !request.assignedTo().isBlank()) {
            task.setAssignedTo(validateAssignee(request.assignedTo(), organizationId));
            task.setStatus("In_progress");
            task.setStartedAt(Instant.now());
        }
        return toView(taskRepository.save(task));
    }

    @Transactional
    public TaskDtos.TaskView update(String id, TaskDtos.UpdateRequest request) {
        Task task = load(id, organizationId());
        if ("Completed".equals(task.getStatus())) {
            throw new BusinessException("TASK_ALREADY_COMPLETED",
                    "Uma tarefa concluída não pode ser alterada.");
        }
        task.setDescription(request.description().trim());
        if (request.priority() != null) task.setPriority(request.priority());
        return toView(taskRepository.save(task));
    }

    @Transactional
    public TaskDtos.TaskView assign(String id, String assignedTo) {
        Task task = load(id, organizationId());
        if ("Completed".equals(task.getStatus())) {
            throw new BusinessException("TASK_ALREADY_COMPLETED",
                    "Uma tarefa concluída não pode ser reatribuída.");
        }
        task.setAssignedTo(validateAssignee(assignedTo, organizationId()));
        task.setStatus("In_progress");
        if (task.getStartedAt() == null) task.setStartedAt(Instant.now());
        return toView(taskRepository.save(task));
    }

    @Transactional
    public TaskDtos.TaskView assignByInstance(String instanceId, String taskId, String assignedTo) {
        String orgId = organizationId();
        requireInstance(instanceId, orgId);
        Task task = load(taskId, orgId);
        ensureTaskBelongsToInstance(task, instanceId);
        return assign(taskId, assignedTo);
    }

    @Transactional
    public TaskDtos.TaskView assignByWorkflowInstance(
            String workflowDefinitionId, String instanceId, String taskId, String assignedTo) {
        WorkflowInstance instance = requireInstance(instanceId, organizationId());
        if (!workflowDefinitionId.equals(instance.getWorkflowDefinitionId())) {
            throw new ResourceNotFoundException("WORKFLOW_INSTANCE_NOT_FOUND",
                    "Instância não encontrada para este workflow.");
        }
        return assignByInstance(instanceId, taskId, assignedTo);
    }

    @Transactional
    public TaskDtos.TaskView complete(String id, Map<String, Object> evidence) {
        Task task = load(id, organizationId());
        if ("Completed".equals(task.getStatus())) {
            throw new BusinessException("TASK_ALREADY_COMPLETED", "A tarefa já foi concluída.");
        }
        task.setStatus("Completed");
        task.setCompletedAt(Instant.now());
        try {
            task.setEvidenceJson(objectMapper.writeValueAsString(evidence == null ? Map.of() : evidence));
        } catch (Exception exception) {
            throw new BusinessException("INVALID_TASK_EVIDENCE",
                    "Não foi possível registrar as evidências da tarefa.", exception);
        }
        return toView(taskRepository.save(task));
    }

    @Transactional(readOnly = true)
    public long countByStatus(String status) {
        return taskRepository.countByOrganizationIdAndStatus(organizationId(), status);
    }

    @Transactional(readOnly = true)
    public long countOverdue(Instant threshold) {
        return taskRepository.countByOrganizationIdAndStatusAndStartedAtBefore(
                organizationId(), "In_progress", threshold);
    }

    private String validateAssignee(String idOrEmail, String organizationId) {
        String candidate = idOrEmail.trim();
        boolean belongsToOrganization = userRepository
                .findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(organizationId)
                .stream()
                .anyMatch(user -> user.getId().equals(candidate)
                        || user.getEmail().equalsIgnoreCase(candidate));
        if (!belongsToOrganization) {
            throw new ResourceNotFoundException("USER_NOT_FOUND",
                    "O responsável informado não pertence à organização atual.");
        }
        return candidate;
    }

    private String organizationId() {
        return currentUserService.require().organizationId();
    }

    private void ensureTaskBelongsToInstance(Task task, String instanceId) {
        if (!instanceId.equals(task.getWorkflowInstanceId())) {
            throw new ResourceNotFoundException("TASK_NOT_FOUND",
                    "Tarefa não encontrada nesta instância de workflow.");
        }
    }

    private WorkflowInstance requireInstance(String id, String organizationId) {
        return instanceRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_INSTANCE_NOT_FOUND",
                        "Instância de workflow não encontrada."));
    }

    private Task load(String id, String organizationId) {
        return taskRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND", "Tarefa não encontrada."));
    }

    private TaskDtos.TaskView toView(Task task) {
        return new TaskDtos.TaskView(task.getId(), task.getCaseId(), task.getWorkflowInstanceId(),
                task.getWorkflowVersionId(), task.getWorkflowStageId(), task.getAssignedTo(),
                task.getStatus(), task.getPriority(), task.getStartedAt(), task.getCompletedAt(),
                task.getDescription(), task.getChecklistJson(), task.getEvidenceJson());
    }
}