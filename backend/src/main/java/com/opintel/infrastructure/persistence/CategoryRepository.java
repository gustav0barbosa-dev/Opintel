package com.opintel.infrastructure.persistence;

import com.opintel.domain.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, String> {

    List<Category> findByOrganizationIdAndDeletedAtIsNullOrderBySortOrderAscNameAsc(String organizationId);

    Optional<Category> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    boolean existsByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(String organizationId, String name);

    boolean existsByOrganizationIdAndNameIgnoreCaseAndIdNotAndDeletedAtIsNull(String organizationId, String name, String id);
}
