package com.opintel.api;

import com.opintel.api.dto.TaskDtos;
import com.opintel.application.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {
    private final TaskService taskService;
    public TaskController(TaskService taskService) { this.taskService = taskService; }

    @GetMapping
    @PreAuthorize("hasAuthority('tasks:read')")
    public List<TaskDtos.TaskView> list() { return taskService.list(); }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('tasks:read')")
    public TaskDtos.TaskView get(@PathVariable String id) { return taskService.get(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('tasks:write')")
    public TaskDtos.TaskView create(@Valid @RequestBody TaskDtos.CreateRequest request) {
        return taskService.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('tasks:write')")
    public TaskDtos.TaskView update(@PathVariable String id, @Valid @RequestBody TaskDtos.UpdateRequest request) {
        return taskService.update(id, request);
    }

    @PostMapping("/{id}/assign")
    @PreAuthorize("hasAuthority('tasks:write')")
    public TaskDtos.TaskView assign(@PathVariable String id, @Valid @RequestBody TaskDtos.AssignRequest request) {
        return taskService.assign(id, request.assignedTo());
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize("hasAuthority('tasks:write')")
    public TaskDtos.TaskView complete(@PathVariable String id,
                                      @RequestBody(required = false) TaskDtos.CompleteRequest request) {
        return taskService.complete(id, request == null ? java.util.Map.of() : request.evidence());
    }
}