package com.opintel.application;

import com.opintel.api.dto.FormDtos;
import com.opintel.api.dto.TicketTypeDtos;
import com.opintel.domain.Ids;
import com.opintel.domain.TicketType;
import com.opintel.domain.WorkflowDefinition;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.CategoryRepository;
import com.opintel.infrastructure.persistence.FormDefinitionRepository;
import com.opintel.infrastructure.persistence.OperationalSystemRepository;
import com.opintel.infrastructure.persistence.PriorityRepository;
import com.opintel.infrastructure.persistence.TicketTypeRepository;
import com.opintel.infrastructure.persistence.WorkflowDefinitionRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

/**
 * Tipos de ticket configuráveis por organização.
 *
 * <p>Cada tipo é a ponte entre a configuração e a operação: aponta para o
 * formulário de abertura, para um workflow com versão publicada e para os
 * valores padrão de categoria e prioridade. Todas as referências são validadas
 * dentro da organização da sessão.</p>
 */
@Service
public class TicketTypeService {

    private final TicketTypeRepository ticketTypeRepository;
    private final OperationalSystemRepository operationalSystemRepository;
    private final FormDefinitionRepository formDefinitionRepository;
    private final WorkflowDefinitionRepository workflowDefinitionRepository;
    private final CategoryRepository categoryRepository;
    private final PriorityRepository priorityRepository;
    private final CurrentUserService currentUserService;

    public TicketTypeService(TicketTypeRepository ticketTypeRepository,
                             OperationalSystemRepository operationalSystemRepository,
                             FormDefinitionRepository formDefinitionRepository,
                             WorkflowDefinitionRepository workflowDefinitionRepository,
                             CategoryRepository categoryRepository,
                             PriorityRepository priorityRepository,
                             CurrentUserService currentUserService) {
        this.ticketTypeRepository = ticketTypeRepository;
        this.operationalSystemRepository = operationalSystemRepository;
        this.formDefinitionRepository = formDefinitionRepository;
        this.workflowDefinitionRepository = workflowDefinitionRepository;
        this.categoryRepository = categoryRepository;
        this.priorityRepository = priorityRepository;
        this.currentUserService = currentUserService;
    }

    // ------------------------------------------------------------------
    // Consultas
    // ------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<TicketTypeDtos.TicketTypeView> list() {
        String organizationId = currentUserService.require().organizationId();
        return ticketTypeRepository.findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    @Transactional(readOnly = true)
    public TicketTypeDtos.TicketTypeView get(String id) {
        String organizationId = currentUserService.require().organizationId();
        return toView(load(id, organizationId));
    }

    // ------------------------------------------------------------------
    // Escrita
    // ------------------------------------------------------------------

    @Transactional
    public TicketTypeDtos.TicketTypeView create(TicketTypeDtos.Request request) {
        String organizationId = currentUserService.require().organizationId();
        ensureCodeAvailable(organizationId, request.code(), null);

        TicketType ticketType = new TicketType();
        ticketType.setId(Ids.next("ttype"));
        ticketType.setOrganizationId(organizationId);
        apply(ticketType, organizationId, request);
        ticketTypeRepository.save(ticketType);

        return toView(ticketType);
    }

    @Transactional
    public TicketTypeDtos.TicketTypeView update(String id, TicketTypeDtos.Request request) {
        String organizationId = currentUserService.require().organizationId();
        TicketType ticketType = load(id, organizationId);
        ensureCodeAvailable(organizationId, request.code(), id);

        apply(ticketType, organizationId, request);
        ticketTypeRepository.save(ticketType);

        return toView(ticketType);
    }

    @Transactional
    public void delete(String id) {
        String organizationId = currentUserService.require().organizationId();
        TicketType ticketType = load(id, organizationId);
        ticketType.markDeleted();
        ticketTypeRepository.save(ticketType);
    }

    // ------------------------------------------------------------------
    // Validação e mapeamento
    // ------------------------------------------------------------------

    private void apply(TicketType ticketType, String organizationId, TicketTypeDtos.Request request) {
        ticketType.setName(request.name().trim());
        ticketType.setCode(normalizeCode(request.code()));
        ticketType.setDescription(trimToNull(request.description()));
        ticketType.setOperationalSystemId(validateHelpdesk(organizationId,
                trimToNull(request.operationalSystemId())));
        ticketType.setFormDefinitionId(validateForm(organizationId,
                trimToNull(request.formDefinitionId())));
        ticketType.setWorkflowDefinitionId(validateWorkflow(organizationId,
                trimToNull(request.workflowDefinitionId())));
        ticketType.setDefaultCategoryId(validateCategory(organizationId,
                trimToNull(request.defaultCategoryId())));
        ticketType.setDefaultPriorityId(validatePriority(organizationId,
                trimToNull(request.defaultPriorityId())));
        ticketType.setActive(request.active());
    }

