package com.opintel.infrastructure.persistence;

import com.opintel.domain.Case;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CaseRepository extends JpaRepository<Case, String> {

    List<Case> findByOrganizationId(String organizationId);

    List<Case> findByOrganizationIdAndDeletedAtIsNullOrderByDataCriacaoDesc(String organizationId);

    List<Case> findByOrganizationIdOrderByDataCriacaoDesc(String organizationId);

    List<Case> findByOrganizationIdAndOperationalSystemIdOrderByDataCriacaoDesc(
            String organizationId, String operationalSystemId);

    List<Case> findByOrganizationIdAndStatus(String organizationId, String status);

    List<Case> findByOrganizationIdAndResponsavel(String organizationId, String responsavel);

    List<Case> findByOrganizationIdAndPrioridade(String organizationId, String prioridade);

    long countByOrganizationIdAndStatus(String organizationId, String status);
}
