package com.opintel.api;

import com.opintel.api.dto.TeamDtos;
import com.opintel.application.TeamService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Equipes da organização ativa.
 */
@RestController
@RequestMapping("/api/v1/teams")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('teams:read')")
    public List<TeamDtos.TeamView> list() {
        return teamService.list();
    }

    @PostMapping
    @PreAuthorize("hasAuthority('teams:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public TeamDtos.TeamView create(@Valid @RequestBody TeamDtos.TeamRequest request) {
        return teamService.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('teams:write')")
    public TeamDtos.TeamView update(@PathVariable String id,
                                    @Valid @RequestBody TeamDtos.TeamRequest request) {
        return teamService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('teams:write')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        teamService.delete(id);
    }
}
