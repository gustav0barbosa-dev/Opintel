package com.opintel.infrastructure.persistence;

import com.opintel.domain.OrganizationSetting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrganizationSettingRepository extends JpaRepository<OrganizationSetting, String> {

    List<OrganizationSetting> findByOrganizationIdAndDeletedAtIsNull(String organizationId);

    Optional<OrganizationSetting> findByOrganizationIdAndSettingKeyAndDeletedAtIsNull(
            String organizationId, String settingKey);

    Optional<OrganizationSetting> findByOrganizationIdAndSettingKey(
            String organizationId, String settingKey);
}
