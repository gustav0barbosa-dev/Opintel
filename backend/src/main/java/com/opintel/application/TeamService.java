package com.opintel.application;

import com.opintel.api.dto.TeamDtos;
import com.opintel.domain.Team;
import com.opintel.domain.UserAccount;
import com.opintel.domain.exception.BusinessException;
import com.opintel.domain.exception.ConflictException;
import com.opintel.domain.exception.ResourceNotFoundException;
import com.opintel.infrastructure.persistence.TeamRepository;
import com.opintel.infrastructure.persistence.UserAccountRepository;
import com.opintel.infrastructure.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Equipes da organização ativa e seus membros.
 */
@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserAccountRepository userAccountRepository;
    private final CurrentUserService currentUserService;

    public TeamService(TeamRepository teamRepository,
                       UserAccountRepository userAccountRepository,
                       CurrentUserService currentUserService) {
        this.teamRepository = teamRepository;
        this.userAccountRepository = userAccountRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional(readOnly = true)
    public List<TeamDtos.TeamView> list() {
        String organizationId = currentUserService.require().organizationId();
        return teamRepository.findByOrganizationIdAndDeletedAtIsNullOrderByNameAsc(organizationId)
                .stream()
                .map(this::toView)
                .toList();
    }

    @Transactional
    public TeamDtos.TeamView create(TeamDtos.TeamRequest request) {
        String organizationId = currentUserService.require().organizationId();
        if (teamRepository.existsByOrganizationIdAndNameIgnoreCaseAndDeletedAtIsNull(
                organizationId, request.name())) {
            throw new ConflictException("TEAM_NAME_EXISTS", "Já existe uma equipe com este nome.");
        }

        Team team = new Team();
        team.setId(com.opintel.domain.Ids.next("team"));
        team.setOrganizationId(organizationId);
        team.setName(request.name().trim());
        team.setDescription(trimToNull(request.description()));
        team.setStatus(request.status());
        team.setMembers(resolveMembers(organizationId, request.memberIds()));

        return toView(teamRepository.save(team));
    }

    @Transactional
    public TeamDtos.TeamView update(String id, TeamDtos.TeamRequest request) {
        String organizationId = currentUserService.require().organizationId();
        Team team = load(id, organizationId);
        if (teamRepository.existsByOrganizationIdAndNameIgnoreCaseAndIdNotAndDeletedAtIsNull(
                organizationId, request.name(), id)) {
            throw new ConflictException("TEAM_NAME_EXISTS", "Já existe uma equipe com este nome.");
        }

        team.setName(request.name().trim());
        team.setDescription(trimToNull(request.description()));
        team.setStatus(request.status());
        team.getMembers().clear();
        team.getMembers().addAll(resolveMembers(organizationId, request.memberIds()));

        return toView(teamRepository.save(team));
    }

    @Transactional
    public void delete(String id) {
        String organizationId = currentUserService.require().organizationId();
        Team team = load(id, organizationId);
        team.markDeleted();
        teamRepository.save(team);
    }

    private Team load(String id, String organizationId) {
        return teamRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(id, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("TEAM_NOT_FOUND", "Equipe não encontrada."));
    }

    private Set<UserAccount> resolveMembers(String organizationId, List<String> memberIds) {
        List<String> distinct = memberIds == null ? List.of() : memberIds.stream().distinct().toList();
        List<UserAccount> members = distinct.stream()
                .map(userId -> userAccountRepository.findByIdAndOrganizationIdAndDeletedAtIsNull(
                                userId, organizationId)
                        .orElseThrow(() -> new BusinessException("INVALID_TEAM_MEMBER",
                                "Um ou mais membros são inválidos para esta organização.")))
                .toList();
        return new LinkedHashSet<>(members);
    }

    private TeamDtos.TeamView toView(Team team) {
        List<TeamDtos.MemberView> members = team.getMembers().stream()
                .filter(member -> !member.isDeleted())
                .map(member -> new TeamDtos.MemberView(member.getId(), member.getName(), member.getEmail()))
                .sorted((a, b) -> a.name().compareTo(b.name()))
                .toList();
        return new TeamDtos.TeamView(
                team.getId(),
                team.getName(),
                team.getDescription(),
                team.getStatus(),
                members,
                team.getCreatedAt(),
                team.getUpdatedAt());
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
