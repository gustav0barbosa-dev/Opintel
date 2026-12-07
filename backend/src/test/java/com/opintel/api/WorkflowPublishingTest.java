package com.opintel.api;

import com.jayway.jsonpath.JsonPath;
import com.opintel.domain.Organization;
import com.opintel.domain.WorkflowDefinition;
import com.opintel.infrastructure.persistence.OrganizationRepository;
import com.opintel.infrastructure.persistence.WorkflowDefinitionRepository;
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
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Ciclo de vida de workflow: rascunho, publicação e imutabilidade da versão.
 *
 * <p>Também cobre autorização de publicação e isolamento por organização.</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WorkflowPublishingTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private WorkflowDefinitionRepository workflowDefinitionRepository;

    @Test
    void publishedVersionIsImmutableAndNewDraftDoesNotChangeIt() throws Exception {
        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");
        String suffix = uniqueSuffix();
        String workflowId = createWorkflow(admin, "Fluxo Imutável " + suffix);

        saveDraft(admin, workflowId, "Fluxo Imutável " + suffix, "A");

        String publishedVersionId = publish(admin, workflowId, 1);
        mockMvc.perform(get("/api/v1/workflows/{id}/versions/{versionId}", workflowId, publishedVersionId)
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Publicado"))
                .andExpect(jsonPath("$.editable").value(false))
                .andExpect(jsonPath("$.stages.length()").value(2))
                .andExpect(jsonPath("$.stages[*].name", hasItem("Triagem A")));

        // A versão publicada não aceita edição: não há rascunho.
        mockMvc.perform(put("/api/v1/workflows/{id}/draft", workflowId)
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(draftBody("Fluxo Imutável " + suffix, "EDITADO")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("NO_DRAFT"));

        // Novo rascunho copia a versão publicada e recebe o próximo número.
        mockMvc.perform(post("/api/v1/workflows/{id}/draft", workflowId).session(admin))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.version.status").value("Rascunho"))
                .andExpect(jsonPath("$.version.versionNumber").value(2))
                .andExpect(jsonPath("$.version.stages.length()").value(2));

        // Editar o rascunho não pode tocar na versão publicada.
        saveDraft(admin, workflowId, "Fluxo Imutável " + suffix, "B");

        mockMvc.perform(get("/api/v1/workflows/{id}/versions/{versionId}", workflowId, publishedVersionId)
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Publicado"))
                .andExpect(jsonPath("$.stages[*].name", hasItem("Triagem A")))
                .andExpect(jsonPath("$.stages[*].name", not(hasItem("Triagem B"))));

        // Publicar o novo rascunho cria a versão 2 sem alterar a versão 1.
        String secondVersionId = publish(admin, workflowId, 2);
        assertThat(secondVersionId).isNotEqualTo(publishedVersionId);

        mockMvc.perform(get("/api/v1/workflows/{id}", workflowId).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.definition.version").value(2))
                .andExpect(jsonPath("$.definition.status").value("Publicado"))
                .andExpect(jsonPath("$.definition.hasDraft").value(false));

        mockMvc.perform(get("/api/v1/workflows/{id}/versions/{versionId}", workflowId, publishedVersionId)
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.versionNumber").value(1))
                .andExpect(jsonPath("$.stages[*].name", hasItem("Triagem A")));
    }

    @Test
    void analystCannotPublishWorkflow() throws Exception {
        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");
        String suffix = uniqueSuffix();
        String workflowId = createWorkflow(admin, "Fluxo Publicação " + suffix);
        saveDraft(admin, workflowId, "Fluxo Publicação " + suffix, "P");

        MockHttpSession analyst = login("analista@opintel.local", "OpIntel@123");
        mockMvc.perform(post("/api/v1/workflows/{id}/publish", workflowId).session(analyst))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));

        mockMvc.perform(get("/api/v1/workflows/{id}", workflowId).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.version.status").value("Rascunho"));
    }

    @Test
    void workflowFromAnotherOrganizationIsNotVisible() throws Exception {
        String suffix = uniqueSuffix();
        Organization other = new Organization();
        other.setId("org-" + suffix);
        other.setName("Outra Organização " + suffix);
        other.setSubdomain("outra-" + suffix);
        other.setStatus("Ativo");
        other.setPlan("Pro");
        organizationRepository.save(other);

        WorkflowDefinition foreign = new WorkflowDefinition();
        foreign.setId("wf-" + suffix);
        foreign.setOrganizationId(other.getId());
        foreign.setName("Fluxo Externo " + suffix);
        foreign.setStatus("Rascunho");
        foreign.setVersion(0);
        foreign.setDirty(true);
        workflowDefinitionRepository.save(foreign);

        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");

        mockMvc.perform(get("/api/v1/workflows/{id}", foreign.getId()).session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("WORKFLOW_NOT_FOUND"));

        mockMvc.perform(get("/api/v1/workflows").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(hasItem(foreign.getId()))));
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private String createWorkflow(MockHttpSession session, String name) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/workflows")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "%s",
                                  "category": "Infraestrutura",
                                  "description": "Fluxo de teste",
                                  "owner": "QA",
                                  "sla": 24
                                }
                                """.formatted(name)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.definition.name").value(name))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.definition.id");
    }

    private void saveDraft(MockHttpSession session, String workflowId, String name, String marker) throws Exception {
        mockMvc.perform(put("/api/v1/workflows/{id}/draft", workflowId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(draftBody(name, marker)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.version.status").value("Rascunho"))
                .andExpect(jsonPath("$.version.stages.length()").value(2))
                .andExpect(jsonPath("$.version.transitions.length()").value(1));
    }

    private String publish(MockHttpSession session, String workflowId, int expectedVersion) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/workflows/{id}/publish", workflowId).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Publicado"))
                .andExpect(jsonPath("$.versionNumber").value(expectedVersion))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String draftBody(String name, String marker) {
        return """
                {
                  "name": "%s",
                  "category": "Infraestrutura",
                  "description": "Fluxo de teste",
                  "owner": "QA",
                  "sla": 24,
                  "stages": [
                    {
                      "id": "s1",
                      "name": "Triagem %s",
                      "description": "Primeira etapa",
                      "team": "Suporte",
                      "sla": 4,
                      "approval": false,
                      "evidence": false,
                      "checklist": ["confirmar dados"],
                      "type": "Atendimento"
                    },
                    {
                      "id": "s2",
                      "name": "Execução %s",
                      "description": "Segunda etapa",
                      "team": "Infraestrutura",
                      "sla": 8,
                      "approval": true,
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
                """.formatted(name, marker, marker);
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
