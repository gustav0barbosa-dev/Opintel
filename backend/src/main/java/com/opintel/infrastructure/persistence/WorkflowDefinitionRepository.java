package com.opintel.infrastructure.persistence;

import com.opintel.domain.WorkflowDefinition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkflowDefinitionRepository extends JpaRepository<WorkflowDefinition, String> {

    List<WorkflowDefinition> findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    Optional<WorkflowDefinition> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    boolean existsByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(String organizationId, String name);

    boolean existsByOrganizationIdAndNameIgnoreCaseAndIdNotAndDeletedAtIsNull(String organizationId, String name, String id);

    List<WorkflowDefinition> findByOrganizationIdAndCategoryAndDeletedAtIsNull(String organizationId, String category);
}
