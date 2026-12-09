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

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Fluxo multi-tenant real: cadastro, Helpdesk, workflow publicado e ticket.
 *
 * <p>Garante que nenhum ticket nasce em organização ou workflow de
 * demonstração: Helpdesk, workflow e versão são resolvidos pela sessão e
 * validados dentro da mesma organização.</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TenantTicketFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void registerHelpdeskWorkflowAndOpenTicketInTheSameTenant() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession session = register(suffix);

        String helpdeskId = createHelpdesk(session, suffix);
        publishHelpdesk(session, helpdeskId, suffix);

        String workflowId = createWorkflow(session, helpdeskId, suffix);
        saveDraft(session, workflowId, suffix);
        String versionId = publishWorkflow(session, workflowId);

        MvcResult result = mockMvc.perform(post("/api/v1/cases")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "solicitante": "Servidor Público",
                                  "equipamento": "Notebook 001",
                                  "descricao": "Não consigo acessar o sistema",
                                  "operationalSystemId": "%s",
                                  "workflowDefinitionId": "%s"
                                }
                                """.formatted(helpdeskId, workflowId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.operationalSystemId").value(helpdeskId))
                .andExpect(jsonPath("$.workflowDefinitionId").value(workflowId))
                .andExpect(jsonPath("$.workflowVersionId").value(versionId))
                .andExpect(jsonPath("$.status").value("Aberto"))
                .andReturn();

        String caseId = JsonPath.read(result.getResponse().getContentAsString(), "$.id");
        assertThat(caseId).startsWith("case");

        mockMvc.perform(get("/api/v1/cases").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(caseId))
                .andExpect(jsonPath("$[0].operationalSystemId").value(helpdeskId));
    }

    @Test
    void incompleteHelpdeskCannotBeValidatedOrPublished() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession session = register(suffix);
        String helpdeskId = createHelpdesk(session, suffix);

        mockMvc.perform(put("/api/v1/operational-systems/{id}", helpdeskId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Helpdesk %s",
                                  "code": "helpdesk-%s",
                                  "description": "",
                                  "purpose": "",
                                  "status": "Publicado"
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("HELPDESK_INCOMPLETE"));
    }

    @Test
    void ticketFromAnotherOrganizationIsNotVisibleOrAccepted() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession owner = register(suffix);
        String helpdeskId = createHelpdesk(owner, suffix);

        MockHttpSession demoAdmin = login("admin@opintel.local", "OpIntel@123");
        mockMvc.perform(post("/api/v1/cases")
                        .session(demoAdmin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "solicitante": "Intruso",
                                  "operationalSystemId": "%s",
                                  "workflowDefinitionId": "wf-spprev-demo"
                                }
                                """.formatted(helpdeskId)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("SYSTEM_NOT_FOUND"));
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
                .andExpect(jsonPath("$.user.organizationName").value("Organização " + suffix))
                .andExpect(jsonPath("$.user.roles[0]").value("OWNER"))
                .andExpect(jsonPath("$.user.permissions").isNotEmpty())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    private String createHelpdesk(MockHttpSession session, String suffix) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/operational-systems")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Helpdesk %s",
                                  "code": "helpdesk-%s",
                                  "description": "Sistema operacional de teste",
                                  "purpose": "Atendimento de teste"
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("Rascunho"))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private void publishHelpdesk(MockHttpSession session, String helpdeskId, String suffix) throws Exception {
        mockMvc.perform(put("/api/v1/operational-systems/{id}", helpdeskId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Helpdesk %s",
                                  "code": "helpdesk-%s",
                                  "description": "Sistema operacional de teste",
                                  "purpose": "Atendimento de teste",
                                  "status": "Publicado"
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Publicado"));
    }

    private String createWorkflow(MockHttpSession session, String helpdeskId, String suffix) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/workflows")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Fluxo %s",
                                  "category": "Atendimento",
                                  "description": "Fluxo do Helpdesk",
                                  "owner": "QA",
                                  "sla": 24,
                                  "operationalSystemId": "%s"
                                }
                                """.formatted(suffix, helpdeskId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.definition.operationalSystemId").value(helpdeskId))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.definition.id");
    }

    private void saveDraft(MockHttpSession session, String workflowId, String suffix) throws Exception {
        mockMvc.perform(put("/api/v1/workflows/{id}/draft", workflowId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Fluxo %s",
                                  "category": "Atendimento",
                                  "description": "Fluxo do Helpdesk",
                                  "owner": "QA",
                                  "sla": 24,
                                  "stages": [
                                    {
                                      "id": "s1",
                                      "name": "Triagem",
                                      "description": "Diagnóstico inicial",
                                      "team": "Suporte",
                                      "sla": 4,
                                      "approval": false,
                                      "evidence": false,
                                      "checklist": ["confirmar dados"],
                                      "type": "Atendimento"
                                    },
                                    {
                                      "id": "s2",
                                      "name": "Execução",
                                      "description": "Executar o atendimento",
                                      "team": "Suporte",
                                      "sla": 8,
                                      "approval": false,
                                      "evidence": true,
                                      "checklist": ["anexar evidência"],
                                      "type": "Execução"
                                    }
                                  ],
                                  "transitions": [
                                    {
                                      "id": "t1",
                                      "sourceStageId": "s1",
                                      "targetStageId": "s2",
                                      "conditionType": "FIELD_EQUALS",
                                      "conditionField": "status",
                                      "conditionOperator": "EQ",
                                      "conditionValue": "validado",
                                      "requiredEvidence": false,
                                      "requiredApprovals": [],
                                      "requiredDependencies": [],
                                      "mandatoryChecklist": []
                                    }
                                  ]
                                }
                                """.formatted(suffix)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.version.status").value("Rascunho"))
                .andExpect(jsonPath("$.version.stages.length()").value(2));
    }

    private String publishWorkflow(MockHttpSession session, String workflowId) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/workflows/{id}/publish", workflowId).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Publicado"))
                .andExpect(jsonPath("$.versionNumber").value(1))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private MockHttpSession login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    private String uniqueSuffix() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }
}
