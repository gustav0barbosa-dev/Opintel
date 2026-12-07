package com.opintel.api.error;

import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import jakarta.validation.constraints.Min;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ApiErrorHandlingTest.TestController.class)
@Import(ApiErrorHandlingTest.TestController.class)
@AutoConfigureMockMvc(addFilters = false)
class ApiErrorHandlingTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void resourceNotFoundReturns404WithStableCode() throws Exception {
        mockMvc.perform(get("/test/not-found"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.code").value("CASE_NOT_FOUND"))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.path").value("/test/not-found"));
    }

    @Test
    void conflictReturns409() throws Exception {
        mockMvc.perform(get("/test/conflict"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("WORKFLOW_PUBLISHED"));
    }

    @Test
    void businessExceptionReturns422() throws Exception {
        mockMvc.perform(get("/test/business"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("INVALID_STATE"));
    }

    @Test
    void invalidParameterReturns400WithFieldErrors() throws Exception {
        mockMvc.perform(get("/test/validation").param("quantidade", "0"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors[0].message").exists());
    }

    @Test
    void unexpectedErrorReturns500WithoutStackTrace() throws Exception {
        mockMvc.perform(get("/test/boom"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
                .andExpect(jsonPath("$.message").value("Erro interno inesperado. Contate o administrador."));
    }

    @RestController
    @Validated
    static class TestController {

        @GetMapping("/test/not-found")
        void notFound() {
            throw new ResourceNotFoundException("CASE_NOT_FOUND", "Caso não encontrado.");
        }

        @GetMapping("/test/conflict")
        void conflict() {
            throw new ConflictException("WORKFLOW_PUBLISHED", "Versão publicada é imutável.");
        }

        @GetMapping("/test/business")
        void business() {
            throw new BusinessException("INVALID_STATE", "Transição inválida.");
        }

        @GetMapping("/test/validation")
        void validation(@RequestParam @Min(1) int quantidade) {
            // Método usado apenas para validar o tratamento de erros.
        }

        @GetMapping("/test/boom")
        void boom() {
            throw new IllegalStateException("falha inesperada");
        }
    }
}
