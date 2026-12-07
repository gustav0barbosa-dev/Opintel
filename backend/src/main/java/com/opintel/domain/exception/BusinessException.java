package com.opintel.domain.exception;

/**
 * Exceção de regra de negócio. O código estável é exposto na API para que o
 * frontend possa reagir sem depender do texto da mensagem.
 */
public class BusinessException extends RuntimeException {

    private final String code;

    public BusinessException(String code, String message) {
        super(message);
        this.code = code;
    }

    public BusinessException(String code, String message, Throwable cause) {
        super(message, cause);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
