package com.opintel;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.security.autoconfigure.UserDetailsServiceAutoConfiguration;

/**
 * Ponto de entrada da plataforma OpIntel.
 *
 * <p>O pacote raiz canônico é {@code com.opintel}. Os módulos de domínio,
 * repositórios e APIs vivem abaixo desse pacote.</p>
 *
 * <p>O usuário padrão gerado pelo Spring Security está desabilitado: a
 * autenticação real será fornecida na Fase 1. Enquanto isso, os endpoints não
 * públicos permanecem protegidos e retornam 401.</p>
 */
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class OpintelApplication {

    public static void main(String[] args) {
        SpringApplication.run(OpintelApplication.class, args);
    }
}
