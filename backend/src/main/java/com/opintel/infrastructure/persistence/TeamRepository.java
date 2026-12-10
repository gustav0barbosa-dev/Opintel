package com.opintel.infrastructure.persistence;

import com.opintel.domain.Team;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TeamRepository extends JpaRepository<Team, String> {

    List<Team> findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    Optional<Team> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    boolean existsByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(String organizationId, String name);

    boolean existsByOrganizationIdAndNameIgnoreCaseAndIdNotAndDeletedAtIsNull(String organizationId, String name, String id);

    long countByOrganizationIdAndDeletedAtIsNull(String organizationId);

    List<Team> findByOrganizationIdAndAreaIdAndDeletedAtIsNullOrderByNameAsc(String organizationId, String areaId);

    boolean existsByOrganizationIdAndAreaIdAndDeletedAtIsNull(String organizationId, String areaId);
}
