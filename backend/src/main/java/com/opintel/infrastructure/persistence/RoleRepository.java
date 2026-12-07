package com.opintel.infrastructure.persistence;

import com.opintel.domain.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, String> {

    List<Role> findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    Optional<Role> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    Optional<Role> findByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(String organizationId, String code);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(String organizationId, String code);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(String organizationId, String code, String id);
}
