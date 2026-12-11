package com.opintel.infrastructure.persistence;

import com.opintel.domain.SlaPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SlaPolicyRepository extends JpaRepository<SlaPolicy, String> {
    List<SlaPolicy> findByOrganizationIdAndOperationalSystemIdAndDeletedAtIsNullOrderBySortOrderAsc(
            String organizationId, String operationalSystemId);
    Optional<SlaPolicy> findByIdAndOrganizationIdAndOperationalSystemIdAndDeletedAtIsNull(
            String id, String organizationId, String operationalSystemId);
    boolean existsByOrganizationIdAndOperationalSystemIdAndCodeIgnoreCaseAndDeletedAtIsNull(
            String organizationId, String operationalSystemId, String code);
    boolean existsByOrganizationIdAndOperationalSystemIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(
            String organizationId, String operationalSystemId, String code, String id);
}