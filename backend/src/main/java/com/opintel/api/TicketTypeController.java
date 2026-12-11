package com.opintel.api;

import com.opintel.api.dto.FormDtos;
import com.opintel.api.dto.TicketTypeDtos;
import com.opintel.application.TicketTypeService;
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
 * Tipos de ticket configuráveis.
 *
 * <p>A leitura exige {@code ticket-types:read}; criar, alterar e excluir exige
 * {@code ticket-types:write}. A autorização é verificada aqui, não na
 * interface.</p>
 */
@RestController
@RequestMapping("/api/v1/ticket-types")
public class TicketTypeController {

    private final TicketTypeService ticketTypeService;

    public TicketTypeController(TicketTypeService ticketTypeService) {
        this.ticketTypeService = ticketTypeService;
    }

    @GetMapping
    @PreAuthorize("hasAuthority('ticket-types:read')")
    public List<TicketTypeDtos.TicketTypeView> list() {
        return ticketTypeService.list();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ticket-types:read')")
    public TicketTypeDtos.TicketTypeView get(@PathVariable String id) {
        return ticketTypeService.get(id);
    }

    @GetMapping("/{id}/form")
    @PreAuthorize("hasAuthority('ticket-types:read')")
    public FormDtos.VersionView getPublishedForm(@PathVariable String id) {
        return ticketTypeService.getPublishedForm(id);
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ticket-types:write')")
    @ResponseStatus(HttpStatus.CREATED)
    public TicketTypeDtos.TicketTypeView create(
            @Valid @RequestBody TicketTypeDtos.Request request) {
        return ticketTypeService.create(request);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ticket-types:write')")
    public TicketTypeDtos.TicketTypeView update(@PathVariable String id,
                                                @Valid @RequestBody TicketTypeDtos.Request request) {
        return ticketTypeService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ticket-types:write')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        ticketTypeService.delete(id);
    }
}
