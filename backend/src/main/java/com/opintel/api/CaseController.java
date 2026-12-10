package com.opintel.api;

import com.opintel.api.dto.CaseDtos;
import com.opintel.application.CaseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Tickets (casos) da organização ativa.
 *
 * <p>A abertura pode informar um tipo de ticket ou um Helpdesk. O workflow é
 * opcional: sem ele o ticket nasce e opera apenas no Helpdesk. A autorização é
 * verificada no backend; a interface não é a barreira.</p>
 */
@RestController
@RequestMapping("/api/v1/cases")
public class CaseController {

    private final CaseService caseService;

    public CaseController(CaseService caseService) {
        this.caseService = caseService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('cases:read')")
    public List<CaseDtos.CaseView> list() {
        return caseService.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAuthority('cases:write')")
    public CaseDtos.CaseView create(@Valid @RequestBody CaseDtos.CreateRequest request) {
        return caseService.create(request);
    }
}
