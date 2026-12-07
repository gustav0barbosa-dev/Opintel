# Configuração

Referência do que está configurado no backend e no frontend. Valores de exemplo
ficam em [`.env.example`](../../.env.example); nunca versione o `.env` real.

## 1. Perfis do backend

O perfil padrão é `dev` (`spring.profiles.default`). Em produção, defina
`SPRING_PROFILES_ACTIVE=prod`.

| Perfil | Arquivo | Uso | Observações |
|--------|---------|-----|-------------|
| `dev` | `application-dev.yml` | desenvolvimento local | `baseline-on-migrate=true`, Swagger habilitado, logs DEBUG |
| `test` | `application-test.yml` | testes automatizados | H2 em modo PostgreSQL, Swagger desabilitado, logs reduzidos |
| `prod` | `application-prod.yml` | produção | sem defaults de credenciais, Flyway sem baseline, Swagger desligado por padrão |

## 2. Variáveis do backend

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `SPRING_PROFILES_ACTIVE` | `dev` | perfil ativo |
| `DB_URL` | `jdbc:postgresql://localhost:5432/opintel` | conexão JDBC |
| `DB_USER` | `opintel` | usuário do banco |
| `DB_PASSWORD` | `opintel` | senha do banco |
| `DB_POOL_MAX_SIZE` | `10` (dev) / `20` (prod) | tamanho máximo do pool |
| `DB_POOL_MIN_IDLE` | `2` (dev) / `5` (prod) | conexões ociosas mínimas |
| `SERVER_PORT` | `8080` | porta HTTP |
| `FLYWAY_BASELINE_ON_MIGRATE` | `false` | baseline em banco local legado |
| `TIMELINE_SCALE` | `60` | 1 segundo real = 1 minuto simulado |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | origens permitidas, separadas por vírgula |
| `LOG_LEVEL_APP` | `INFO` (`DEBUG` em dev) | nível de log de `com.opintel` |
| `OPENAPI_ENABLED` | `false` | habilita Swagger no perfil `prod` |

> **`FLYWAY_ENABLED` foi removido.** O Flyway está sempre habilitado; a evolução
> do esquema é responsabilidade exclusiva das migrações.

## 3. Variáveis do frontend (Vite)

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `VITE_API_BASE_URL` | `/api/v1` | base da API; o proxy do Vite encaminha `/api` para `localhost:8080` |
| `VITE_API_DOCS_URL` | `http://localhost:8080/swagger-ui.html` | link para a documentação |
| `VITE_APP_NAME` | `OpIntel` | nome exibido |

Variáveis Vite são embutidas no build. Não coloque segredos nelas.

## 4. Banco e migrações

- PostgreSQL 15+ é o alvo; os testes usam H2 em `MODE=PostgreSQL`.
- Flyway aplica `backend/src/main/resources/db/migration` na inicialização.
- Hibernate usa `ddl-auto=validate` em todos os perfis.
- Migrações aplicadas são imutáveis; mudanças estruturais entram em nova versão.
- O perfil `dev` permite `baseline-on-migrate=true` para adotar bancos locais
  criados antes do Flyway. Em `prod` e `test`, o baseline é `false`.
- `clean` é proibido em produção (`clean-disabled: true`).

## 5. Escala temporal

```text
TIMELINE_SCALE = 60
1 segundo real = 1 minuto simulado
```

O backend expõe `timeline.scale` e o frontend exibirá os tempos convertidos
quando a execução de casos existir. A conversão não altera os instantes
persistidos: o banco continua usando timestamps reais.

## 6. Estados de referência do domínio

Os códigos abaixo são os usados hoje no esquema, no seed ou nos valores padrão
das entidades. A validação formal de cada transição será implementada nas fases
seguintes.

### Organização

- `status`: `Ativo`, `Inativo`, `Suspenso` (constraint no banco).
- `plan`: `Gratis`, `Pro`, `Enterprise` (constraint no banco).

### Workflow

- `WorkflowDefinition.status`: `Rascunho`, `Publicado`.
- `WorkflowVersion.status`: `Rascunho`, `Publicado`, `Arquivado`.

### Caso

- `Case.prioridade`: padrão `Média`.
- `Case.status`: padrão `Aberto`.
- `Case.tipoFechamento`: livre, definido pela política de encerramento.

### Tarefa

- `Task.status`: padrão `Pending`.

### Aprovação

- `Approval.status`: padrão `pending`.

### Dependência externa

- `ExternalDependency.status`: padrão `Aberta`.

### Condição de transição

- `conditionType`: `FIELD_EQUALS`, `FIELD_NOT_EQUALS`, `FIELD_GREATER_THAN`,
  `FIELD_LESS_THAN`, `CUSTOM`.

## 7. Segurança

- Rotas públicas: health, actuator health, OpenAPI e Swagger UI.
- Demais rotas: exigem autenticação (401) e podem retornar 403 quando a
  autorização for implementada.
- CORS configurável por ambiente; credenciais permitidas apenas com origens
  explícitas (não use `*` com credenciais).
- Senhas usarão BCrypt; a sessão/token entra na Fase 1.
- A autorização é feita no backend. A UI nunca é a barreira de segurança.

## 8. Referências de negócio

Os documentos abaixo descrevem regras e exceções que serão implementadas ao
longo das fases. Eles são referência, não configuração executável:

- [Regras de negócio](../requisitos/regras-de-negocio.md) — RN-01 a RN-10.
- [Fluxos excepcionais](../casos-de-uso/fluxos-excepcionais.md) — E1 a E11.
- [Caso de uso SPPREV/SIGEPREV](../casos-de-uso/caso-uso-spprev-sigeprev.md).
