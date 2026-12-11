package com.opintel.api;

import com.jayway.jsonpath.JsonPath;
import com.opintel.domain.Task;
import com.opintel.infrastructure.persistence.TaskRepository;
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

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StandaloneTaskTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TaskRepository taskRepository;

    @Test
    void taskCanBeCreatedAssignedAndCompletedWithoutCaseOrWorkflow() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession session = register(suffix);

        MvcResult created = mockMvc.perform(post("/api/v1/tasks")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "description": "Revisar documentação operacional",
                                  "priority": 2
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.caseId").doesNotExist())
                .andExpect(jsonPath("$.workflowInstanceId").doesNotExist())
                .andExpect(jsonPath("$.status").value("Pending"))
                .andReturn();

        String taskId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(post("/api/v1/tasks/{id}/assign", taskId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"assignedTo":"analista-%s@example.com"}
                                """.formatted(suffix)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("In_progress"));

        mockMvc.perform(post("/api/v1/tasks/{id}/complete", taskId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"evidence":{"descricao":"Documentação revisada"}}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Completed"))
                .andExpect(jsonPath("$.evidenceJson").isNotEmpty());

        Task persisted = taskRepository.findById(taskId).orElseThrow();
        assertThat(persisted.getCaseId()).isNull();
        assertThat(persisted.getWorkflowInstanceId()).isNull();
        assertThat(persisted.getStatus()).isEqualTo("Completed");
        assertThat(persisted.getEvidenceJson()).contains("Documentação revisada");
    }

    @Test
    void taskCannotBeReadAcrossOrganizations() throws Exception {
        String suffix = uniqueSuffix();
        MockHttpSession owner = register(suffix);

        MvcResult created = mockMvc.perform(post("/api/v1/tasks")
                        .session(owner)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"description":"Tarefa privada da organização"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String taskId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        MockHttpSession other = register("other-" + suffix);

        mockMvc.perform(get("/api/v1/tasks/{id}", taskId).session(other))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TASK_NOT_FOUND"));

        mockMvc.perform(get("/api/v1/tasks").session(other))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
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