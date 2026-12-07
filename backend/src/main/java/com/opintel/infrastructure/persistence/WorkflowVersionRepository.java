package com.opintel.infrastructure.persistence;

import com.opintel.domain.WorkflowVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkflowVersionRepository extends JpaRepository<WorkflowVersion, String> {

    List<WorkflowVersion> findByWorkflowDefinitionIdAndOrganizationIdAndDeletedAtIsNullOrderByVersionNumberDesc(
            String workflowDefinitionId, String organizationId);

    Optional<WorkflowVersion> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    Optional<WorkflowVersion> findFirstByWorkflowDefinitionIdAndOrganizationIdAndStatusAndDeletedAtIsNullOrderByVersionNumberDesc(
            String workflowDefinitionId, String organizationId, String status);

    Optional<WorkflowVersion> findFirstByWorkflowDefinitionIdAndOrganizationIdAndDeletedAtIsNullOrderByVersionNumberDesc(
            String workflowDefinitionId, String organizationId);
}
