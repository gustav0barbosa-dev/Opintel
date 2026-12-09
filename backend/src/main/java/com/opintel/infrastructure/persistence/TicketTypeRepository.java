package com.opintel.infrastructure.persistence;

import com.opintel.domain.TicketType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TicketTypeRepository extends JpaRepository<TicketType, String> {

    List<TicketType> findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    Optional<TicketType> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(
            String organizationId, String code);

    boolean existsByOrganizationIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(
            String organizationId, String code, String id);
}
