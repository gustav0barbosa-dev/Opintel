/**
 * Contratos de entrada e saída da API.
 *
 * <p>DTOs usam records, Bean Validation e nomes explícitos. Entidades JPA não
 * são serializadas diretamente para evitar acoplamento e exposição de campos
 * internos (por exemplo, {@code organizationId} manipulável pelo cliente).</p>
 */
package com.opintel.api.dto;
