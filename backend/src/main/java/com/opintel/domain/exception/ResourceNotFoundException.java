package com.opintel.domain.exception;

/**
 * Recurso não encontrado ou fora do escopo da organização ativa.
 */
public class ResourceNotFoundException extends BusinessException {

    public static final String DEFAULT_CODE = "RESOURCE_NOT_FOUND";

    public ResourceNotFoundException(String message) {
        super(DEFAULT_CODE, message);
    }

    public ResourceNotFoundException(String code, String message) {
        super(code, message);
    }
}
