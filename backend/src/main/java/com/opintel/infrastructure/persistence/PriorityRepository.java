package com.opintel.infrastructure.persistence;

import com.opintel.domain.Priority;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PriorityRepository extends JpaRepository<Priority, String> {

    List<Priority> findByOrganizationIdAndDeletedAtIsNullOrderBySortOrderAscLevelAsc(String organizationId);

    Optional<Priority> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    Optional<Priority> findByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(
            String organizationId, String name);

    boolean existsByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(String organizationId, String name);

    boolean existsByOrganizationIdAndNameIgnoreCaseAndIdNotAndDeletedAtIsNull(String organizationId, String name, String id);

    boolean existsByOrganizationIdAndLevelAndDeletedAtIsNull(String organizationId, Integer level);
}
