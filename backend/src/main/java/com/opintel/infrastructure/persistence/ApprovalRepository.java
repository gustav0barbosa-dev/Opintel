package com.opintel.infrastructure.persistence;

import com.opintel.domain.Approval;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApprovalRepository extends JpaRepository<Approval, String> {

    List<Approval> findByCaseId(String caseId);

    List<Approval> findByOrganizationIdAndStatus(String organizationId, String status);

    List<Approval> findByOrganizationIdAndCaseId(String organizationId, String caseId);
}
