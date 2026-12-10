package com.opintel.application;

import com.opintel.api.dto.AreaDtos;
import com.opintel.domain.Area;
import com.opintel.domain.Ids;
import com.opintel.domain.UserAccount;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.AreaRepository;
import com.opintel.infrastructure.persistence.TeamRepository;
import com.opintel.infrastructure.persistence.UserAccountRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Áreas / departamentos da organização ativa.
 *
 * <p>Áreas podem formar hierarquia. O vínculo com equipes é feito por
 * {@code Team.areaId} (fonte única); o vínculo com usuários usa
 * {@code area_members}. Todas as operações respeitam o isolamento por
 * organização.</p>
 */
@Service
public class AreaService {

    private static final int MAX_HIERARCHY_DEPTH = 50;

    private final AreaRepository areaRepository;
    private final TeamRepository teamRepository;
    private final UserAccountRepository userAccountRepository;
    private final CurrentUserService currentUserService;

    public AreaService(AreaRepository areaRepository,
                       TeamRepository teamRepository,
                       UserAccountRepository userAccountRepository,
                       CurrentUserService currentUserService) {
        this.areaRepository = areaRepository;
        this.teamRepository = teamRepository;
        this.userAccountRepository = userAccountRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<AreaDtos.AreaView> list() {
        String organizationId = currentUserService.require().organizationId();
        return areaRepository.findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(organizationId)
                .stream()
                .map(area -> toView(area, organizationId))
                .toList();
    }

    @Transactional
    public AreaDtos.AreaView create(AreaDtos.AreaRequest request) {
        String organizationId = currentUserService.require().organizationId();
        if (areaRepository.existsByOrganizationIdAndNameIgnoreCase(organizationId, request.name().trim())) {
            throw new ConflictException("AREA_NAME_EXISTS", "Já existe uma área com este nome.");
        }

        String parentAreaId = trimToNull(request.parentAreaId());
        validateParent(organizationId, null, parentAreaId);

        Area area = new Area();
        area.setId(Ids.next("area"));
        area.setOrganizationId(organizationId);
        apply(area, request, parentAreaId);
        area.setMembers(resolveMembers(organizationId, request.memberIds()));

        return toView(areaRepository.save(area), organizationId);
    }

    @Transactional
    public AreaDtos.AreaView update(String id, AreaDtos.AreaRequest request) {
        String organizationId = currentUserService.require().organizationId();
        Area area = load(id, organizationId);

        if (areaRepository.existsByOrganizationIdAndNameIgnoreCaseAndIdNot(
                organizationId, request.name().trim(), id)) {
            throw new ConflictException("AREA_NAME_EXISTS", "Já existe uma área com este nome.");
        }

        String parentAreaId = trimToNull(request.parentAreaId());
        validateParent(organizationId, id, parentAreaId);

        if (!request.allowChildren()
                && areaRepository.existsByOrganizationIdAndParentAreaIdAndDeletedAtIsNull(organizationId, id)) {
            throw new BusinessException("AREA_HAS_CHILDREN",
                    "Uma área com sub-áreas não pode deixar de permitir filhos.");
        }

        apply(area, request, parentAreaId);
        area.getMembers().clear();
        area.getMembers().addAll(resolveMembers(organizationId, request.memberIds()));

        return toView(areaRepository.save(area), organizationId);
    }

    @Transactional
    public void delete(String id) {
        String organizationId = currentUserService.require().organizationId();
        Area area = load(id, organizationId);

        if (areaRepository.existsByOrganizationIdAndParentAreaIdAndDeletedAtIsNull(organizationId, id)) {
            throw new BusinessException("AREA_HAS_CHILDREN",
                    "Exclua ou mova as sub-áreas antes de excluir esta área.");
        }
        if (teamRepository.existsByOrganizationIdAndAreaIdAndDeletedAtIsNull(organizationId, id)) {
            throw new BusinessException("AREA_HAS_TEAMS",
                    "Mova as equipes para outra área antes de excluir esta área.");
        }

        area.getMembers().clear();
        area.getTeams().clear();
        area.markDeleted();
        areaRepository.save(area);
    }

    private void apply(Area area, AreaDtos.AreaRequest request, String parentAreaId) {
        area.setName(request.name().trim());
        area.setDescription(trimToNull(request.description()));
        area.setStatus(request.status());
        area.setParentAreaId(parentAreaId);
        area.setAllowChildren(request.allowChildren());
    }

    private void validateParent(String organizationId, String areaId, String parentAreaId) {
        if (parentAreaId == null) {
            return;
        }
        if (parentAreaId.equals(areaId)) {
            throw new BusinessException("AREA_HIERARCHY_INVALID",
                    "Uma área não pode ser pai de si mesma.");
        }

        Area parent = load(parentAreaId, organizationId);
        if (!parent.isAllowChildren()) {
            throw new BusinessException("AREA_CANNOT_HAVE_CHILDREN",
                    "A área pai precisa permitir sub-áreas.");
        }

        Set<String> visited = new HashSet<>();
        Area current = parent;
        int depth = 0;
        while (current != null) {
            if (++depth > MAX_HIERARCHY_DEPTH) {
                throw new BusinessException("AREA_HIERARCHY_INVALID",
                        "A hierarquia de áreas excede o limite permitido.");
            }
            if (!visited.add(current.getId())) {
                throw new BusinessException("AREA_HIERARCHY_INVALID",
                        "A hierarquia de áreas contém um ciclo.");
            }
            if (areaId != null && areaId.equals(current.getId())) {
                throw new BusinessException("AREA_HIERARCHY_INVALID",
                        "A área informada como pai é descendente desta área.");
            }
            current = current.getParentAreaId() == null
                    ? null
                    : areaRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(
                            current.getParentAreaId(), organizationId).orElse(null);
        }
    }

    private Area load(String id, String organizationId) {
        return areaRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("AREA_NOT_FOUND", "Área não encontrada."));
    }

    private Set<UserAccount> resolveMembers(String organizationId, List<String> memberIds) {
        List<String> distinct = memberIds == null ? List.of() : memberIds.stream().distinct().toList();
        List<UserAccount> members = distinct.stream()
                .map(userId -> userAccountRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(
                                userId, organizationId)
                        .orElseThrow(() -> new BusinessException("INVALID_AREA_MEMBER",
                                "Um ou mais membros são inválidos para esta organização.")))
                .toList();
        return new LinkedHashSet<>(members);
    }

    private AreaDtos.AreaView toView(Area area, String organizationId) {
        List<AreaDtos.AreaMemberView> members = area.getMembers().stream()
                .filter(member -> !member.isDeleted())
                .map(member -> new AreaDtos.AreaMemberView(
                        member.getId(), member.getName(), member.getEmail()))
                .sorted((a, b) -> a.name().compareTo(b.name()))
                .toList();

        List<String> teamIds = teamRepository
                .findByOrganizationIdAndAreaIdAndDeletedAtIsNullOrderByNameAsc(organizationId, area.getId())
                .stream()
                .map(team -> team.getId())
                .toList();

        return new AreaDtos.AreaView(
                area.getId(),
                area.getName(),
                area.getDescription(),
                area.getStatus(),
                area.getParentAreaId(),
                area.isAllowChildren(),
                members,
                teamIds,
                area.getCreatedAt(),
                area.getUpdatedAt());
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
