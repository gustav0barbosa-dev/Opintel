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

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Tipos de ticket: vínculos com Helpdesk, formulário, workflow publicado e
 * catálogo, além de autorização e isolamento por organização.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TicketTypeTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void createUpdateListAndDeleteTicketType() throws Exception {
        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");
        String suffix = uniqueSuffix();
        String formId = createForm(admin, suffix);
        String helpdeskId = createHelpdesk(admin, suffix);

        MvcResult created = mockMvc.perform(post("/api/v1/ticket-types")
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Solicitação de acesso %s",
                                  "code": "acesso-%s",
                                  "description": "Abertura de acesso a sistemas",
                                  "operationalSystemId": "%s",
                                  "formDefinitionId": "%s",
                                  "workflowDefinitionId": "wf-spprev-demo",
                                  "defaultCategoryId": "cat-acessos",
                                  "defaultPriorityId": "prio-alta",
                                  "active": true
                                }
                                """.formatted(suffix, suffix, helpdeskId, formId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Solicitação de acesso " + suffix))
                .andExpect(jsonPath("$.code").value("acesso-" + suffix))
                .andExpect(jsonPath("$.operationalSystemId").value(helpdeskId))
                .andExpect(jsonPath("$.formDefinitionId").value(formId))
                .andExpect(jsonPath("$.workflowDefinitionId").value("wf-spprev-demo"))
                .andExpect(jsonPath("$.defaultCategoryId").value("cat-acessos"))
                .andExpect(jsonPath("$.defaultPriorityId").value("prio-alta"))
                .andExpect(jsonPath("$.active").value(true))
                .andReturn();
        String ticketTypeId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(get("/api/v1/ticket-types").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", hasItem(ticketTypeId)));

        mockMvc.perform(put("/api/v1/ticket-types/{id}", ticketTypeId)
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Solicitação de acesso revisada %s",
                                  "code": "acesso-%s",
                                  "description": "Tipo desativado",
                                  "workflowDefinitionId": "wf-spprev-demo",
                                  "active": false
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Solicitação de acesso revisada " + suffix))
                .andExpect(jsonPath("$.active").value(false));

        mockMvc.perform(delete("/api/v1/ticket-types/{id}", ticketTypeId).session(admin))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/ticket-types/{id}", ticketTypeId).session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TICKET_TYPE_NOT_FOUND"));
    }

    @Test
    void rejectsUnpublishedWorkflowAndUnknownReferences() throws Exception {
        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");
        String suffix = uniqueSuffix();
        String formId = createForm(admin, suffix);
        String draftWorkflowId = createDraftWorkflow(admin, suffix);

        mockMvc.perform(post("/api/v1/ticket-types")
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Tipo rascunho %s",
                                  "code": "tipo-rascunho-%s",
                                  "formDefinitionId": "%s",
                                  "workflowDefinitionId": "%s",
                                  "active": true
                                }
                                """.formatted(suffix, suffix, formId, draftWorkflowId)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("WORKFLOW_NOT_PUBLISHED"));

        mockMvc.perform(post("/api/v1/ticket-types")
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Tipo formulário inválido %s",
                                  "code": "tipo-form-invalido-%s",
                                  "formDefinitionId": "form-inexistente",
                                  "workflowDefinitionId": "wf-spprev-demo",
                                  "active": true
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("INVALID_FORM_REFERENCE"));

        mockMvc.perform(post("/api/v1/ticket-types")
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Tipo categoria inválida %s",
                                  "code": "tipo-cat-invalida-%s",
                                  "workflowDefinitionId": "wf-spprev-demo",
                                  "defaultCategoryId": "cat-inexistente",
                                  "active": true
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("INVALID_CATEGORY_REFERENCE"));

        mockMvc.perform(post("/api/v1/ticket-types")
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Tipo duplicado %s",
                                  "code": "tipo-duplicado-%s",
                                  "workflowDefinitionId": "wf-spprev-demo",
                                  "active": true
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/ticket-types")
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Tipo duplicado 2 %s",
                                  "code": "tipo-duplicado-%s",
                                  "workflowDefinitionId": "wf-spprev-demo",
                                  "active": true
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("TICKET_TYPE_CODE_EXISTS"));
    }

    @Test
    void analystCanReadButCannotWriteTicketTypes() throws Exception {
        MockHttpSession analyst = login("analista@opintel.local", "OpIntel@123");

        mockMvc.perform(get("/api/v1/ticket-types").session(analyst))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/ticket-types")
                        .session(analyst)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Tipo bloqueado",
                                  "code": "tipo-bloqueado",
                                  "active": true
                                }
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));
    }

    @Test
    void ticketTypeFromAnotherOrganizationIsNotVisible() throws Exception {
        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");
        String suffix = uniqueSuffix();

        MvcResult created = mockMvc.perform(post("/api/v1/ticket-types")
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Tipo isolado %s",
                                  "code": "tipo-isolado-%s",
                                  "workflowDefinitionId": "wf-spprev-demo",
                                  "active": true
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isCreated())
                .andReturn();
        String ticketTypeId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        MockHttpSession other = register(suffix);

        mockMvc.perform(get("/api/v1/ticket-types/{id}", ticketTypeId).session(other))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TICKET_TYPE_NOT_FOUND"));

        mockMvc.perform(get("/api/v1/ticket-types").session(other))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(hasItem(ticketTypeId))));
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private String createForm(MockHttpSession session, String suffix) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/forms")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Formulário %s",
                                  "code": "form-tipo-%s",
                                  "description": "Formulário do tipo de ticket"
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isCreated())
                .andReturn();
        String formId = JsonPath.read(result.getResponse().getContentAsString(), "$.definition.id");

        mockMvc.perform(put("/api/v1/forms/{id}/draft", formId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Formulário %s",
                                  "code": "form-tipo-%s",
                                  "description": "Formulário publicado para tipo de ticket",
                                  "fields": [
                                    {
                                      "key": "solicitacao",
                                      "label": "Solicitação",
                                      "type": "TEXT",
                                      "required": true
                                    }
                                  ],
                                  "rules": []
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/forms/{id}/publish", formId).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Publicado"));

        return formId;
    }

    private String createHelpdesk(MockHttpSession session, String suffix) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/operational-systems")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Helpdesk %s",
                                  "code": "helpdesk-tipo-%s",
                                  "description": "Helpdesk do teste",
                                  "purpose": "Atendimento"
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isCreated())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String createDraftWorkflow(MockHttpSession session, String suffix) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/workflows")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Fluxo rascunho %s",
                                  "category": "Atendimento",
                                  "description": "Sem publicação",
                                  "owner": "QA",
                                  "sla": 24
                                }
                                """.formatted(suffix)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.definition.version").value(0))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.definition.id");
    }

    private MockHttpSession login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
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
