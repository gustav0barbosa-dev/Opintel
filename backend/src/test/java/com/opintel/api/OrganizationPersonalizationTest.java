package com.opintel.api;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Fase 2: personalização da organização pelo gestor.
 *
 * <p>Cobre módulos disponíveis, parâmetros organizacionais, áreas com
 * hierarquia/membros e o vínculo entre equipe e área, sempre com isolamento
 * por organização.</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OrganizationPersonalizationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void newOrganizationStartsWithAllModulesEnabled() throws Exception {
        MockHttpSession session = register(uniqueSuffix());

        mockMvc.perform(get("/api/v1/organization/modules").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(5))
                .andExpect(jsonPath("$[?(@.code == 'HELPDESK')].enabled").value(true))
                .andExpect(jsonPath("$[?(@.code == 'FORMS')].enabled").value(true));
    }

    @Test
    void managerCanDisableModuleAndTheStatePersists() throws Exception {
        MockHttpSession session = register(uniqueSuffix());

        mockMvc.perform(put("/api/v1/organization/modules")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"modules": {"FORMS": false}}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.code == 'FORMS')].enabled").value(false));

        mockMvc.perform(get("/api/v1/organization/modules").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.code == 'FORMS')].enabled").value(false))
                .andExpect(jsonPath("$[?(@.code == 'CASES')].enabled").value(true));
    }

    @Test
    void unknownModuleIsRejected() throws Exception {
        MockHttpSession session = register(uniqueSuffix());

        mockMvc.perform(put("/api/v1/organization/modules")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"modules": {"NAO_EXISTE": true}}
                                """))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("UNKNOWN_MODULE"));
    }

    @Test
    void settingsCanBeReadAndUpdatedWithValidation() throws Exception {
        MockHttpSession session = register(uniqueSuffix());

        mockMvc.perform(get("/api/v1/organization/settings").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.key == 'organization.locale')].value").value("pt-BR"))
                .andExpect(jsonPath("$[?(@.key == 'tickets.sla_hours')].value").value("24"));

        mockMvc.perform(put("/api/v1/organization/settings")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"settings": {
                                  "organization.locale": "en-US",
                                  "tickets.sla_hours": "48",
                                  "tickets.allow_external_requests": "true"
                                }}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.key == 'organization.locale')].value").value("en-US"))
                .andExpect(jsonPath("$[?(@.key == 'tickets.sla_hours')].value").value("48"));

        mockMvc.perform(put("/api/v1/organization/settings")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"settings": {"tickets.sla_hours": "muitas"}}
                                """))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("INVALID_SETTING_VALUE"));
    }

    @Test
    void emptySettingRestoresCatalogDefault() throws Exception {
        MockHttpSession session = register(uniqueSuffix());

        mockMvc.perform(put("/api/v1/organization/settings")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"settings": {"organization.locale": ""}}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.key == 'organization.locale')].value").value("pt-BR"));
    }

    @Test
    void areasSupportHierarchyMembersAndDuplicateValidation() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession session = register(suffix);
        String userId = currentUserId(session);

        String parentId = createArea(session, "TI " + suffix, null, true, null);
        String childId = createArea(session, "Infraestrutura " + suffix, parentId, false, userId);

        mockMvc.perform(get("/api/v1/areas").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == '%s')].parentAreaId".formatted(childId)).value(parentId))
                .andExpect(jsonPath("$[?(@.id == '%s')].members[0].id".formatted(childId)).value(userId));

        // Nome duplicado na mesma organização.
        mockMvc.perform(post("/api/v1/areas")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(areaPayload("TI " + suffix, null, false, null)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("AREA_NAME_EXISTS"));

        // Área pai com sub-áreas não pode ser excluída.
        mockMvc.perform(delete("/api/v1/areas/" + parentId).session(session))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("AREA_HAS_CHILDREN"));
    }

    @Test
    void teamCanBeLinkedToAreaAndRejectsAreaFromAnotherOrganization() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession session = register(suffix);
        String areaId = createArea(session, "Suporte " + suffix, null, false, null);

        MvcResult result = mockMvc.perform(post("/api/v1/teams")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Equipe %s",
                                  "description": "Equipe vinculada à área",
                                  "status": "Ativo",
                                  "areaId": "%s",
                                  "memberIds": []
                                }
                                """.formatted(suffix, areaId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.areaId").value(areaId))
                .andExpect(jsonPath("$.areaName").value("Suporte " + suffix))
                .andReturn();

        String teamId = JsonPath.read(result.getResponse().getContentAsString(), "$.id");

        // A área passa a bloquear a exclusão enquanto houver equipe vinculada.
        mockMvc.perform(delete("/api/v1/areas/" + areaId).session(session))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("AREA_HAS_TEAMS"));

        // Organização diferente não pode usar a área de outra organização.
        MockHttpSession other = register("other-" + suffix);
        mockMvc.perform(post("/api/v1/teams")
                        .session(other)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Equipe intrusa",
                                  "description": "",
                                  "status": "Ativo",
                                  "areaId": "%s",
                                  "memberIds": []
                                }
                                """.formatted(areaId)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("INVALID_TEAM_AREA"));

        mockMvc.perform(get("/api/v1/areas").session(other))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // Limpeza: desvincula a equipe para permitir excluir a área.
        mockMvc.perform(put("/api/v1/teams/" + teamId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Equipe %s",
                                  "description": "",
                                  "status": "Ativo",
                                  "areaId": null,
                                  "memberIds": []
                                }
                                """.formatted(suffix)))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/v1/areas/" + areaId).session(session))
                .andExpect(status().isNoContent());
    }

    @Test
    void areaRequiresParentThatAllowsChildren() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession session = register(suffix);
        String leafId = createArea(session, "Folha " + suffix, null, false, null);

        mockMvc.perform(post("/api/v1/areas")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(areaPayload("Sub " + suffix, leafId, false, null)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("AREA_CANNOT_HAVE_CHILDREN"));
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private MockHttpSession register(String suffix) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Administrador %s",
                                  "email": "admin-%s@example.com",
                                  "password": "Senha@123",
                                  "organizationName": "Organização %s",
                                  "organizationSubdomain": "org-%s"
                                }
                                """.formatted(suffix, suffix, suffix, suffix)))
                .andExpect(status().isCreated())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    private String currentUserId(MockHttpSession session) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/v1/auth/me").session(session))
                .andExpect(status().isOk())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String createArea(MockHttpSession session,
                              String name,
                              String parentAreaId,
                              boolean allowChildren,
                              String memberId) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/areas")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(areaPayload(name, parentAreaId, allowChildren, memberId)))
                .andExpect(status().isCreated())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String areaPayload(String name,
                               String parentAreaId,
                               boolean allowChildren,
                               String memberId) {
        return """
                {
                  "name": "%s",
                  "description": "Área de teste",
                  "status": "Ativo",
                  "parentAreaId": %s,
                  "allowChildren": %s,
                  "memberIds": [%s]
                }
                """.formatted(name,
                parentAreaId == null ? "null" : "\"" + parentAreaId + "\"",
                allowChildren,
                memberId == null ? "" : "\"" + memberId + "\"");
    }

    private String uniqueSuffix() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }
}
