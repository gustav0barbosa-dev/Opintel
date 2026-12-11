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

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SlaPolicyScopeTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void policyCrudIsScopedToItsHelpdesk() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession session = register(suffix);
        String helpdeskId = createHelpdesk(session, suffix);
        String otherHelpdeskId = createHelpdesk(session, "other-" + suffix);

        MvcResult created = mockMvc.perform(post("/api/v1/operational-systems/{id}/sla-policies", helpdeskId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "code": "sla-%s",
                                  "description": "Prazo padrão de atendimento",
                                  "pauseEnabled": true,
                                  "businessHoursOnly": true,
                                  "slaMinutes": 1440,
                                  "sortOrder": 10
                                }
                                """.formatted(suffix)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.operationalSystemId").value(helpdeskId))
                .andExpect(jsonPath("$.code").value("sla-" + suffix))
                .andExpect(jsonPath("$.active").value(true))
                .andReturn();

        String policyId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(get("/api/v1/operational-systems/{id}/sla-policies", helpdeskId).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(policyId));

        mockMvc.perform(get("/api/v1/operational-systems/{id}/sla-policies/{slaId}", otherHelpdeskId, policyId)
                        .session(session))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("SLA_POLICY_NOT_FOUND"));

        mockMvc.perform(put("/api/v1/operational-systems/{id}/sla-policies/{slaId}", helpdeskId, policyId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "description": "Prazo revisado",
                                  "pauseEnabled": false,
                                  "businessHoursOnly": false,
                                  "slaMinutes": 720,
                                  "sortOrder": 5,
                                  "active": false
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description").value("Prazo revisado"))
                .andExpect(jsonPath("$.active").value(false))
                .andExpect(jsonPath("$.slaMinutes").value(720));

        mockMvc.perform(delete("/api/v1/operational-systems/{id}/sla-policies/{slaId}", helpdeskId, policyId)
                        .session(session))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/operational-systems/{id}/sla-policies", helpdeskId).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void policyCannotBeReadFromAnotherOrganization() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession owner = register(suffix);
        String helpdeskId = createHelpdesk(owner, suffix);

        MvcResult created = mockMvc.perform(post("/api/v1/operational-systems/{id}/sla-policies", helpdeskId)
                        .session(owner)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "code": "sla-private-%s",
                                  "pauseEnabled": true,
                                  "businessHoursOnly": false,
                                  "slaMinutes": 60,
                                  "sortOrder": 0
                                }
                                """.formatted(suffix)))
                .andExpect(status().isCreated())
                .andReturn();
        String policyId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        MockHttpSession other = register("other-" + suffix);
        mockMvc.perform(get("/api/v1/operational-systems/{id}/sla-policies/{slaId}", helpdeskId, policyId)
                        .session(other))
                .andExpect(status().isNotFound());
    }

    private String createHelpdesk(MockHttpSession session, String suffix) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/operational-systems")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Helpdesk %s",
                                  "code": "helpdesk-%s",
                                  "description": "Helpdesk para teste SLA",
                                  "purpose": "Atendimento"
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isCreated())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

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

    private String uniqueSuffix() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }
}