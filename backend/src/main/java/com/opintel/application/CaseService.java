package com.opintel.application;

import com.opintel.api.dto.CaseDtos;
import com.opintel.domain.Area;
import com.opintel.domain.Case;
import com.opintel.domain.Category;
import com.opintel.domain.OperationalSystem;
import com.opintel.domain.Priority;
import com.opintel.domain.Task;
import com.opintel.domain.TicketType;
import com.opintel.domain.WorkflowDefinition;
import com.opintel.domain.WorkflowInstance;
import com.opintel.domain.WorkflowStage;
import com.opintel.domain.WorkflowVersion;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.AreaRepository;
import com.opintel.infrastructure.persistence.CaseRepository;
import com.opintel.infrastructure.persistence.CategoryRepository;
import com.opintel.infrastructure.persistence.OperationalSystemRepository;
import com.opintel.infrastructure.persistence.PriorityRepository;
import com.opintel.infrastructure.persistence.TaskRepository;
import com.opintel.infrastructure.persistence.TicketTypeRepository;
import com.opintel.infrastructure.persistence.WorkflowDefinitionRepository;
import com.opintel.infrastructure.persistence.WorkflowInstanceRepository;
import com.opintel.infrastructure.persistence.WorkflowStageRepository;
import com.opintel.infrastructure.persistence.WorkflowVersionRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;

/**
 * Abertura e consulta de tickets (casos).
 *
 * <p>O ticket nasce dentro de um Helpdesk da organização autenticada. Pode ser
 * aberto por um tipo de ticket configurado — que resolve Helpdesk, workflow,
 * categoria e prioridade — ou informando o Helpdesk diretamente. O workflow é
 * opcional: sem versão publicada o Helpdesk opera normalmente, sem instância de
 * workflow nem tarefa inicial. Nenhum identificador de organização vem do
 * cliente.</p>
 */
@Service
public class CaseService {

    private static final String PUBLISHED = "Publicado";
    private static final Set<String> CASE_STATUSES = Set.of(
            "Aberto", "Em_tríade", "Classificado", "Atribuido", "Em_execução",
            "Aguardando_acao", "Concluido", "Cancelado");

    private final CaseRepository caseRepository;
    private final WorkflowInstanceRepository workflowInstanceRepository;
    private final WorkflowVersionRepository versionRepository;
    private final WorkflowDefinitionRepository definitionRepository;
    private final WorkflowStageRepository stageRepository;
    private final TaskRepository taskRepository;
    private final AreaRepository areaRepository;
    private final CategoryRepository categoryRepository;
    private final PriorityRepository priorityRepository;
    private final OperationalSystemRepository operationalSystemRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final CurrentUserService currentUserService;

