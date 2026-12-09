# Arquitetura do Backend

## Stack

- Java 21 (compilado com `release 21`)
- Spring Boot 4.2 / Spring Framework 7
- Spring Web MVC
- Spring Data JPA + Hibernate
- Bean Validation
- Spring Security
- Flyway
- PostgreSQL 16 (H2 em modo PostgreSQL nos testes)
- springdoc-openapi
- Maven Wrapper

## Pacote raiz

O pacote canônico é `com.opintel`. Não usar `com.opintel.opintel`.

```text
backend/src/main/java/com/opintel/
├── OpintelApplication.java
├── api/                    # entrada HTTP
│   ├── HealthController.java
│   ├── dto/                # contratos de entrada/saída
│   └── error/              # ApiError e GlobalExceptionHandler
├── application/            # serviços e casos de uso (limites transacionais)
├── domain/                 # entidades JPA e exceções de domínio
│   └── exception/
└── infrastructure/
    ├── config/             # segurança, CORS, OpenAPI, auditoria, request id
    └── persistence/        # repositórios Spring Data
```

**Regras de dependência**

- Controllers não acessam repositórios diretamente.
- Entidades JPA não são serializadas; a API usa DTOs em `api/dto`.
- Serviços de escrita são `@Transactional`; consultas usam
  `@Transactional(readOnly = true)`.
- Operações sensíveis registram evento de auditoria.

## Entidades de domínio

| Entidade | Tabela | Papel |
|----------|--------|-------|
| `Organization` | `organizations` | tenant / empresa |
| `WorkflowDefinition` | `workflow_definitions` | definição configurável do fluxo |
| `WorkflowVersion` | `workflow_versions` | versão publicada e imutável |
| `WorkflowStage` | `workflow_stages` | etapa de uma versão |
| `WorkflowTransition` | `workflow_transitions` | transição com condição estruturada |
| `WorkflowInstance` | `workflow_instances` | execução de um fluxo para um caso |
| `Case` | `cases` | caso/ticket (termo de UI) |
| `Request` | `requests` | solicitação gerencial |
| `Task` | `tasks` | tarefa atribuída |
| `ExternalDependency` | `external_dependencies` | dependência externa |
| `Approval` | `approvals` | aprovação/rejeição |
| `EventoDominio` | `domain_events` | evento de negócio |
| `EventoAuditoria` | `audit_events` | evento técnico de compliance |

`BaseEntity` concentra `id`, `organizationId` e os campos de auditoria/exclusão
lógica. `Organization` é a raiz do tenant e não estende `BaseEntity`.

## Princípios

1. **Isolamento multiempresa**: `organization_id` é obrigatório em todas as
   entidades de negócio. O backend aplica o filtro; nunca confiar no frontend.
2. **Versionamento imutável**: `WorkflowVersion` publicada não é alterada.
   Mudanças geram novo rascunho e nova versão.
3. **Estado enxuto**: `WorkflowInstance` guarda estado e referências leves;
   tasks, approvals, dependências e eventos são consultados em repositórios
   próprios.
4. **Condições estruturadas**: `WorkflowTransition` usa `conditionType`,
   `conditionField`, `conditionOperator` e `conditionValue`.
5. **Códigos estáveis**: estados são Strings com códigos estáveis; a tradução
   para português acontece na UI.

## Persistência e migrações

- **Flyway é a única fonte de evolução do esquema.**
- Hibernate usa `spring.jpa.hibernate.ddl-auto=validate` em todos os perfis.
- Cada alteração estrutural entra em uma nova migração; migrações aplicadas não
  são editadas.
- O perfil `test` usa H2 em `MODE=PostgreSQL` e aplica as mesmas migrações.
- Colunas JSON usam `VARCHAR(1000000)` em vez de `TEXT` para manter o mesmo tipo
  JDBC em PostgreSQL e H2, permitindo a validação do Hibernate.
- `@Lob` não é usado em `String`: ele muda o tipo JDBC e quebra a validação.

Migrações atuais:

| Versão | Conteúdo |
|--------|----------|
| `V1__initial_schema.sql` | tabelas base do modelo V4 |
| `V2__constraints_audit_and_indexes.sql` | auditoria, exclusão lógica, FKs, constraints e índices |
| `V3__seed_initial_data.sql` | organização `org-demo` e workflow SPPREV de demonstração |
| `V4__structural_registrations.sql` | organizações, usuários, papéis, permissões, equipes, categorias e prioridades |
| `V5__create_helpdesk_catalogs.sql` | catálogos Helpdesk configuráveis por organização |
| `V6__onboarding_and_tenant_foundation.sql` | áreas, sistemas Helpdesk, permissões técnicas e unicidade global de e-mail |
| `V7__helpdesk_workflow_and_case_links.sql` | vínculo Helpdesk ↔ workflow ↔ ticket e permissões `cases:read`/`cases:write` |

