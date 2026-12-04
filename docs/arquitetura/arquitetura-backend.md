# Arquitetura do Backend

## Stack

- Java 21
- Spring Boot 4.2
- Spring Web MVC
- Spring Data JPA
- Bean Validation
- Flyway (opcional no perfil local)
- PostgreSQL 16
- Maven Wrapper

## Pacote raiz

O pacote canônico é `com.opintel`. Não usar `com.opintel.opintel`.

```
backend/src/main/java/com/opintel/
├── OpintelApplication.java
├── domain/        # entidades JPA
├── repository/    # repositórios Spring Data
└── shared/        # elementos compartilhados (ex.: HealthController)
```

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

## Princípios

1. **Isolamento multiempresa**: `organization_id` é obrigatório em todas as entidades de negócio (`BaseEntity`). O backend aplica o filtro; nunca confiar no frontend.
2. **Versionamento imutável**: `WorkflowVersion` publicada não é alterada. Mudanças geram novo rascunho e nova versão.
3. **Estado enxuto**: `WorkflowInstance` guarda estado e referências leves; tasks, approvals, dependências e eventos são consultados em repositórios próprios.
4. **Condições estruturadas**: `WorkflowTransition` usa `conditionType`, `conditionField`, `conditionOperator` e `conditionValue`.
5. **Codes estáveis**: estados são Strings com códigos estáveis; a tradução para português acontece na UI.

## Configuração

`backend/src/main/resources/application.yml`:

- `DB_URL`, `DB_USER`, `DB_PASSWORD`: conexão PostgreSQL.
- `SERVER_PORT`: porta HTTP (padrão 8080).
- `FLYWAY_ENABLED`: habilita migrações versionadas (padrão `false`).
- `timeline.scale=60`: 1 segundo real = 1 minuto simulado.

## Endpoints iniciais

- `GET /api/v1/health` - health check da aplicação.

## Build

```bash
cd backend
./mvnw verify
```
