package com.opintel.infrastructure.persistence;

import com.opintel.domain.WorkflowInstance;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface WorkflowInstanceRepository extends JpaRepository<WorkflowInstance, String> {
    Optional<WorkflowInstance> findByCaseId(String caseId);
    List<WorkflowInstance> findByOrganizationId(String organizationId);
    List<WorkflowInstance> findByOrganizationIdAndStatus(String organizationId, String status);
    List<WorkflowInstance> findByCurrentStageId(String currentStageId);
    List<WorkflowInstance> findByOrganizationIdAndDeletedAtIsNullOrderByStartedAtDesc(String organizationId);
    List<WorkflowInstance> findByWorkflowDefinitionIdAndOrganizationIdAndDeletedAtIsNullOrderByStartedAtDesc(
            String workflowDefinitionId, String organizationId);
    Optional<WorkflowInstance> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);
    Optional<WorkflowInstance> findByIdAndDeletedAtIsNull(String id);
}