package com.opintel;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Ponto de entrada da plataforma OpIntel.
 *
 * <p>O pacote raiz canônico é {@code com.opintel}. Os módulos de domínio,
 * repositórios e APIs vivem abaixo desse pacote.</p>
 */
@SpringBootApplication
public class OpintelApplication {

    public static void main(String[] args) {
        SpringApplication.run(OpintelApplication.class, args);
    }
}
