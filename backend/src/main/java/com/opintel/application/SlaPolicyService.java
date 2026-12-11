package com.opintel.application;

import com.opintel.api.dto.SlaPolicyDtos;
import com.opintel.domain.Ids;
import com.opintel.domain.SlaPolicy;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.OperationalSystemRepository;
import com.opintel.infrastructure.persistence.SlaPolicyRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;

@Service
public class SlaPolicyService {
    private final SlaPolicyRepository repository;
    private final OperationalSystemRepository helpdeskRepository;
    private final CurrentUserService currentUserService;

    public SlaPolicyService(SlaPolicyRepository repository,
                            OperationalSystemRepository helpdeskRepository,
                            CurrentUserService currentUserService) {
        this.repository = repository;
        this.helpdeskRepository = helpdeskRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<SlaPolicyDtos.SlaPolicyView> list(String helpdeskId) {
        String orgId = organizationId();
        requireHelpdesk(helpdeskId, orgId);
        return repository.findByOrganizationIdAndOperationalSystemIdAndDeletedAtIsNullOrderBySortOrderAsc(
                        orgId, helpdeskId)
                .stream().map(this::toView).toList();
    }

    @Transactional(readOnly = true)
    public SlaPolicyDtos.SlaPolicyView get(String helpdeskId, String id) {
        return toView(load(helpdeskId, id, organizationId()));
    }

    @Transactional
    public SlaPolicyDtos.SlaPolicyView create(String helpdeskId, SlaPolicyDtos.CreateRequest request) {
        String orgId = organizationId();
        requireHelpdesk(helpdeskId, orgId);
        String code = request.code().trim().toLowerCase();
        if (repository.existsByOrganizationIdAndOperationalSystemIdAndCodeIgnoreCaseAndDeletedAtIsNull(orgId, helpdeskId, code)) {
            throw new ConflictException("SLA_POLICY_CODE_EXISTS", "Já existe uma política SLA com este código.");
        }
        SlaPolicy policy = new SlaPolicy();
        policy.setId(Ids.next("slapol"));
        policy.setOrganizationId(orgId);
        policy.setOperationalSystemId(helpdeskId);
        policy.setCode(code);
        policy.setDescription(trimToNull(request.description()));
        policy.setPauseEnabled(request.pauseEnabled());
        policy.setBusinessHoursOnly(request.businessHoursOnly());
        policy.setSlaMinutes(request.slaMinutes());
        policy.setSortOrder(request.sortOrder());
        policy.setActive(true);
        policy.setCreatedAt(Instant.now());
        policy.setUpdatedAt(Instant.now());
        return toView(repository.save(policy));
    }

    @Transactional
    public SlaPolicyDtos.SlaPolicyView update(
            String helpdeskId, String id, SlaPolicyDtos.UpdateRequest request) {
        String orgId = organizationId();
        SlaPolicy policy = load(helpdeskId, id, orgId);
        policy.setDescription(trimToNull(request.description()));
        policy.setPauseEnabled(request.pauseEnabled());
        policy.setBusinessHoursOnly(request.businessHoursOnly());
        policy.setSlaMinutes(request.slaMinutes());
        policy.setSortOrder(request.sortOrder());
        if (request.active() != null) policy.setActive(request.active());
        policy.setUpdatedAt(Instant.now());
        return toView(repository.save(policy));
    }

    @Transactional
    public void delete(String helpdeskId, String id) {
        SlaPolicy policy = load(helpdeskId, id, organizationId());
        policy.markDeleted();
        repository.save(policy);
    }

    private SlaPolicy load(String helpdeskId, String id, String orgId) {
        return repository.findByIdAndOrganizationIdAndOperationalSystemIdAndDeletedAtIsNull(
                        id, orgId, helpdeskId)
                .orElseThrow(() -> new ResourceNotFoundException("SLA_POLICY_NOT_FOUND",
                        "Política SLA não encontrada neste Helpdesk."));
    }

    private void requireHelpdesk(String id, String orgId) {
        helpdeskRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, orgId)
                .orElseThrow(() -> new ResourceNotFoundException("HELPDESK_NOT_FOUND",
                        "Helpdesk não encontrado."));
    }

    private String organizationId() { return currentUserService.require().organizationId(); }
    private String trimToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }

    private SlaPolicyDtos.SlaPolicyView toView(SlaPolicy policy) {
        return new SlaPolicyDtos.SlaPolicyView(policy.getId(), policy.getOperationalSystemId(),
                policy.getCode(), policy.getDescription(), policy.isPauseEnabled(),
                policy.isBusinessHoursOnly(), policy.getSlaMinutes(), policy.getSortOrder(),
                policy.isActive(), policy.getCreatedAt(), policy.getUpdatedAt());
    }
}