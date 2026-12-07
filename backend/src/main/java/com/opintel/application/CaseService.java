package com.opintel.application;

import com.opintel.domain.Area;
import com.opintel.domain.Case;
import com.opintel.domain.Task;
import com.opintel.domain.WorkflowInstance;
import com.opintel.domain.WorkflowVersion;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.AreaRepository;
import com.opintel.infrastructure.persistence.CaseRepository;
import com.opintel.infrastructure.persistence.TaskRepository;
import com.opintel.infrastructure.persistence.WorkflowInstanceRepository;
import com.opintel.infrastructure.persistence.WorkflowVersionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CaseService {

    private final CaseRepository caseRepository;
    private final WorkflowInstanceRepository workflowInstanceRepository;
    private final WorkflowVersionRepository versionRepository;
    private final TaskRepository taskRepository;
    private final AreaRepository areaRepository;
    private final EntityManager entityManager;

    public CaseService(CaseRepository caseRepository,
                       WorkflowInstanceRepository workflowInstanceRepository,
                       WorkflowVersionRepository versionRepository,
                       TaskRepository taskRepository,
                       AreaRepository areaRepository,
                       EntityManager entityManager) {
        this.caseRepository = caseRepository;
        this.workflowInstanceRepository = workflowInstanceRepository;
        this.versionRepository = versionRepository;
        this.taskRepository = taskRepository;
        this.areaRepository = areaRepository;
        this.entityManager = entityManager;
    }

    /**
     * Cria um ticket (Case) com início de workflow e tarefas iniciais.
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Case createTicket(String solicitante, String equipamento,
                             String descricao, String tipoTicket,
                             String categoria, String prioridade,
                             String status, String areaId) {

        String orgId = "org-demo"; // Em produção: viria do CurrentUserService

        // 1. Validar tipos/categorias/prioridades/status nos catálogos
        // (validação simplificada - em produção consultar catálogos organizacionais)
        if (tipoTicket == null || tipoTicket.isBlank()) {
            throw new BusinessException("INVALID_TICKET_TYPE", "Tipo de ticket é obrigatório.");
        }
        if (status == null || status.isBlank()) {
            throw new BusinessException("INVALID_TICKET_STATUS", "Status de ticket é obrigatório.");
        }

        // 2. Verificar se a área existe (se informada)
        Area area = null;
        if (areaId != null && !areaId.isBlank()) {
            area = areaRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(areaId, orgId)
                    .orElseThrow(() -> new ResourceNotFoundException("AREA_NOT_FOUND", "Área não encontrada."));
        }

        // 3. Criar o Case (ticket)
        Case ticket = new Case();
        ticket.setSolicitante(solicitante);
        ticket.setEquipamento(equipamento);
        ticket.setDescricao(descricao);
        // Prioridade e status vêm dos catálogos - aqui usamos valores string simples
        ticket.setPrioridade(prioridade);
        ticket.setStatus(status);
        ticket.setCategoria(categoria);
        ticket.setArea(area);
        ticket.setOrganizationId(orgId);
        ticket.setDataCriacao(Instant.now());
        ticket.setReworkCount(0);

        ticket = caseRepository.save(ticket);

        // 2. Identificar workflow adequado (simplificado)
        String workflowDefId = "workflow-manutencao"; // definição de workflow
        String workflowVersionId = findLatestPublishedVersion(workflowDefId);
        if (workflowVersionId == null) {
            throw new BusinessException("NO_PUBLISHED_VERSION", "Nenhuma versão publicada do workflow encontrado.");
        }

        // 3. Criar WorkflowInstance vinculado ao Case
        WorkflowInstance workflowInstance = new WorkflowInstance();
        workflowInstance.setWorkflowDefinitionId(workflowDefId);
        workflowInstance.setWorkflowVersionId(workflowVersionId);
        workflowInstance.setCaseId(ticket.getId());
        workflowInstance.setCurrentStageId("stg-inicial");
        workflowInstance.setStartedAt(Instant.now());
        workflowInstance.setStatus("Aberto");
        workflowInstance.setOrganizationId(orgId);
        workflowInstance.setPausedMs(0L);

        workflowInstance = workflowInstanceRepository.save(workflowInstance);

        // 3. Gerar tarefa inicial
        Task initialTask = new Task();
        initialTask.setCaseId(ticket.getId());
        initialTask.setWorkflowVersionId(workflowInstance.getWorkflowVersionId());
        initialTask.setWorkflowStageId("stg-diagnostico");
        initialTask.setAssignedTo(""); // será atribuído posteriormente
        initialTask.setStatus("Pending");
        initialTask.setPriority(3); // Média
        initialTask.setDescription("Diagnóstico inicial do problema");
        initialTask.setChecklistJson("[]");
        initialTask.setBlockersJson("[]");
        initialTask.setEvidenceName(null);
        initialTask.setEvidenceSize(null);
        initialTask.setEvidenceType(null);
        initialTask.setEvidenceAt(null);
        initialTask.setStartedAt(Instant.now());
        initialTask.setCompletedAt(null);

        taskRepository.save(initialTask);

        // 4. Atualizar o Case com o workflowVersionId
        ticket.setWorkflowVersionId(workflowInstance.getWorkflowVersionId());
        ticket.setWorkflowStageId(initialTask.getWorkflowStageId());
        caseRepository.save(ticket);

        return ticket;
    }

    private String findLatestPublishedVersion(String workflowDefId) {
        return versionRepository.findFirstByWorkflowDefinitionIdAndOrganizationIdAndStatusAndDeletedAtIsNullOrderByVersionNumberDesc(
                workflowDefId, "org-demo", "Publicado")
                .map(WorkflowVersion::getId)
                .orElse(null);
    }
}