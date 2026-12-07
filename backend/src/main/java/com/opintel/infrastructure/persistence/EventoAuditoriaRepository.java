package com.opintel.infrastructure.persistence;

import com.opintel.domain.EventoAuditoria;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventoAuditoriaRepository extends JpaRepository<EventoAuditoria, String> {

    List<EventoAuditoria> findByAffectedEntityAndAffectedId(String affectedEntity, String affectedId);

    List<EventoAuditoria> findByOrganizationId(String organizationId);

    List<EventoAuditoria> findByOrganizationIdAndOperation(String organizationId, String operation);
}
