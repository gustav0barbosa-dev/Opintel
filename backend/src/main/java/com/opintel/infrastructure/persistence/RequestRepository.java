package com.opintel.infrastructure.persistence;

import com.opintel.domain.Request;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RequestRepository extends JpaRepository<Request, String> {

    List<Request> findByCaseId(String caseId);

    List<Request> findByOrganizationIdAndStatus(String organizationId, String status);

    List<Request> findByOrganizationIdAndCaseId(String organizationId, String caseId);

    long countByOrganizationIdAndStatus(String organizationId, String status);
}
