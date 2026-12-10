package com.opintel.api;

import com.jayway.jsonpath.JsonPath;
import com.opintel.domain.Case;
import com.opintel.infrastructure.persistence.CaseRepository;
import com.opintel.infrastructure.persistence.TaskRepository;
import com.opintel.infrastructure.persistence.WorkflowInstanceRepository;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Fase 1: o Helpdesk funciona sem workflow.
 *
 * <p>Um ticket pode ser aberto por um tipo de ticket sem workflow ou
 * diretamente por um Helpdesk. Nesses casos não deve existir instância de
 * workflow nem tarefa inicial, e o isolamento por organização continua
 * valendo para o tipo de ticket.</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CaseWithoutWorkflowTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CaseRepository caseRepository;

    @Autowired
    private WorkflowInstanceRepository workflowInstanceRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Test
    void ticketTypeWithoutWorkflowOpensTicketAndSkipsWorkflowArtifacts() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession session = register(suffix);
        String helpdeskId = createHelpdesk(session, suffix);
        String ticketTypeId = createTicketType(session, suffix, helpdeskId);

        MvcResult result = mockMvc.perform(post("/api/v1/cases")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "solicitante": "Servidor Público",
                                  "equipamento": "Notebook 002",
                                  "descricao": "Solicitação simples de atendimento",
                                  "ticketTypeId": "%s"
                                }
                                """.formatted(ticketTypeId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.ticketTypeId").value(ticketTypeId))
                .andExpect(jsonPath("$.operationalSystemId").value(helpdeskId))
                .andExpect(jsonPath("$.status").value("Aberto"))
                .andReturn();

        String caseId = JsonPath.read(result.getResponse().getContentAsString(), "$.id");
        Case saved = caseRepository.findById(caseId).orElseThrow();
        String organizationId = saved.getOrganizationId();

        assertThat(saved.getWorkflowDefinitionId()).isNull();
        assertThat(saved.getWorkflowVersionId()).isNull();
        assertThat(saved.getWorkflowStageId()).isNull();
        assertThat(workflowInstanceRepository.findByOrganizationId(organizationId)).isEmpty();
        assertThat(taskRepository.findByOrganizationId(organizationId)).isEmpty();

        mockMvc.perform(get("/api/v1/cases").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(caseId))
                .andExpect(jsonPath("$[0].ticketTypeId").value(ticketTypeId));
    }

    @Test
    void ticketWithoutWorkflowCanBeOpenedWithHelpdeskOnly() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession session = register(suffix);
        String helpdeskId = createHelpdesk(session, suffix);

        MvcResult result = mockMvc.perform(post("/api/v1/cases")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "solicitante": "Usuário do Helpdesk",
                                  "operationalSystemId": "%s"
                                }
                                """.formatted(helpdeskId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.operationalSystemId").value(helpdeskId))
                .andReturn();

        String caseId = JsonPath.read(result.getResponse().getContentAsString(), "$.id");
        Case saved = caseRepository.findById(caseId).orElseThrow();
        String organizationId = saved.getOrganizationId();

        assertThat(saved.getTicketTypeId()).isNull();
        assertThat(saved.getWorkflowDefinitionId()).isNull();
        assertThat(saved.getWorkflowVersionId()).isNull();
        assertThat(workflowInstanceRepository.findByOrganizationId(organizationId)).isEmpty();
        assertThat(taskRepository.findByOrganizationId(organizationId)).isEmpty();
    }

    @Test
    void ticketTypeFromAnotherOrganizationIsRejected() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession owner = register(suffix);
        String helpdeskId = createHelpdesk(owner, suffix);
        String ticketTypeId = createTicketType(owner, suffix, helpdeskId);

        MockHttpSession other = register("other-" + suffix);

        mockMvc.perform(post("/api/v1/cases")
                        .session(other)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "solicitante": "Intruso",
                                  "ticketTypeId": "%s"
                                }
                                """.formatted(ticketTypeId)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TICKET_TYPE_NOT_FOUND"));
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

    private String createHelpdesk(MockHttpSession session, String suffix) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/operational-systems")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Helpdesk %s",
                                  "code": "helpdesk-%s",
                                  "description": "Helpdesk sem workflow",
                                  "purpose": "Atendimento"
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isCreated())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String createTicketType(MockHttpSession session,
                                    String suffix,
                                    String helpdeskId) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/ticket-types")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Atendimento simples %s",
                                  "code": "atendimento-%s",
                                  "description": "Tipo sem workflow",
                                  "operationalSystemId": "%s",
                                  "active": true
                                }
                                """.formatted(suffix, suffix, helpdeskId)))
                .andExpect(status().isCreated())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String uniqueSuffix() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }
}
