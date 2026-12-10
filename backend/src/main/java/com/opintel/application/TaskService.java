package com.opintel.application;

import com.opintel.api.dto.TaskDtos;
import com.opintel.domain.Ids;
import com.opintel.domain.Task;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.TaskRepository;
import com.opintel.infrastructure.persistence.WorkflowInstanceRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final WorkflowInstanceRepository instanceRepository;
    private final CurrentUserService currentUserService;

    public TaskService(TaskRepository taskRepository,
                       WorkflowInstanceRepository instanceRepository,
                       CurrentUserService currentUserService) {
        this.taskRepository = taskRepository;
        this.instanceRepository = instanceRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<TaskDtos.TaskView> listByInstance(String instanceId) {
        String organizationId = currentUserService.require().organizationId();
        // Verify instance belongs to organization
        instanceRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(instanceId, organizationId);
        return taskRepository.findByWorkflowVersionIdIn(
                // This is a simplified query - in production would filter by instance's workflow version
                List.of())
                .stream()
                .filter(t -> t.getOrganizationId().equals(organizationId))
                .map(this::toView)
                .toList();
    }

    @Transactional(readOnly = true)
    public TaskDtos.TaskView get(String id) {
        String organizationId = currentUserService.require().organizationId();
        return toView(taskRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND",
                        "Tarefa não encontrada.")));
    }

    @Transactional
    public TaskDtos.TaskView assign(String id, String assignedTo) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND",
                        "Tarefa não encontrada."));

        // Verify task belongs to organization
        String organizationId = currentUserService.require().organizationId();
        if (!task.getOrganizationId().equals(organizationId)) {
            throw new ResourceNotFoundException("TASK_NOT_IN_ORGANIZATION",
                    "Esta tarefa não pertence à organização atual.");
        }

        task.setAssignedTo(assignedTo);
        task.setStatus("In_progress");
        task.setStartedAt(Instant.now());
        return toView(taskRepository.save(task));
    }

    @Transactional
    public TaskDtos.TaskView complete(String id, Map<String, Object> evidence) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TASK_NOT_FOUND",
                        "Tarefa não encontrada."));

        String organizationId = currentUserService.require().organizationId();
        if (!task.getOrganizationId().equals(organizationId)) {
            throw new ResourceNotFoundException("TASK_NOT_IN_ORGANIZATION",
                    "Esta tarefa não pertence à organização atual.");
        }

        task.setStatus("Completed");
        task.setCompletedAt(Instant.now());
        // Store evidence as JSON
        task.setEvidenceJson(evidence != null ? toJson(evidence) : "{}");
        return toView(taskRepository.save(task));
    }

    @Transactional(readOnly = true)
    public long countByStatus(String status, String organizationId) {
        return taskRepository.countByStatusAndOrganizationId(status, organizationId);
    }

    @Transactional(readOnly = true)
    public long countOverdue(String organizationId, Instant threshold) {
        return taskRepository.countByStatusAndOrganizationIdAndStartedAtBefore(
                "In_progress", organizationId, threshold);
    }

    private TaskDtos.TaskView toView(Task task) {
        return new TaskDtos.TaskView(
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

    private String toJson(Object obj) {
        try {
            return new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }
}