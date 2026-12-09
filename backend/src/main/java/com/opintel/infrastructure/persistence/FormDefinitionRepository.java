package com.opintel.infrastructure.persistence;

import com.opintel.domain.FormDefinition;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FormDefinitionRepository extends JpaRepository<FormDefinition, String> {

    List<FormDefinition> findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    Optional<FormDefinition> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(
            String organizationId, String code);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(
            String organizationId, String code, String id);
}
