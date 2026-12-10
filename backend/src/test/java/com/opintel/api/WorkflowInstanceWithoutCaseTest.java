package com.opintel.api;

import com.opintel.domain.Case;
import com.opintel.domain.WorkflowInstance;
import com.opintel.infrastructure.persistence.CaseRepository;
import com.opintel.infrastructure.persistence.WorkflowInstanceRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Fase 1: a execução do workflow é independente de um ticket.
 *
 * <p>Uma {@link WorkflowInstance} pode existir com {@code case_id} nulo e
 * origem MANUAL, preservando a versão publicada que a originou. Este teste
 * valida o schema e o mapeamento, base para o motor de execução da Fase 5.</p>
 */
@SpringBootTest
@ActiveProfiles("test")
class WorkflowInstanceWithoutCaseTest {

    @Autowired
    private WorkflowInstanceRepository workflowInstanceRepository;

    @Autowired
    private CaseRepository caseRepository;

    @Test
    void workflowInstanceCanExistWithoutCase() {
        WorkflowInstance instance = new WorkflowInstance();
        instance.setId("wfinst-manual-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12));
        instance.setOrganizationId("org-demo");
        instance.setWorkflowDefinitionId("wf-spprev-demo");
        instance.setWorkflowVersionId("wfv-spprev-demo-v1");
        instance.setCaseId(null);
        instance.setOriginType(WorkflowInstance.ORIGIN_MANUAL);
        instance.setOriginId(null);
        instance.setCurrentStageId("stg-spprev-abertura");
        instance.setStartedAt(Instant.now());
        instance.setStatus("Aberto");
        instance.setPausedMs(0L);

        WorkflowInstance saved = workflowInstanceRepository.saveAndFlush(instance);
        WorkflowInstance loaded = workflowInstanceRepository.findById(saved.getId()).orElseThrow();

        assertThat(loaded.getCaseId()).isNull();
        assertThat(loaded.getOriginType()).isEqualTo(WorkflowInstance.ORIGIN_MANUAL);
        assertThat(loaded.getOriginId()).isNull();
        assertThat(loaded.getWorkflowVersionId()).isEqualTo("wfv-spprev-demo-v1");
    }

    @Test
    void workflowInstanceFromCaseKeepsOriginReference() {
        Case ticket = new Case();
        ticket.setId("case-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12));
        ticket.setOrganizationId("org-demo");
        ticket.setSolicitante("Solicitante de teste");
        ticket.setStatus("Aberto");
        ticket.setPrioridade("Média");
        ticket.setDataCriacao(Instant.now());
        ticket.setReworkCount(0);
        caseRepository.saveAndFlush(ticket);

        WorkflowInstance instance = new WorkflowInstance();
        instance.setId("wfinst-case-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12));
        instance.setOrganizationId("org-demo");
        instance.setWorkflowDefinitionId("wf-spprev-demo");
        instance.setWorkflowVersionId("wfv-spprev-demo-v1");
        instance.setCaseId(ticket.getId());
        instance.setOriginType(WorkflowInstance.ORIGIN_CASE);
        instance.setOriginId(ticket.getId());
        instance.setCurrentStageId("stg-spprev-abertura");
        instance.setStartedAt(Instant.now());
        instance.setStatus("Aberto");
        instance.setPausedMs(0L);

        WorkflowInstance saved = workflowInstanceRepository.saveAndFlush(instance);
        WorkflowInstance loaded = workflowInstanceRepository.findById(saved.getId()).orElseThrow();

        assertThat(loaded.getOriginType()).isEqualTo(WorkflowInstance.ORIGIN_CASE);
        assertThat(loaded.getOriginId()).isEqualTo(loaded.getCaseId());
        assertThat(loaded.getCaseId()).isEqualTo(ticket.getId());
    }
}
