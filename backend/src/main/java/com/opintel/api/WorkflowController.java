package com.opintel.api;

import com.opintel.api.dto.TaskDtos;
import com.opintel.api.dto.WorkflowDtos;
import com.opintel.api.dto.WorkflowInstanceDtos;
import com.opintel.application.TaskService;
import com.opintel.application.WorkflowService;
import com.opintel.application.WorkflowInstanceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

import java.util.List;

/**
 * Workflows versionados.
 *
 * <p>A leitura exige {@code workflows:read}; editar o rascunho exige
 * {@code workflows:write}; publicar exige {@code workflows:publish}. A
 * autorização é verificada aqui, não na interface.</p>
 */
@RestController
@RequestMapping("/api/v1/workflows")
public class WorkflowController {

    private final WorkflowService workflowService;
    private final WorkflowInstanceService workflowInstanceService;
    private final TaskService taskService;

    public WorkflowController(WorkflowService workflowService,
                              WorkflowInstanceService workflowInstanceService,
                              TaskService taskService) {
        this.workflowService = workflowService;
        this.workflowInstanceService = workflowInstanceService;
        this.taskService = taskService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('workflows:read')")
    public List<WorkflowDtos.WorkflowSummary> list() {
        return workflowService.list();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('workflows:read')")
    public WorkflowDtos.WorkflowDetail get(@PathVariable String id) {
        return workflowService.get(id);
    }

    @GetMapping("/{id}/versions")
    @PreAuthorize("hasAuthority('workflows:read')")
    public List<WorkflowDtos.VersionSummary> listVersions(@PathVariable String id) {
        return workflowService.listVersions(id);
    }

    @GetMapping("/{id}/versions/{versionId}")
    @PreAuthorize("hasAuthority('workflows:read')")
    public WorkflowDtos.VersionView getVersion(@PathVariable String id,
                                               @PathVariable String versionId) {
        return workflowService.getVersion(id, versionId);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('workflows:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public WorkflowDtos.WorkflowDetail create(
            @Valid @RequestBody WorkflowDtos.CreateWorkflowRequest request) {
        return workflowService.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('workflows:write')")
    public WorkflowDtos.WorkflowSummary update(@PathVariable String id,
                                               @Valid @RequestBody WorkflowDtos.UpdateWorkflowRequest request) {
        return workflowService.update(id, request);
    }

    @PutMapping("/{id}/draft")
    @PreAuthorize("hasAuthority('workflows:write')")
    public WorkflowDtos.WorkflowDetail saveDraft(@PathVariable String id,
                                                 @Valid @RequestBody WorkflowDtos.SaveDraftRequest request) {
        return workflowService.saveDraft(id, request);
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAuthority('workflows:publish')")
    public WorkflowDtos.VersionView publish(@PathVariable String id) {
        return workflowService.publish(id);
    }

    @PostMapping("/{id}/draft")
    @PreAuthorize("hasAuthority('workflows:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public WorkflowDtos.WorkflowDetail createDraft(@PathVariable String id) {
        return workflowService.createDraft(id);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('workflows:write')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        workflowService.delete(id);
    }

    // -------------------------------------------------------------------------
    // Execução de workflows em runtime
    // -------------------------------------------------------------------------

    @PostMapping("/{id}/instances")
    @PreAuthorize("hasAuthority('workflows:execute')")
    @ResponseStatus(HttpStatus.CREATED)
    public WorkflowInstanceDtos.WorkflowInstanceView createInstance(
            @PathVariable String id,
            @Valid @RequestBody WorkflowInstanceDtos.CreateInstanceRequest request) {
        return workflowInstanceService.createInstance(id, request.originType(), request.originId());
    }

    @PostMapping("/{id}/instances/{instanceId}/advance")
    @PreAuthorize("hasAuthority('workflows:execute')")
    public WorkflowInstanceDtos.WorkflowInstanceView advanceInstance(
            @PathVariable String id,
            @PathVariable String instanceId,
            @Valid @RequestBody Map<String, Object> conditionValues) {
        return workflowInstanceService.advance(instanceId, conditionValues);
    }

    @PostMapping("/{id}/instances/{instanceId}/tasks/{taskId}/complete")
    @PreAuthorize("hasAuthority('workflows:execute')")
    public WorkflowInstanceDtos.TaskView completeTask(
            @PathVariable String id,
            @PathVariable String instanceId,
            @PathVariable String taskId,
            @Valid @RequestBody Map<String, Object> evidence) {
        return workflowInstanceService.completeTask(instanceId, taskId, evidence);
    }

    // -------------------------------------------------------------------------
    // Metadados de instância para o frontend
    // -------------------------------------------------------------------------

    @GetMapping("/{id}/instances")
    @PreAuthorize("hasAuthority('workflows:read')")
    public List<WorkflowInstanceDtos.WorkflowInstanceView> listInstances(@PathVariable String id) {
        return workflowInstanceService.listByOrganization();
    }

    @GetMapping("/{id}/instances/{instanceId}")
    @PreAuthorize("hasAuthority('workflows:read')")
    public WorkflowInstanceDtos.WorkflowInstanceView getInstance(@PathVariable String id,
                                                                 @PathVariable String instanceId) {
        return workflowInstanceService.get(instanceId);
    }

    // -------------------------------------------------------------------------
    // Task management
    // -------------------------------------------------------------------------

    @GetMapping("/{id}/instances/{instanceId}/tasks")
    @PreAuthorize("hasAuthority('tasks:read')")
    public List<TaskDtos.TaskView> listTasks(@PathVariable String id,
                                             @PathVariable String instanceId) {
        return taskService.listByInstance(instanceId);
    }

    @GetMapping("/{id}/instances/{instanceId}/tasks/{taskId}")
    @PreAuthorize("hasAuthority('tasks:read')")
    public TaskDtos.TaskView getTask(@PathVariable String id,
                                     @PathVariable String instanceId,
                                     @PathVariable String taskId) {
        return taskService.get(taskId);
    }

    @PostMapping("/{id}/instances/{instanceId}/tasks/{taskId}/assign")
    @PreAuthorize("hasAuthority('tasks:write')")
    public TaskDtos.TaskView assignTask(@PathVariable String id,
                                        @PathVariable String instanceId,
                                        @Valid @RequestBody TaskDtos.AssignRequest request) {
        return taskService.assign(taskId, request.assignedTo());
    }

    @PostMapping("/{id}/instances/{instanceId}/tasks/{taskId}/complete")
    @PreAuthorize("hasAuthority('tasks:write')")
    public TaskDtos.TaskView completeTask(@PathVariable String id,
                                          @PathVariable String instanceId,
                                          @PathVariable String taskId,
                                          @Valid @RequestBody TaskDtos.CompleteRequest request) {
        return taskService.complete(taskId, request.evidence());
    }

    @GetMapping("/{id}/tasks/count/by-status")
    @PreAuthorize("hasAuthority('tasks:read')")
    public long countByStatus(@Valid TaskDtos.CountByStatusRequest request) {
        return taskService.countByStatus(request.status, request.organizationId);
    }

    @GetMapping("/{id}/tasks/count/overdue")
    @PreAuthorize("hasAuthority('tasks:read')")
    public long countOverdue(@Valid TaskDtos.CountOverdueRequest request) {
        return taskService.countOverdue(request.threshold, request.organizationId);
    }
}
