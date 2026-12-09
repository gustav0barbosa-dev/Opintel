package com.opintel.api;

import com.opintel.api.dto.FormDtos;
import com.opintel.application.FormService;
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
 * Formulários dinâmicos versionados.
 *
 * <p>A leitura exige {@code forms:read}; editar o rascunho exige
 * {@code forms:write}; publicar exige {@code forms:publish}. A autorização é
 * verificada aqui, não na interface.</p>
 */
@RestController
@RequestMapping("/api/v1/forms")
public class FormController {

    private final FormService formService;

    public FormController(FormService formService) {
        this.formService = formService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('forms:read')")
    public List<FormDtos.FormSummary> list() {
        return formService.list();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('forms:read')")
    public FormDtos.FormDetail get(@PathVariable String id) {
        return formService.get(id);
    }

    @GetMapping("/{id}/versions")
    @PreAuthorize("hasAuthority('forms:read')")
    public List<FormDtos.VersionSummary> listVersions(@PathVariable String id) {
        return formService.listVersions(id);
    }

    @GetMapping("/{id}/versions/{versionId}")
    @PreAuthorize("hasAuthority('forms:read')")
    public FormDtos.VersionView getVersion(@PathVariable String id,
                                           @PathVariable String versionId) {
        return formService.getVersion(id, versionId);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('forms:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public FormDtos.FormDetail create(@Valid @RequestBody FormDtos.CreateFormRequest request) {
        return formService.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('forms:write')")
    public FormDtos.FormSummary update(@PathVariable String id,
                                       @Valid @RequestBody FormDtos.UpdateFormRequest request) {
        return formService.update(id, request);
    }

    @PutMapping("/{id}/draft")
    @PreAuthorize("hasAuthority('forms:write')")
    public FormDtos.FormDetail saveDraft(@PathVariable String id,
                                         @Valid @RequestBody FormDtos.SaveDraftRequest request) {
        return formService.saveDraft(id, request);
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasAuthority('forms:publish')")
    public FormDtos.VersionView publish(@PathVariable String id) {
        return formService.publish(id);
    }

    @PostMapping("/{id}/draft")
    @PreAuthorize("hasAuthority('forms:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public FormDtos.FormDetail createDraft(@PathVariable String id) {
        return formService.createDraft(id);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('forms:write')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        formService.delete(id);
    }
}
