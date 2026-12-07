package com.opintel.infrastructure.persistence;

import com.opintel.domain.Permission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PermissionRepository extends JpaRepository<Permission, String> {

    List<Permission> findAllByOrderByGroupAscCodeAsc();
}