    public CaseService(CaseRepository caseRepository,
                       WorkflowInstanceRepository workflowInstanceRepository,
                       WorkflowVersionRepository versionRepository,
                       WorkflowDefinitionRepository definitionRepository,
                       WorkflowStageRepository stageRepository,
                       TaskRepository taskRepository,
                       AreaRepository areaRepository,
                       CategoryRepository categoryRepository,
                       PriorityRepository priorityRepository,
                       OperationalSystemRepository operationalSystemRepository,
                       TicketTypeRepository ticketTypeRepository,
                       CurrentUserService currentUserService) {
        this.caseRepository = caseRepository;
        this.workflowInstanceRepository = workflowInstanceRepository;
        this.versionRepository = versionRepository;
        this.definitionRepository = definitionRepository;
        this.stageRepository = stageRepository;
        this.taskRepository = taskRepository;
        this.areaRepository = areaRepository;
        this.categoryRepository = categoryRepository;
        this.priorityRepository = priorityRepository;
        this.operationalSystemRepository = operationalSystemRepository;
        this.ticketTypeRepository = ticketTypeRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<CaseDtos.CaseView> list() {
        String organizationId = currentUserService.require().organizationId();
        return caseRepository.findByOrganizationIdAndDeletedAtIsNullOrderByDataCriacaoDesc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    /**
     * Abre um ticket. O tipo de ticket, quando informado, é a fonte preferencial
     * de Helpdesk, workflow e padrões; caso contrário o Helpdesk é obrigatório.
     *
     * <p>Se houver workflow (do tipo de ticket ou informado explicitamente), a
     * versão publicada é congelada no caso e uma execução + tarefa inicial são
     * criadas. Sem workflow, o ticket é criado apenas com seu próprio ciclo de
     * vida.</p>
     */
    @Transactional
    public CaseDtos.CaseView create(CaseDtos.CreateRequest request) {
        String organizationId = currentUserService.require().organizationId();

        TicketType ticketType = resolveTicketType(organizationId, request.ticketTypeId());

        String helpdeskId = ticketType != null
                ? trimToNull(ticketType.getOperationalSystemId())
                : null;
        if (helpdeskId == null) {
            helpdeskId = trimToNull(request.operationalSystemId());
        }
        if (helpdeskId == null) {
            throw new BusinessException("HELPDESK_REQUIRED",
                    "Informe o Helpdesk ou um tipo de ticket vinculado a um Helpdesk.");
        }

        OperationalSystem helpdesk = operationalSystemRepository
                .findByIdAndOrganizationIdAndDeletedAtIsNull(helpdeskId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("SYSTEM_NOT_FOUND",
                        "Sistema Helpdesk não encontrado."));

        String workflowDefinitionId = ticketType != null
                ? trimToNull(ticketType.getWorkflowDefinitionId())
                : null;
        if (workflowDefinitionId == null) {
            workflowDefinitionId = trimToNull(request.workflowDefinitionId());
        }

        WorkflowVersion version = null;
        WorkflowStage firstStage = null;
        WorkflowDefinition definition = null;
        if (workflowDefinitionId != null) {
            definition = definitionRepository
                    .findByIdAndOrganizationIdAndDeletedAtIsNull(workflowDefinitionId, organizationId)
                    .orElseThrow(() -> new ResourceNotFoundException("WORKFLOW_NOT_FOUND",
                            "Workflow não encontrado."));

            if (definition.getOperationalSystemId() != null
                    && !definition.getOperationalSystemId().equals(helpdesk.getId())) {
                throw new BusinessException("WORKFLOW_NOT_IN_HELPDESK",
                        "O workflow publicado não pertence ao Helpdesk informado.");
            }

            version = versionRepository
                    .findFirstByWorkflowDefinitionIdAndOrganizationIdAndStatusAndDeletedAtIsNullOrderByVersionNumberDesc(
                            definition.getId(), organizationId, PUBLISHED)
                    .orElseThrow(() -> new BusinessException("NO_PUBLISHED_VERSION",
                            "O workflow não possui versão publicada."));

            List<WorkflowStage> stages = stageRepository
                    .findByWorkflowVersionIdAndOrganizationIdAndDeletedAtIsNullOrderByOrderIndexAsc(
                            version.getId(), organizationId);
            if (stages.isEmpty()) {
                throw new BusinessException("WORKFLOW_WITHOUT_STAGES",
                        "A versão publicada do workflow não possui etapas.");
            }
            firstStage = stages.get(0);
        }

        Area area = resolveArea(organizationId, request.areaId());
        String categoria = resolveCategory(organizationId, ticketType, request.categoria());
        String prioridade = resolvePriority(organizationId, ticketType, request.prioridade());
        int taskPriority = resolvePriorityLevel(organizationId, prioridade);
        String status = resolveStatus(request.status());

        Case ticket = new Case();
        ticket.setId(com.opintel.domain.Ids.next("case"));
        ticket.setOrganizationId(organizationId);
        ticket.setOperationalSystemId(helpdesk.getId());
        ticket.setTicketTypeId(ticketType == null ? null : ticketType.getId());
        ticket.setWorkflowDefinitionId(definition == null ? null : definition.getId());
        ticket.setWorkflowVersionId(version == null ? null : version.getId());
        ticket.setWorkflowStageId(firstStage == null ? null : firstStage.getId());
        ticket.setSolicitante(request.solicitante().trim());
        ticket.setEquipamento(trimToNull(request.equipamento()));
        ticket.setDescricao(trimToNull(request.descricao()));
        ticket.setCategoria(categoria);
        ticket.setPrioridade(prioridade == null ? "Média" : prioridade);
        ticket.setStatus(status);
        ticket.setArea(area);
        // Persist form answers JSON if provided
        if (request.formAnswersJson() != null) {
            ticket.setFormAnswersJson(request.formAnswersJson());
        }
        ticket.setDataCriacao(Instant.now());
        ticket.setReworkCount(0);
        ticket = caseRepository.save(ticket);

        if (definition != null) {
            WorkflowInstance instance = new WorkflowInstance();
            instance.setId(com.opintel.domain.Ids.next("wfinst"));
            instance.setOrganizationId(organizationId);
            instance.setWorkflowDefinitionId(definition.getId());
            instance.setWorkflowVersionId(version.getId());
            instance.setCaseId(ticket.getId());
            instance.setOriginType(WorkflowInstance.ORIGIN_CASE);
            instance.setOriginId(ticket.getId());
            instance.setCurrentStageId(firstStage.getId());
            instance.setStartedAt(Instant.now());
            instance.setStatus("Aberto");
            instance.setPausedMs(0L);
            workflowInstanceRepository.save(instance);

            Task initialTask = new Task();
            initialTask.setId(com.opintel.domain.Ids.next("task"));
            initialTask.setOrganizationId(organizationId);
            initialTask.setCaseId(ticket.getId());
            initialTask.setWorkflowVersionId(version.getId());
            initialTask.setWorkflowStageId(firstStage.getId());
            initialTask.setAssignedTo(null);
            initialTask.setStatus("Pending");
            initialTask.setPriority(taskPriority);
            initialTask.setDescription(firstStage.getDescription() == null
                    ? firstStage.getName() : firstStage.getDescription());
            initialTask.setChecklistJson(firstStage.getChecklistJson());
            initialTask.setBlockersJson("[]");
            initialTask.setStartedAt(Instant.now());
            taskRepository.save(initialTask);
        }

        return toView(ticket);
    }

    private TicketType resolveTicketType(String organizationId, String ticketTypeId) {
        String id = trimToNull(ticketTypeId);
        if (id == null) {
            return null;
        }
        TicketType ticketType = ticketTypeRepository
                .findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("TICKET_TYPE_NOT_FOUND",
                        "Tipo de ticket não encontrado."));
        if (!ticketType.isActive()) {
            throw new BusinessException("TICKET_TYPE_INACTIVE",
                    "O tipo de ticket informado está inativo.");
        }
        return ticketType;
    }

    private Area resolveArea(String organizationId, String areaId) {
        if (areaId == null || areaId.isBlank()) {
            return null;
        }
        return areaRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(areaId.trim(), organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("AREA_NOT_FOUND",
                        "Área não encontrada."));
    }

    /**
     * Categoria explícita tem prioridade; sem ela, o tipo de ticket pode
     * fornecer uma categoria padrão. O nome é o valor persistido no caso.
     */
    private String resolveCategory(String organizationId, TicketType ticketType, String categoria) {
        String explicit = trimToNull(categoria);
        if (explicit != null) {
            if (!categoryRepository.existsByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(
                    organizationId, explicit)) {
                throw new BusinessException("INVALID_CATEGORY",
                        "A categoria informada não pertence aos catálogos da organização.");
            }
            return explicit;
        }
        if (ticketType == null || ticketType.getDefaultCategoryId() == null) {
            return null;
        }
        return categoryRepository
                .findByIdAndOrganizationIdAndDeletedAtIsNull(
                        ticketType.getDefaultCategoryId(), organizationId)
                .map(Category::getName)
                .orElse(null);
    }

    private String resolvePriority(String organizationId, TicketType ticketType, String prioridade) {
        String explicit = trimToNull(prioridade);
        if (explicit != null) {
            return explicit;
        }
        if (ticketType == null || ticketType.getDefaultPriorityId() == null) {
            return null;
        }
        return priorityRepository
                .findByIdAndOrganizationIdAndDeletedAtIsNull(
                        ticketType.getDefaultPriorityId(), organizationId)
                .map(Priority::getName)
                .orElse(null);
    }

    private int resolvePriorityLevel(String organizationId, String prioridade) {
        if (prioridade == null || prioridade.isBlank()) {
            return 3;
        }
        Priority priority = priorityRepository
                .findByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(organizationId, prioridade.trim())
                .orElseThrow(() -> new BusinessException("INVALID_PRIORITY",
                        "A prioridade informada não pertence aos catálogos da organização."));
        return priority.getLevel() == null ? 3 : priority.getLevel();
    }

    private String resolveStatus(String status) {
        if (status == null || status.isBlank()) {
            return "Aberto";
        }
        String normalized = status.trim();
        if (!CASE_STATUSES.contains(normalized)) {
            throw new BusinessException("INVALID_CASE_STATUS", "Status de ticket inválido.");
        }
        return normalized;
    }

    private CaseDtos.CaseView toView(Case ticket) {
        return new CaseDtos.CaseView(
                ticket.getId(),
                ticket.getOperationalSystemId(),
                ticket.getTicketTypeId(),
                ticket.getWorkflowDefinitionId(),
                ticket.getWorkflowVersionId(),
                ticket.getWorkflowStageId(),
                ticket.getSolicitante(),
                ticket.getEquipamento(),
                ticket.getDescricao(),
                ticket.getCategoria(),
                ticket.getPrioridade(),
                ticket.getStatus(),
                ticket.getArea() == null ? null : ticket.getArea().getId(),
                ticket.getDataCriacao(),
                ticket.getFormAnswersJson());
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
