package com.opintel.application;

import com.opintel.api.dto.SlaPolicyDtos;
import com.opintel.domain.Ids;
import com.opintel.domain.OperationalSystem;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.OperationalSystemRepository;
import com.opintel.infrastructure.persistence.SlaPolicyRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class SlaPolicyService {

    private final SlaPolicyRepository slaPolicyRepository;
    private final OperationalSystemRepository operationalSystemRepository;
    private final CurrentUserService currentUserService;

    public SlaPolicyService(SlaPolicyRepository slaPolicyRepository,
                            OperationalSystemRepository operationalSystemRepository,
                            CurrentUserService currentUserService) {
        this.slaPolicyRepository = slaPolicyRepository;
        this.operationalSystemRepository = operationalSystemRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<SlaPolicyDtos.SlaPolicyView> list() {
        String organizationId = currentUserService.require().organizationId();
        return slaPolicyRepository.findByOrganizationIdAndDeletedAtIsNullOrderBySortOrderAsc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    @Transactional(readOnly = true)
    public SlaPolicyDtos.SlaPolicyView get(String id) {
        String organizationId = currentUserService.require().organizationId();
        return toView(load(id, organizationId));
    }

    @Transactional
    public SlaPolicyDtos.SlaPolicyView create(SlaPolicyDtos.Request request) {
        String organizationId = currentUserService.require().organizationId();
        ensureCodeAvailable(organizationId, request.code(), null);

        // Validate that the helpdesk belongs to the organization
        if (request.operationalSystemId() != null) {
            operationalSystemRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(
                    request.operationalSystemId(), organizationId)
                    .orElseThrow(() -> new ResourceNotFoundException("SYSTEM_NOT_FOUND",
                            "O Helpdesk informado não pertence à organização."));
        }

        SlaPolicy slaPolicy = new SlaPolicy();
        slaPolicy.setId(Ids.next("slapol"));
        slaPolicy.setOrganizationId(organizationId);
        slaPolicy.setCode(request.code());
        slaPolicy.setDescription(trimToNull(request.description()));
        slaPolicy.setPauseEnabled(request.pauseEnabled());
        slaPolicy.setBusinessHoursOnly(request.businessHoursOnly());
        slaPolicy.setSlaMinutes(request.slaMinutes());
        slaPolicy.setSortOrder(request.sortOrder());
        slaPolicy.setActive(true);
        slaPolicy.setCreatedAt(java.time.Instant.now());
        slaPolicy.setUpdatedAt(java.time.Instant.now());

        return toView(slaPolicyRepository.save(slaPolicy));
    }

    @Transactional
    public SlaPolicyDtos.SlaPolicyView update(String id, SlaPolicyDtos.Request request) {
        String organizationId = currentUserService.require().organizationId();
        SlaPolicy slaPolicy = load(id, organizationId);

        ensureCodeAvailable(organizationId, request.code(), id);

        String description = trimToNull(request.description());
        slaPolicy.setDescription(description);
        slaPolicy.setPauseEnabled(request.pauseEnabled());
        slaPolicy.setBusinessHoursOnly(request.businessHoursOnly());
        slaPolicy.setSlaMinutes(request.slaMinutes());
        slaPolicy.setSortOrder(request.sortOrder());
        slaPolicy.setUpdatedAt(java.time.Instant.now());

        return toView(slaPolicyRepository.save(slaPolicy));
    }

    @Transactional
    public void delete(String id) {
        String organizationId = currentUserService.require().organizationId();
        SlaPolicy slaPolicy = load(id, organizationId);
        slaPolicy.markDeleted();
        slaPolicyRepository.save(slaPolicy);
    }

    private void ensureCodeAvailable(String organizationId, String code, String currentId) {
        String normalized = code == null ? "" : code.trim().toLowerCase();
        boolean exists = currentId == null
                ? slaPolicyRepository.existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(
                        organizationId, normalized)
                : slaPolicyRepository.existsByOrganizationIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(
                        organizationId, normalized, currentId);
        if (exists) {
            throw new ConflictException("SLA_POLICY_CODE_EXISTS",
                    "Já existe uma política SLA com este código.");
        }
    }

    private SlaPolicy load(String id, String organizationId) {
        return slaPolicyRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("SLA_POLICY_NOT_FOUND",
                        "Política SLA não encontrada."));
    }

    private SlaPolicyDtos.SlaPolicyView toView(SlaPolicy slaPolicy) {
        return new SlaPolicyDtos.SlaPolicyView(
                slaPolicy.getId(),
                slaPolicy.getCode(),
                slaPolicy.getDescription(),
                slaPolicy.isPauseEnabled(),
                slaPolicy.isBusinessHoursOnly(),
                slaPolicy.getSlaMinutes(),
                slaPolicy.getSortOrder(),
                slaPolicy.isActive(),
                slaPolicy.getCreatedAt(),
                slaPolicy.getUpdatedAt());
    }
}