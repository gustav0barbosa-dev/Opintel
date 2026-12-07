package com.opintel.infrastructure.persistence;

import com.opintel.domain.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserAccountRepository extends JpaRepository<UserAccount, String> {

    Optional<UserAccount> findByEmailIgnoreCaseAndDeletedAtIsNull(String email);

    Optional<UserAccount> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    List<UserAccount> findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    boolean existsByOrganizationIdAndEmailIgnoreCaseAndDeletedAtIsNull(String organizationId, String email);

    boolean existsByOrganizationIdAndEmailIgnoreCaseAndIdNotAndDeletedAtIsNull(String organizationId, String email, String id);

    long countByOrganizationIdAndRolesId(String organizationId, String roleId);
}