    private String validateHelpdesk(String organizationId, String id) {
        if (id == null) {
            return null;
        }
        operationalSystemRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new BusinessException("INVALID_HELPDESK_REFERENCE",
                        "O Helpdesk informado não pertence à organização."));
        return id;
    }

    private String validateForm(String organizationId, String id) {
        if (id == null) {
            return null;
        }
        FormDefinition form = formDefinitionRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new BusinessException("INVALID_FORM_REFERENCE",
                        "O formulário informado não pertence à organização."));
        // Validate that the form has a published version
        List<FormVersion> versions = versionRepository.findByFormDefinitionIdAndOrganizationIdAndDeletedAtIsNullOrderByVersionNumberDesc(
                form.getId(), organizationId);
        FormVersion published = versions.stream()
                .filter(v -> PUBLISHED.equals(v.getStatus()))
                .findFirst()
                .orElseThrow(() -> new BusinessException("FORM_NOT_PUBLISHED",
                        "O formulário precisa ter uma versão publicada para ser associado ao tipo de ticket."));
        return id;
    }

    @Transactional(readOnly = true)
    public FormDtos.VersionView getPublishedForm(String ticketTypeId) {
        String organizationId = currentUserService.require().organizationId();
        TicketType ticketType = load(ticketTypeId, organizationId);
        if (ticketType.getFormDefinitionId() == null) {
            throw new ResourceNotFoundException("FORM_NOT_ASSOCIATED",
                    "Este tipo de ticket não possui formulário associado.");
        }
        String formId = ticketType.getFormDefinitionId();
        FormDefinition form = loadDefinition(formId, organizationId);
        List<FormVersion> versions = versionsOf(form);
        FormVersion published = versions.stream()
                .filter(v -> PUBLISHED.equals(v.getStatus()))
                .findFirst()
                .orElseThrow(() -> new BusinessException("FORM_NOT_PUBLISHED",
                        "O formulário associado a este tipo de ticket não possui versão publicada."));
        return toVersionView(published);
    }

    private String validateWorkflow(String organizationId, String id) {
        if (id == null) {
            return null;
        }
        WorkflowDefinition workflow = workflowDefinitionRepository
                .findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new BusinessException("INVALID_WORKFLOW_REFERENCE",
                        "O workflow informado não pertence à organização."));
        if (workflow.getVersion() == null || workflow.getVersion() < 1) {
            throw new BusinessException("WORKFLOW_NOT_PUBLISHED",
                    "O workflow precisa ter uma versão publicada para ser associado ao tipo de ticket.");
        }
        return id;
    }

    private String validateCategory(String organizationId, String id) {
        if (id == null) {
            return null;
        }
        categoryRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new BusinessException("INVALID_CATEGORY_REFERENCE",
                        "A categoria informada não pertence à organização."));
        return id;
    }

    private String validatePriority(String organizationId, String id) {
        if (id == null) {
            return null;
        }
        priorityRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new BusinessException("INVALID_PRIORITY_REFERENCE",
                        "A prioridade informada não pertence à organização."));
        return id;
    }

    private void ensureCodeAvailable(String organizationId, String code, String currentId) {
        String normalized = normalizeCode(code);
        boolean exists = currentId == null
                ? ticketTypeRepository.existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(
                        organizationId, normalized)
                : ticketTypeRepository.existsByOrganizationIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(
                        organizationId, normalized, currentId);
        if (exists) {
            throw new ConflictException("TICKET_TYPE_CODE_EXISTS",
                    "Já existe um tipo de ticket com este código.");
        }
    }

    private TicketType load(String id, String organizationId) {
        return ticketTypeRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("TICKET_TYPE_NOT_FOUND",
                        "Tipo de ticket não encontrado."));
    }

    private TicketTypeDtos.TicketTypeView toView(TicketType ticketType) {
        return new TicketTypeDtos.TicketTypeView(
                ticketType.getId(),
                ticketType.getName(),
                ticketType.getCode(),
                ticketType.getDescription(),
                ticketType.getOperationalSystemId(),
                ticketType.getFormDefinitionId(),
                ticketType.getWorkflowDefinitionId(),
                ticketType.getDefaultCategoryId(),
                ticketType.getDefaultPriorityId(),
                ticketType.isActive(),
                ticketType.getCreatedAt(),
                ticketType.getUpdatedAt());
    }

    private String normalizeCode(String code) {
        return code == null ? "" : code.trim().toLowerCase(Locale.ROOT);
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
