package com.opintel.api;

import com.opintel.api.dto.WorkflowDtos;
import com.opintel.application.WorkflowService;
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

    public WorkflowController(WorkflowService workflowService) {
        this.workflowService = workflowService;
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
}
