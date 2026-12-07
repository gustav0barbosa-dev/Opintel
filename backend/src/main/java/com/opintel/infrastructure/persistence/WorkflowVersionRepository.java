package com.opintel.infrastructure.persistence;

import com.opintel.domain.WorkflowVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WorkflowVersionRepository extends JpaRepository<WorkflowVersion, String> {

    List<WorkflowVersion> findByWorkflowDefinitionIdOrderByVersionNumberDesc(String workflowDefinitionId);

    Optional<WorkflowVersion> findByWorkflowDefinitionIdAndVersionNumber(String workflowDefinitionId, Integer versionNumber);

    List<WorkflowVersion> findByOrganizationIdAndStatus(String organizationId, String status);
}
