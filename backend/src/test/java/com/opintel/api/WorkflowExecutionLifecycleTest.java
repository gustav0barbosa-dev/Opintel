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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import java.util.List;
import java.util.Map;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WorkflowExecutionLifecycleTest {

    private static final String WORKFLOW_ID = "wf-spprev-demo";

    @Autowired
    private MockMvc mockMvc;

    @Test
    void manualWorkflowRunsThroughConditionalStagesAndCompletesRequiredTasks() throws Exception {
        MockHttpSession session = login();

        MvcResult created = mockMvc.perform(post("/api/v1/workflows/{id}/instances", WORKFLOW_ID)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"originType":"MANUAL"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.originType").value("MANUAL"))
                .andExpect(jsonPath("$.status").value("Aberto"))
                .andExpect(jsonPath("$.currentStageId").value("stg-spprev-abertura"))
                .andReturn();
        String instanceId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        advance(session, instanceId, "Aberto")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStageId").value("stg-spprev-triagem"));

        advance(session, instanceId, "Classificado")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStageId").value("stg-spprev-execucao"));

        mockMvc.perform(post("/api/v1/workflows/{id}/instances/{instanceId}/advance", WORKFLOW_ID, instanceId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status":"Concluido"}
                                """))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("WORKFLOW_TASKS_PENDING"));

        String executionTaskId = taskIdForStage(session, instanceId, "stg-spprev-execucao");
        mockMvc.perform(post("/api/v1/workflows/{id}/instances/{instanceId}/tasks/{taskId}/complete",
                        WORKFLOW_ID, instanceId, executionTaskId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"documento":"evidencia da execução"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Completed"));

        advance(session, instanceId, "Concluido")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStageId").value("stg-spprev-encerramento"))
                .andExpect(jsonPath("$.status").value("Em andamento"));

        String approvalTaskId = taskIdForStage(session, instanceId, "stg-spprev-encerramento");
        mockMvc.perform(post("/api/v1/workflows/{id}/instances/{instanceId}/tasks/{taskId}/complete",
                        WORKFLOW_ID, instanceId, approvalTaskId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"aprovado":true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Completed"));

        mockMvc.perform(get("/api/v1/workflows/{id}/instances/{instanceId}", WORKFLOW_ID, instanceId)
                        .session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Concluído"))
                .andExpect(jsonPath("$.completedAt").isNotEmpty());
    }

    private org.springframework.test.web.servlet.ResultActions advance(
            MockHttpSession session, String instanceId, String statusValue) throws Exception {
        return mockMvc.perform(post("/api/v1/workflows/{id}/instances/{instanceId}/advance",
                        WORKFLOW_ID, instanceId)
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"" + statusValue + "\"}"));
    }

    private String taskIdForStage(MockHttpSession session, String instanceId, String stageId) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/v1/workflows/{id}/instances/{instanceId}/tasks",
                        WORKFLOW_ID, instanceId).session(session))
                .andExpect(status().isOk())
                .andReturn();
        List<Map<String, Object>> matches = JsonPath.read(
                result.getResponse().getContentAsString(),
                "$[?(@.workflowStageId == '" + stageId + "')]");
        if (matches.isEmpty()) throw new AssertionError("Nenhuma tarefa encontrada para a etapa " + stageId);
        return String.valueOf(matches.get(0).get("id"));
    }

    private MockHttpSession login() throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@opintel.local","password":"OpIntel@123"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }
}