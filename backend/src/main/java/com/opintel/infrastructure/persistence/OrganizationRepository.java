package com.opintel.infrastructure.persistence;

import com.opintel.domain.Organization;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrganizationRepository extends JpaRepository<Organization, String> {

    Optional<Organization> findBySubdomain(String subdomain);

    List<Organization> findByStatus(String status);
}
