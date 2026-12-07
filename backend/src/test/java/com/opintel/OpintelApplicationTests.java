package com.opintel;

import com.opintel.domain.Organization;
import com.opintel.infrastructure.persistence.OrganizationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.Sql;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
@Sql(scripts = "classpath:db/migration/V3__seed_initial_data.sql")
class OpintelApplicationTests {

    @Autowired
    private OrganizationRepository organizationRepository;

    @Test
    void contextLoads() {
    }

    @Test
    void migrationsAndSeedAreApplied() {
        assertThat(organizationRepository.findById("org-demo"))
                .get()
                .extracting(Organization::getSubdomain)
                .isEqualTo("demo");
    }
}