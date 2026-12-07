package com.opintel.infrastructure.persistence;

import com.opintel.domain.EventoDominio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventoDominioRepository extends JpaRepository<EventoDominio, String> {

    List<EventoDominio> findByCaseIdOrderByOccurredAtAsc(String caseId);

    List<EventoDominio> findByOrganizationId(String organizationId);

    List<EventoDominio> findByOrganizationIdAndType(String organizationId, String type);
}
