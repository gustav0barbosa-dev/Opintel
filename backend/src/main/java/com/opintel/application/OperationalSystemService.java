package com.opintel.application;

import com.opintel.api.dto.OperationalSystemDtos;
import com.opintel.domain.Ids;
import com.opintel.domain.OperationalSystem;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.OperationalSystemRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Criação e consulta dos sistemas Helpdesk da organização ativa.
 *
 * <p>Nenhum sistema é criado automaticamente. Todo sistema nasce em rascunho e
 * pertence exclusivamente à organização do usuário autenticado.</p>
 */
@Service
public class OperationalSystemService {

    private final OperationalSystemRepository repository;
    private final CurrentUserService currentUserService;

    public OperationalSystemService(OperationalSystemRepository repository,
                                    CurrentUserService currentUserService) {
        this.repository = repository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<OperationalSystemDtos.OperationalSystemView> list() {
        String organizationId = currentUserService.require().organizationId();
        return repository.findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    @Transactional(readOnly = true)
    public OperationalSystemDtos.OperationalSystemView get(String id) {
        String organizationId = currentUserService.require().organizationId();
        return toView(load(id, organizationId));
    }

    @Transactional
    public OperationalSystemDtos.OperationalSystemView create(OperationalSystemDtos.CreateRequest request) {
        String organizationId = currentUserService.require().organizationId();
        String code = request.code().trim().toLowerCase();

        if (repository.existsByOrganizationIdAndCodeIgnoreCaseAndDeletedAtIsNull(organizationId, code)) {
            throw new ConflictException("SYSTEM_CODE_IN_USE", "Já existe um sistema com este código.");
        }

        OperationalSystem system = new OperationalSystem();
        system.setId(Ids.next("sys"));
        system.setOrganizationId(organizationId);
        system.setName(request.name().trim());
        system.setCode(code);
        system.setDescription(trimToNull(request.description()));
        system.setPurpose(trimToNull(request.purpose()));
        system.setStatus(OperationalSystem.STATUS_DRAFT);

        return toView(repository.save(system));
    }

    @Transactional
    public OperationalSystemDtos.OperationalSystemView update(
            String id, OperationalSystemDtos.UpdateRequest request) {
        String organizationId = currentUserService.require().organizationId();
        OperationalSystem system = load(id, organizationId);
        String code = request.code().trim().toLowerCase();

        if (!system.getCode().equals(code)
                && repository.existsByOrganizationIdAndCodeIgnoreCaseAndIdNotAndDeletedAtIsNull(
                        organizationId, code, id)) {
            throw new ConflictException("SYSTEM_CODE_IN_USE", "Já existe um sistema com este código.");
        }

        String status = request.status().trim();
        validateStatus(status);

        system.setName(request.name().trim());
        system.setCode(code);
        system.setDescription(trimToNull(request.description()));
        system.setPurpose(trimToNull(request.purpose()));
        system.setStatus(status);

        // Um Helpdesk incompleto não pode ser validado nem publicado. O
        // propósito é o mínimo que diferencia um sistema operacional real de um
        // rascunho vazio; catálogos e workflow são validados na abertura de
        // tickets e na publicação do workflow.
        if ((OperationalSystem.STATUS_VALIDATED.equals(status)
                || OperationalSystem.STATUS_PUBLISHED.equals(status))
                && system.getPurpose() == null) {
            throw new BusinessException("HELPDESK_INCOMPLETE",
                    "Informe a finalidade do Helpdesk antes de validá-lo ou publicá-lo.");
        }

        return toView(repository.save(system));
    }

    private void validateStatus(String status) {
        if (!OperationalSystem.STATUS_DRAFT.equals(status)
                && !OperationalSystem.STATUS_VALIDATED.equals(status)
                && !OperationalSystem.STATUS_PUBLISHED.equals(status)
                && !OperationalSystem.STATUS_DISABLED.equals(status)) {
            throw new BusinessException("INVALID_HELPDESK_STATUS",
                    "Status inválido. Use Rascunho, Validado, Publicado ou Desativado.");
        }
    }

    private OperationalSystem load(String id, String organizationId) {
        return repository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("SYSTEM_NOT_FOUND",
                        "Sistema Helpdesk não encontrado."));
    }

    private OperationalSystemDtos.OperationalSystemView toView(OperationalSystem system) {
        return new OperationalSystemDtos.OperationalSystemView(
                system.getId(),
                system.getName(),
                system.getCode(),
                system.getDescription(),
                system.getPurpose(),
                system.getStatus(),
                system.getCreatedAt(),
                system.getUpdatedAt());
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
