package com.opintel.infrastructure.persistence;

import com.opintel.domain.Area;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AreaRepository extends JpaRepository<Area, String> {

    Optional<Area> findByOrganizationIdAndDeletedAtIsNull(String organizationId);

    List<Area> findByOrganizationIdAndStatus(String organizationId, String status);

    Optional<Area> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);
}