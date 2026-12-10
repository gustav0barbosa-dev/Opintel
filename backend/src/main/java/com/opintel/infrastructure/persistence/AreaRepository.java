package com.opintel.infrastructure.persistence;

import com.opintel.domain.Area;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AreaRepository extends JpaRepository<Area, String> {

    Optional<Area> findFirstByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    List<Area> findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    List<Area> findByOrganizationIdAndStatus(String organizationId, String status);

    Optional<Area> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    long countByOrganizationIdAndDeletedAtIsNull(String organizationId);

    boolean existsByOrganizationIdAndNameIgnoreCase(String organizationId, String name);

    boolean existsByOrganizationIdAndNameIgnoreCaseAndIdNot(String organizationId, String name, String id);

    boolean existsByOrganizationIdAndParentAreaIdAndDeletedAtIsNull(String organizationId, String parentAreaId);
}
