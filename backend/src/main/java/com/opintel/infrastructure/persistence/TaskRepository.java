package com.opintel.infrastructure.persistence;

import com.opintel.domain.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, String> {
    List<Task> findByOrganizationIdAndDeletedAtIsNullOrderByStartedAtDesc(String organizationId);
    List<Task> findByOrganizationId(String organizationId);
    List<Task> findByCaseId(String caseId);
    Optional<Task> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);
    List<Task> findByWorkflowInstanceIdAndOrganizationIdAndDeletedAtIsNullOrderByStartedAtDesc(
            String workflowInstanceId, String organizationId);
    List<Task> findByWorkflowInstanceIdAndWorkflowStageIdAndOrganizationIdAndDeletedAtIsNull(
            String workflowInstanceId, String workflowStageId, String organizationId);
    List<Task> findByCaseIdAndOrganizationIdAndDeletedAtIsNull(String caseId, String organizationId);
    List<Task> findByOrganizationIdAndAssignedTo(String organizationId, String assignedTo);
    List<Task> findByOrganizationIdAndAssignedToAndStatus(String organizationId, String assignedTo, String status);
    List<Task> findByOrganizationIdAndWorkflowStageId(String organizationId, String workflowStageId);
    long countByOrganizationIdAndStatus(String organizationId, String status);
    long countByOrganizationIdAndStatusAndStartedAtBefore(String organizationId, String status, Instant threshold);
}