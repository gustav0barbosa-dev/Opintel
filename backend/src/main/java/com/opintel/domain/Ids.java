package com.opintel.domain;

import java.util.UUID;

/**
 * Geração de identificadores legíveis com prefixo.
 *
 * <p>A chave primária é {@code VARCHAR(64)} e não usa sequência do banco
 * (ADR-002). O prefixo indica o tipo do registro e ajuda no suporte.</p>
 */
public final class Ids {

    private Ids() {
    }

    public static String next(String prefix) {
        String random = UUID.randomUUID().toString().replace("-", "").substring(0, 20);
        return prefix + "-" + random;
    }
}
