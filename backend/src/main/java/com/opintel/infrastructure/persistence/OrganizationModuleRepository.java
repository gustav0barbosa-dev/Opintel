package com.opintel.infrastructure.persistence;

import com.opintel.domain.OrganizationModule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrganizationModuleRepository extends JpaRepository<OrganizationModule, String> {

    List<OrganizationModule> findByOrganizationIdAndDeletedAtIsNull(String organizationId);

    Optional<OrganizationModule> findByOrganizationIdAndModuleCodeAndDeletedAtIsNull(
            String organizationId, String moduleCode);

    Optional<OrganizationModule> findByOrganizationIdAndModuleCode(
            String organizationId, String moduleCode);
}
