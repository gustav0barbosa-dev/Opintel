package com.opintel.infrastructure.persistence;

import com.opintel.domain.WorkflowTransition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkflowTransitionRepository extends JpaRepository<WorkflowTransition, String> {

    List<WorkflowTransition> findByWorkflowVersionId(String workflowVersionId);

    List<WorkflowTransition> findBySourceStageId(String sourceStageId);
}
