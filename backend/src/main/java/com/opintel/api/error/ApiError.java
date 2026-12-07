package com.opintel.api.error;

import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.util.List;

/**
 * Formato único de erro da API.
 *
 * <p>Todos os erros retornados pelo backend seguem este contrato, inclusive
 * erros de autenticação e autorização tratados pelo Spring Security.</p>
 */
public record ApiError(
        Instant timestamp,
        int status,
        String error,
        String code,
        String message,
        String path,
        List<FieldErrorDetail> fieldErrors
) {

    public record FieldErrorDetail(String field, String message) {
    }

    public static ApiError of(HttpStatus status, String code, String message, String path) {
        return of(status, code, message, path, List.of());
    }

    public static ApiError of(HttpStatus status, String code, String message, String path,
                              List<FieldErrorDetail> fieldErrors) {
        return new ApiError(
                Instant.now(),
                status.value(),
                status.getReasonPhrase(),
                code,
                message,
                path,
                fieldErrors == null ? List.of() : List.copyOf(fieldErrors)
        );
    }
}
