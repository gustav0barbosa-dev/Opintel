package com.opintel.infrastructure.persistence;

import com.opintel.domain.ExternalDependency;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExternalDependencyRepository extends JpaRepository<ExternalDependency, String> {

    List<ExternalDependency> findByCaseId(String caseId);

    List<ExternalDependency> findByOrganizationIdAndStatus(String organizationId, String status);

    List<ExternalDependency> findByOrganizationIdAndCaseId(String organizationId, String caseId);
}
