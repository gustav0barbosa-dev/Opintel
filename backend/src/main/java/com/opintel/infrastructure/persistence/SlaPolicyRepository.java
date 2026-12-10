package com.opintel.infrastructure.persistence;

import com.opintel.domain.SlaPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface SlaPolicyRepository extends JpaRepository<SlaPolicy, String> {

    List<SlaPolicy> findByOrganizationIdAndDeletedAtIsNullOrderBySortOrderAsc(String organizationId);

    Optional<SlaPolicy> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(
            String organizationId, String code);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(
            String organizationId, String code, String id);
}