## Configuração

`backend/src/main/resources/application.yml` concentra o padrão. Perfis:

| Perfil | Uso | Particularidades |
|--------|-----|------------------|
| `dev` | desenvolvimento local | `baseline-on-migrate=true`, logs DEBUG, Swagger habilitado |
| `test` | testes automatizados | H2 + Flyway + `validate`, Swagger desabilitado |
| `prod` | produção | sem defaults sensíveis, Flyway sem baseline, Swagger desligado por padrão |

Principais variáveis:

- `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`: conexão PostgreSQL. Nenhuma
  credencial é versionada; `dev` tem apenas padrões locais e `prod` falha rápido
  sem as três variáveis.
- `DB_POOL_MAX_SIZE`, `DB_POOL_MIN_IDLE`: pool Hikari.
- `SERVER_PORT`: porta HTTP (padrão 8080).
- `TIMELINE_SCALE`: escala temporal (padrão 60; 1s real = 1min simulado).
- `CORS_ALLOWED_ORIGINS`: origens do frontend.
- `LOG_LEVEL_APP`: nível de log da aplicação.
- `OPENAPI_ENABLED`: habilita Swagger no perfil `prod`.

> `FLYWAY_ENABLED` não existe mais. O Flyway está sempre habilitado; o que muda
> por perfil é `baseline-on-migrate`.

## Segurança

- `/api/v1/health`, `/api/v1/auth/login`, `/api/v1/auth/register`,
  `/actuator/health`, `/v3/api-docs/**`, `/swagger-ui/**` e `/swagger-ui.html`
  são públicos.
- Qualquer outra rota exige autenticação por cookie de sessão (HttpOnly).
- Erros de autenticação/autorização seguem o mesmo contrato `ApiError`
  (`UNAUTHORIZED` 401, `ACCESS_DENIED` 403).
- CORS é configurável por ambiente. O frontend usa um cliente HTTP único com
  `credentials: 'include'`.
- O usuário padrão gerado pelo Spring Security está desabilitado; o cadastro
  (`POST /auth/register`) cria organização, usuário e papel `OWNER` e já abre a
  sessão.
- `CurrentUserService` é a única fonte confiável da organização ativa; nenhum
  DTO aceita `organizationId` do cliente.
- Bean Validation e autorização são aplicados no backend; a UI é apenas
  conveniência.

## Erros da API

Formato único:

```json
{
  "timestamp": "2026-01-01T12:00:00Z",
  "status": 422,
  "error": "Unprocessable Entity",
  "code": "INVALID_STATE",
  "message": "Transição inválida.",
  "path": "/api/v1/cases/CASE-1/transition",
  "fieldErrors": []
}
```

- Validação: 400 com `VALIDATION_ERROR` e `fieldErrors`.
- Recurso inexistente: 404.
- Conflito de estado: 409.
- Regra de negócio: 422.
- Erro inesperado: 500 sem stack trace, registrado no log.

## Observabilidade

- `RequestIdFilter` gera/propaga `X-Request-Id` e coloca o valor no MDC.
- O padrão de log inclui o `requestId`.
- `GET /api/v1/health` retorna `status`, `application`, `version` e `timestamp`.
- OpenAPI documenta os endpoints e já prevê `bearerAuth` para a Fase 1.

## Testes

- `OpintelApplicationTests`: contexto, migrações e seed.
- `HealthControllerTest`: health público e 401 padronizado em rota protegida.
- `ApiErrorHandlingTest`: contrato de erros 400/404/409/422/500.
- `AuthFlowTest`: login, `/auth/me` e logout por sessão.
- `WorkflowPublishingTest`: rascunho → snapshot → versão publicada imutável.
- `TenantTicketFlowTest`: cadastro → Helpdesk → workflow publicado → ticket na
  mesma organização, bloqueio de Helpdesk incompleto e isolamento entre
  organizações.

```bash
cd backend
./mvnw verify
```

## Decisões técnicas relevantes

- **Jackson 3** (`tools.jackson.databind.ObjectMapper`) é o padrão do Spring
  Boot 4.2. Não reintroduzir `com.fasterxml.jackson.databind.ObjectMapper`.
- `spring.jackson.serialization.write-dates-as-timestamps` não é válido no
  Jackson 3; use as configurações suportadas.
- `@WebMvcTest` fica em `org.springframework.boot.webmvc.test.autoconfigure` e o
  controlador de teste precisa de `@Import`.
