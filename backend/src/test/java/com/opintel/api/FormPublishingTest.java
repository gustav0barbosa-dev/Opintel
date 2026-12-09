package com.opintel.api;

import com.jayway.jsonpath.JsonPath;
import com.opintel.domain.FormDefinition;
import com.opintel.domain.Organization;
import com.opintel.infrastructure.persistence.FormDefinitionRepository;
import com.opintel.infrastructure.persistence.OrganizationRepository;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Ciclo de vida de formulário: rascunho, publicação e imutabilidade da versão.
 *
 * <p>Também cobre autorização de publicação, validação do schema e isolamento
 * por organização.</p>
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FormPublishingTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private FormDefinitionRepository formDefinitionRepository;

    @Test
    void publishedVersionIsImmutableAndNewDraftDoesNotChangeIt() throws Exception {
        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");
        String suffix = uniqueSuffix();
        String formId = createForm(admin, "Formulário Imutável " + suffix, "form-imutavel-" + suffix);

        saveDraft(admin, formId, "Formulário Imutável " + suffix, "form-imutavel-" + suffix, "A");

        String publishedVersionId = publish(admin, formId, 1);
        mockMvc.perform(get("/api/v1/forms/{id}/versions/{versionId}", formId, publishedVersionId)
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Publicado"))
                .andExpect(jsonPath("$.editable").value(false))
                .andExpect(jsonPath("$.fields.length()").value(2))
                .andExpect(jsonPath("$.fields[*].label", hasItem("Número do benefício A")))
                .andExpect(jsonPath("$.rules.length()").value(1));

        // A versão publicada não aceita edição: não há rascunho.
        mockMvc.perform(put("/api/v1/forms/{id}/draft", formId)
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(draftBody("Formulário Imutável " + suffix,
                                "form-imutavel-" + suffix, "EDITADO")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("NO_DRAFT"));

        // Novo rascunho copia a versão publicada e recebe o próximo número.
        mockMvc.perform(post("/api/v1/forms/{id}/draft", formId).session(admin))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.version.status").value("Rascunho"))
                .andExpect(jsonPath("$.version.versionNumber").value(2))
                .andExpect(jsonPath("$.version.fields.length()").value(2));

        // Editar o rascunho não pode tocar na versão publicada.
        saveDraft(admin, formId, "Formulário Imutável " + suffix,
                "form-imutavel-" + suffix, "B");

        mockMvc.perform(get("/api/v1/forms/{id}/versions/{versionId}", formId, publishedVersionId)
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Publicado"))
                .andExpect(jsonPath("$.fields[*].label", hasItem("Número do benefício A")))
                .andExpect(jsonPath("$.fields[*].label", not(hasItem("Número do benefício B"))));

        // Publicar o novo rascunho cria a versão 2 sem alterar a versão 1.
        String secondVersionId = publish(admin, formId, 2);
        assertThat(secondVersionId).isNotEqualTo(publishedVersionId);

        mockMvc.perform(get("/api/v1/forms/{id}", formId).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.definition.version").value(2))
                .andExpect(jsonPath("$.definition.status").value("Publicado"))
                .andExpect(jsonPath("$.definition.hasDraft").value(false));

        mockMvc.perform(get("/api/v1/forms/{id}/versions/{versionId}", formId, publishedVersionId)
                        .session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.versionNumber").value(1))
                .andExpect(jsonPath("$.fields[*].label", hasItem("Número do benefício A")));
    }

    @Test
    void selectFieldRequiresOptionsAndRulesMustReferenceKnownFields() throws Exception {
        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");
        String suffix = uniqueSuffix();
        String formId = createForm(admin, "Formulário Regras " + suffix, "form-regras-" + suffix);

        mockMvc.perform(put("/api/v1/forms/{id}/draft", formId)
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Formulário Regras %s",
                                  "code": "form-regras-%s",
                                  "description": "Teste",
                                  "fields": [
                                    {"key": "tipo", "label": "Tipo", "type": "SELECT"}
                                  ],
                                  "rules": []
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("FIELD_OPTIONS_REQUIRED"));

        mockMvc.perform(put("/api/v1/forms/{id}/draft", formId)
                        .session(admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "Formulário Regras %s",
                                  "code": "form-regras-%s",
                                  "description": "Teste",
                                  "fields": [
                                    {"key": "tipo", "label": "Tipo", "type": "TEXT"}
                                  ],
                                  "rules": [
                                    {
                                      "sourceFieldKey": "tipo",
                                      "operator": "EQUALS",
                                      "value": "x",
                                      "action": "SHOW",
                                      "targetFieldKey": "inexistente"
                                    }
                                  ]
                                }
                                """.formatted(suffix, suffix)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("UNKNOWN_RULE_FIELD"));
    }

    @Test
    void publishedFormCannotBeDeletedButDraftCan() throws Exception {
        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");
        String suffix = uniqueSuffix();

        String draftOnly = createForm(admin, "Formulário Exclusão " + suffix,
                "form-exclusao-" + suffix);
        mockMvc.perform(delete("/api/v1/forms/{id}", draftOnly).session(admin))
                .andExpect(status().isNoContent());

        String published = createForm(admin, "Formulário Publicado " + suffix,
                "form-publicado-" + suffix);
        saveDraft(admin, published, "Formulário Publicado " + suffix,
                "form-publicado-" + suffix, "P");
        publish(admin, published, 1);

        mockMvc.perform(delete("/api/v1/forms/{id}", published).session(admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("FORM_PUBLISHED"));
    }

    @Test
    void analystCannotPublishForm() throws Exception {
        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");
        String suffix = uniqueSuffix();
        String formId = createForm(admin, "Formulário Publicação " + suffix,
                "form-publicacao-" + suffix);
        saveDraft(admin, formId, "Formulário Publicação " + suffix,
                "form-publicacao-" + suffix, "P");

        MockHttpSession analyst = login("analista@opintel.local", "OpIntel@123");
        mockMvc.perform(post("/api/v1/forms/{id}/publish", formId).session(analyst))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));

        mockMvc.perform(get("/api/v1/forms/{id}", formId).session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.version.status").value("Rascunho"));
    }

    @Test
    void formFromAnotherOrganizationIsNotVisible() throws Exception {
        String suffix = uniqueSuffix();
        Organization other = new Organization();
        other.setId("org-" + suffix);
        other.setName("Outra Organização " + suffix);
        other.setSubdomain("outra-" + suffix);
        other.setStatus("Ativo");
        other.setPlan("Pro");
        organizationRepository.save(other);

        FormDefinition foreign = new FormDefinition();
        foreign.setId("form-" + suffix);
        foreign.setOrganizationId(other.getId());
        foreign.setName("Formulário Externo " + suffix);
        foreign.setCode("form-externo-" + suffix);
        foreign.setStatus("Rascunho");
        foreign.setVersion(0);
        formDefinitionRepository.save(foreign);

        MockHttpSession admin = login("admin@opintel.local", "OpIntel@123");

        mockMvc.perform(get("/api/v1/forms/{id}", foreign.getId()).session(admin))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("FORM_NOT_FOUND"));

        mockMvc.perform(get("/api/v1/forms").session(admin))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(hasItem(foreign.getId()))));
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------

    private String createForm(MockHttpSession session, String name, String code) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/forms")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "name": "%s",
                                  "code": "%s",
                                  "description": "Formulário de teste"
                                }
                                """.formatted(name, code)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.definition.name").value(name))
                .andExpect(jsonPath("$.version.status").value("Rascunho"))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.definition.id");
    }

    private void saveDraft(MockHttpSession session, String formId, String name,
                           String code, String marker) throws Exception {
        mockMvc.perform(put("/api/v1/forms/{id}/draft", formId)
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(draftBody(name, code, marker)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.version.status").value("Rascunho"))
                .andExpect(jsonPath("$.version.fields.length()").value(2))
                .andExpect(jsonPath("$.version.rules.length()").value(1));
    }

    private String publish(MockHttpSession session, String formId, int expectedVersion) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/forms/{id}/publish", formId).session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("Publicado"))
                .andExpect(jsonPath("$.versionNumber").value(expectedVersion))
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String draftBody(String name, String code, String marker) {
        return """
                {
                  "name": "%s",
                  "code": "%s",
                  "description": "Formulário de teste",
                  "fields": [
                    {
                      "id": "f1",
                      "key": "numero_beneficio",
                      "label": "Número do benefício %s",
                      "description": "Informe o número",
                      "type": "TEXT",
                      "required": true,
                      "placeholder": "000000",
                      "visible": true,
                      "editable": true,
                      "listVisible": true,
                      "filterable": false
                    },
                    {
                      "id": "f2",
                      "key": "tipo_solicitacao",
                      "label": "Tipo de solicitação",
                      "type": "SELECT",
                      "required": true,
                      "options": [
                        {"value": "acesso", "label": "Acesso"},
                        {"value": "documento", "label": "Documento"}
                      ],
                      "visible": true,
                      "editable": true,
                      "listVisible": false,
                      "filterable": true
                    }
                  ],
                  "rules": [
                    {
                      "id": "r1",
                      "sourceFieldKey": "tipo_solicitacao",
                      "operator": "EQUALS",
                      "value": "documento",
                      "action": "REQUIRED",
                      "targetFieldKey": "numero_beneficio"
                    }
                  ]
                }
                """.formatted(name, code, marker);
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
