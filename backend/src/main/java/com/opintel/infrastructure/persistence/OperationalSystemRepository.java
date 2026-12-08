package com.opintel.infrastructure.persistence;

import com.opintel.domain.OperationalSystem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OperationalSystemRepository extends JpaRepository<OperationalSystem, String> {

    List<OperationalSystem> findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    Optional<OperationalSystem> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(String organizationId, String code);

    long countByOrganizationIdAndDeletedAtIsNull(String organizationId);
}
