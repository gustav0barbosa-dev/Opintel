package com.opintel.infrastructure.persistence;

import com.opintel.domain.WorkflowTransition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface WorkflowTransitionRepository extends JpaRepository<WorkflowTransition, String> {
    List<WorkflowTransition> findByWorkflowVersionIdAndOrganizationIdAndDeletedAtIsNull(
            String workflowVersionId, String organizationId);
    List<WorkflowTransition> findByWorkflowVersionId(String workflowVersionId);
    List<WorkflowTransition> findBySourceStageId(String sourceStageId);
    List<WorkflowTransition> findByWorkflowVersionIdAndSourceStageIdAndOrganizationIdAndDeletedAtIsNull(
            String workflowVersionId, String sourceStageId, String organizationId);
    @Modifying
    @Query("delete from WorkflowTransition t where t.workflowVersionId = :versionId and t.organizationId = :organizationId")
    void deleteByVersion(@Param("versionId") String versionId, @Param("organizationId") String organizationId);
}