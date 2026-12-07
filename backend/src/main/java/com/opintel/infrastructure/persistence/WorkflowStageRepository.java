package com.opintel.infrastructure.persistence;

import com.opintel.domain.WorkflowStage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface WorkflowStageRepository extends JpaRepository<WorkflowStage, String> {

    List<WorkflowStage> findByWorkflowVersionIdAndOrganizationIdAndDeletedAtIsNullOrderByOrderIndexAsc(
            String workflowVersionId, String organizationId);

    List<WorkflowStage> findByWorkflowVersionIdOrderByOrderIndexAsc(String workflowVersionId);

    List<WorkflowStage> findByOrganizationIdAndWorkflowVersionId(String organizationId, String workflowVersionId);

    @Modifying
    @Query("delete from WorkflowStage s where s.workflowVersionId = :versionId and s.organizationId = :organizationId")
    void deleteByVersion(@Param("versionId") String versionId, @Param("organizationId") String organizationId);
}
