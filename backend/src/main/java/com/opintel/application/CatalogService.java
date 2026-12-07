package com.opintel.application;

import com.opintel.api.dto.CatalogDtos;
import com.opintel.domain.Category;
import com.opintel.domain.Priority;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.CategoryRepository;
import com.opintel.infrastructure.persistence.PriorityRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Categorias e prioridades configuráveis por organização.
 */
@Service
public class CatalogService {

    private final CategoryRepository categoryRepository;
    private final PriorityRepository priorityRepository;
    private final CurrentUserService currentUserService;

    public CatalogService(CategoryRepository categoryRepository,
                          PriorityRepository priorityRepository,
                          CurrentUserService currentUserService) {
        this.categoryRepository = categoryRepository;
        this.priorityRepository = priorityRepository;
        this.currentUserService = currentUserService;
    }

    // ------------------------------------------------------------------
    // Categorias
    // ------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<CatalogDtos.CategoryView> listCategories() {
        String organizationId = currentUserService.require().organizationId();
        return categoryRepository.findByOrganizationIdAndDeletedAtIsNullOrderBySortOrderAscNameAsc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    @Transactional
    public CatalogDtos.CategoryView createCategory(CatalogDtos.CategoryRequest request) {
        String organizationId = currentUserService.require().organizationId();
        if (categoryRepository.existsByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(
                organizationId, request.name())) {
            throw new ConflictException("CATEGORY_NAME_EXISTS", "Já existe uma categoria com este nome.");
        }

        Category category = new Category();
        category.setId(com.opintel.domain.Ids.next("cat"));
        category.setOrganizationId(organizationId);
        apply(category, request);
        return toView(categoryRepository.save(category));
    }

    @Transactional
    public CatalogDtos.CategoryView updateCategory(String id, CatalogDtos.CategoryRequest request) {
        String organizationId = currentUserService.require().organizationId();
        Category category = categoryRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("CATEGORY_NOT_FOUND",
                        "Categoria não encontrada."));
        if (categoryRepository.existsByOrganizationIdAndNameIgnoreCaseAndIdNotAndDeletedAtIsNull(
                organizationId, request.name(), id)) {
            throw new ConflictException("CATEGORY_NAME_EXISTS", "Já existe uma categoria com este nome.");
        }
        apply(category, request);
        return toView(categoryRepository.save(category));
    }

    @Transactional
    public void deleteCategory(String id) {
        String organizationId = currentUserService.require().organizationId();
        Category category = categoryRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("CATEGORY_NOT_FOUND",
                        "Categoria não encontrada."));
        category.markDeleted();
        categoryRepository.save(category);
    }

    private void apply(Category category, CatalogDtos.CategoryRequest request) {
        category.setName(request.name().trim());
        category.setDescription(trimToNull(request.description()));
        category.setColor(trimToNull(request.color()));
        category.setStatus(request.status());
        category.setSortOrder(request.sortOrder());
    }

    private CatalogDtos.CategoryView toView(Category category) {
        return new CatalogDtos.CategoryView(
                category.getId(),
                category.getName(),
                category.getDescription(),
                category.getColor(),
                category.getStatus(),
                category.getSortOrder(),
                category.getCreatedAt(),
                category.getUpdatedAt());
    }

    // ------------------------------------------------------------------
    // Prioridades
    // ------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<CatalogDtos.PriorityView> listPriorities() {
        String organizationId = currentUserService.require().organizationId();
        return priorityRepository.findByOrganizationIdAndDeletedAtIsNullOrderBySortOrderAscLevelAsc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    @Transactional
    public CatalogDtos.PriorityView createPriority(CatalogDtos.PriorityRequest request) {
        String organizationId = currentUserService.require().organizationId();
        if (priorityRepository.existsByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(
                organizationId, request.name())) {
            throw new ConflictException("PRIORITY_NAME_EXISTS", "Já existe uma prioridade com este nome.");
        }
        if (priorityRepository.existsByOrganizationIdAndLevelAndDeletedAtIsNull(
                organizationId, request.level())) {
            throw new ConflictException("PRIORITY_LEVEL_EXISTS", "Já existe uma prioridade com este nível.");
        }

        Priority priority = new Priority();
        priority.setId(com.opintel.domain.Ids.next("prio"));
        priority.setOrganizationId(organizationId);
        apply(priority, request);
        return toView(priorityRepository.save(priority));
    }

    @Transactional
    public CatalogDtos.PriorityView updatePriority(String id, CatalogDtos.PriorityRequest request) {
        String organizationId = currentUserService.require().organizationId();
        Priority priority = priorityRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("PRIORITY_NOT_FOUND",
                        "Prioridade não encontrada."));
        if (priorityRepository.existsByOrganizationIdAndNameIgnoreCaseAndIdNotAndDeletedAtIsNull(
                organizationId, request.name(), id)) {
            throw new ConflictException("PRIORITY_NAME_EXISTS", "Já existe uma prioridade com este nome.");
        }
        if (!priority.getLevel().equals(request.level())
                && priorityRepository.existsByOrganizationIdAndLevelAndDeletedAtIsNull(
                        organizationId, request.level())) {
            throw new ConflictException("PRIORITY_LEVEL_EXISTS", "Já existe uma prioridade com este nível.");
        }
        apply(priority, request);
        return toView(priorityRepository.save(priority));
    }

    @Transactional
    public void deletePriority(String id) {
        String organizationId = currentUserService.require().organizationId();
        Priority priority = priorityRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("PRIORITY_NOT_FOUND",
                        "Prioridade não encontrada."));
        priority.markDeleted();
        priorityRepository.save(priority);
    }

    private void apply(Priority priority, CatalogDtos.PriorityRequest request) {
        priority.setName(request.name().trim());
        priority.setLevel(request.level());
        priority.setColor(trimToNull(request.color()));
        priority.setStatus(request.status());
        priority.setSortOrder(request.sortOrder());
    }

    private CatalogDtos.PriorityView toView(Priority priority) {
        return new CatalogDtos.PriorityView(
                priority.getId(),
                priority.getName(),
                priority.getLevel(),
                priority.getColor(),
                priority.getStatus(),
                priority.getSortOrder(),
                priority.getCreatedAt(),
                priority.getUpdatedAt());
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
