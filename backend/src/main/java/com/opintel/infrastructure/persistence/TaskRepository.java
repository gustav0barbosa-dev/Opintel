package com.opintel.infrastructure.persistence;

import com.opintel.domain.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, String> {

    List<Task> findByCaseId(String caseId);

    List<Task> findByOrganizationId(String organizationId);

    List<Task> findByOrganizationIdAndAssignedTo(String organizationId, String assignedTo);

    List<Task> findByOrganizationIdAndAssignedToAndStatus(String organizationId, String assignedTo, String status);

    List<Task> findByOrganizationIdAndWorkflowStageId(String organizationId, String workflowStageId);

    long countByOrganizationIdAndStatus(String organizationId, String status);
}
