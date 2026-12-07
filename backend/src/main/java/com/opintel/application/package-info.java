/**
 * Camada de aplicação: serviços, casos de uso e limites transacionais.
 *
 * <p>Regras:</p>
 * <ul>
 *   <li>Serviços de escrita são anotados com {@code @Transactional}.</li>
 *   <li>Consultas usam {@code @Transactional(readOnly = true)}.</li>
 *   <li>Controllers não acessam repositórios diretamente.</li>
 *   <li>DTOs da API ficam em {@code com.opintel.api.dto}; entidades não são
 *       expostas diretamente.</li>
 *   <li>Operações sensíveis registram evento de auditoria.</li>
 * </ul>
 */
package com.opintel.application;
