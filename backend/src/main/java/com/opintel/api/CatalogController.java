package com.opintel.api;

import com.opintel.api.dto.CatalogDtos;
import com.opintel.application.CatalogService;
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
 * Categorias e prioridades da organização ativa.
 */
@RestController
@RequestMapping("/api/v1")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/categories")
    @PreAuthorize("hasAuthority('catalogs:read')")
    public List<CatalogDtos.CategoryView> listCategories() {
        return catalogService.listCategories();
    }

    @PostMapping("/categories")
    @PreAuthorize("hasAuthority('catalogs:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public CatalogDtos.CategoryView createCategory(
            @Valid @RequestBody CatalogDtos.CategoryRequest request) {
        return catalogService.createCategory(request);
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize("hasAuthority('catalogs:write')")
    public CatalogDtos.CategoryView updateCategory(@PathVariable String id,
                                                   @Valid @RequestBody CatalogDtos.CategoryRequest request) {
        return catalogService.updateCategory(id, request);
    }

    @DeleteMapping("/categories/{id}")
    @PreAuthorize("hasAuthority('catalogs:write')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(@PathVariable String id) {
        catalogService.deleteCategory(id);
    }

    @GetMapping("/priorities")
    @PreAuthorize("hasAuthority('catalogs:read')")
    public List<CatalogDtos.PriorityView> listPriorities() {
        return catalogService.listPriorities();
    }

    @PostMapping("/priorities")
    @PreAuthorize("hasAuthority('catalogs:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public CatalogDtos.PriorityView createPriority(
            @Valid @RequestBody CatalogDtos.PriorityRequest request) {
        return catalogService.createPriority(request);
    }

    @PutMapping("/priorities/{id}")
    @PreAuthorize("hasAuthority('catalogs:write')")
    public CatalogDtos.PriorityView updatePriority(@PathVariable String id,
                                                   @Valid @RequestBody CatalogDtos.PriorityRequest request) {
        return catalogService.updatePriority(id, request);
    }

    @DeleteMapping("/priorities/{id}")
    @PreAuthorize("hasAuthority('catalogs:write')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePriority(@PathVariable String id) {
        catalogService.deletePriority(id);
    }
}
