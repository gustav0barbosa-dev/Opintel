package com.opintel.infrastructure.persistence;

import com.opintel.domain.WorkflowStage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkflowStageRepository extends JpaRepository<WorkflowStage, String> {

    List<WorkflowStage> findByWorkflowVersionIdOrderByOrderIndexAsc(String workflowVersionId);

    List<WorkflowStage> findByOrganizationIdAndWorkflowVersionId(String organizationId, String workflowVersionId);
}
