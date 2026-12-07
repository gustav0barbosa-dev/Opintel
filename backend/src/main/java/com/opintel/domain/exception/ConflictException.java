package com.opintel.domain.exception;

/**
 * Conflito com o estado atual do recurso (duplicidade, versão publicada, etc.).
 */
public class ConflictException extends BusinessException {

    public static final String DEFAULT_CODE = "CONFLICT";

    public ConflictException(String message) {
        super(DEFAULT_CODE, message);
    }

    public ConflictException(String code, String message) {
        super(code, message);
    }
}
