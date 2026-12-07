package com.opintel.infrastructure.persistence;

import com.opintel.domain.WorkflowDefinition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkflowDefinitionRepository extends JpaRepository<WorkflowDefinition, String> {

    List<WorkflowDefinition> findByOrganizationId(String organizationId);

    List<WorkflowDefinition> findByOrganizationIdAndStatus(String organizationId, String status);

    List<WorkflowDefinition> findByOrganizationIdAndCategory(String organizationId, String category);
}
