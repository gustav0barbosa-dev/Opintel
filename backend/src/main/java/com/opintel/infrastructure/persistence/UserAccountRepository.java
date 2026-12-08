package com.opintel.infrastructure.persistence;

import com.opintel.domain.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserAccountRepository extends JpaRepository<UserAccount, String> {

    Optional<UserAccount> findByEmailIgnoreCaseAndDeletedAtIsNull(String email);

    Optional<UserAccount> findByIdAndOrganizationIdAndDeletedAtIsNull(String id, String organizationId);

    List<UserAccount> findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(String organizationId);

    boolean existsByEmailIgnoreCaseAndDeletedAtIsNull(String email);

    boolean existsByEmailIgnoreCaseAndIdNotAndDeletedAtIsNull(String email, String id);

    long countByOrganizationIdAndDeletedAtIsNull(String organizationId);

    long countByOrganizationIdAndRolesId(String organizationId, String roleId);
}
