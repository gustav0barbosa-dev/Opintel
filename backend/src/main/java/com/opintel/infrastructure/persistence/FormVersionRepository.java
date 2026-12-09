package com.opintel.infrastructure.persistence;

import com.opintel.domain.FormVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FormVersionRepository extends JpaRepository<FormVersion, String> {

    List<FormVersion> findByFormDefinitionIdAndOrganizationIdAndDeletedAtIsNullOrderByVersionNumberDesc(
            String formDefinitionId, String organizationId);

    Optional<FormVersion> findByIdAndOrganizationIdAndDeletedAtIsNull(
            String id, String organizationId);
}
