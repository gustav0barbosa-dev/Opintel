# Fase 6 — Tarefas e Auditoria

## Objetivo

Implementar a gestão completa de tarefas no contexto de workflows, incluindo:
- Atribuição de tarefas a usuários/equipes específicas
- Controle de status (pending → in_progress → completed)
- Registro de evidências de conclusão
- Auditoria de alterações e métricas de execução
- Monitoramento de SLA sobre tarefas em aberto

## O que foi Implementado

### Backend

1. **`TaskService.java`** — Serviço completo de gestão de tarefas:
   - `listByInstance(instanceId)` — lista todas as tarefas de uma instância de workflow
   - `get(id)` — obtém uma tarefa específica
   - `assign(id, assignedTo)` — atribui tarefa a um responsável e muda status para "In_progress"
   - `complete(id, evidence)` — marca tarefa como concluída com evidências JSON
   - `countByStatus(status, organizationId)` — conta tarefas por status
   - `countOverdue(threshold, organizationId)` — conta tarefas "In_progress" iniciadas antes do limite de tempo

2. **`TaskDtos.java`** — DTOs completos:
   - `TaskView` — visualização de tarefa (id, caseId, workflowVersionId, workflowStageId, assignedTo, status, priority, timestamps, checklist, evidência)
   - `AssignRequest` — payload para atribuição (assignedTo field)
   - `CompleteRequest` — payload para conclusão (evidence map)
   - `CountByStatusRequest` — request para contagem por status
   - `CountOverdueRequest` — request para contagem de tarefas vencidas

3. **`WorkflowController.java`** — 6 novos endpoints REST:
   - `GET /api/v1/workflows/{id}/instances/{instanceId}/tasks` — listar tarefas de uma instância (autorização `tasks:read`)
   - `GET /api/v1/workflows/{id}/instances/{instanceId}/tasks/{taskId}` — obter tarefa (autorização `tasks:read`)
   - `POST /api/v1/workflows/{id}/instances/{instanceId}/tasks/{taskId}/assign` — atribuir tarefa (autorização `tasks:write`)
   - `POST /api/v1/workflows/{id}/instances/{instanceId}/tasks/{taskId}/complete` — completar tarefa (autorização `tasks:write`)
   - `GET /api/v1/workflows/{id}/tasks/count/by-status` — contagem por status (autorização `tasks:read`)
   - `GET /api/v1/workflows/{id}/tasks/count/overdue` — contagem de tarefas vencidas (autorização `tasks:read`)

4. **Integração com WorkflowInstanceService**
   - Tarefas são criadas automaticamente quando uma instância de workflow é iniciada (via `WorkflowInstanceService.createInstance()`)
   - A atribuição e conclusão afetam o status da tarefa e podem disparar avanço automático de etapa se todas as tarefas da etapa estiverem concluídas

### Frontend

1. **`features/workflow-management/TaskPage.tsx`** — tela de gestão de tarefas:
   - Listagem de tarefas com colunas: descrição, responsável, status, prioridade, timestamps de início/conclusão, ações
   - Ação "Atribuir" — seleção de novo responsável e update de status
   - Ação "Concluir" — formulário para evidência resumida + update de status para "Completed"
   - Integração com `OrganizationAccessContext` (módulo WORKFLOW, permissão `tasks:read`/`tasks:write`)
   - Estados de loading, empty e error treatment

2. **Rota `/tasks`** em `AppRoutes.tsx`:
   - Protegida por módulo WORKFLOW e permissão `tasks:read` (listagem) e `tasks:write` (atribuição/conclusão)
   - Acesso consistente com o restanle dos endpoints backend

3. **Integração com Dashboard**
   - As métricas de `countByStatus` e `countOverdue` podem ser consumidas pelo `DashboardPage.tsx`
   - Novos KPI cards podem ser adicionados: "Tarefas em andamento", "Tarefas vencidas", "Taxa de conclusão"

### Integração com Workflow Execution

O fluxo completo de task management se integra ao ciclo de vida do workflow:

1. **Criação** — Ao iniciar um workflow instance (`POST /{id}/instances`), o `WorkflowInstanceService` cria a primeira tarefa associada à etapa inicial (se a etapa tem `approval` configurado)

2. **Atribuição** — O responsável da tarefa é definido via endpoint `POST /{id}/instances/{instanceId}/tasks/{taskId}/assign`
   - O status da tarefa muda de "Pending" para "In_progress"
   - O timestamp `startedAt` é definido

3. **Execução** — O responsável trabalha na tarefa, preenchendo evidências parciais ou completas

4. **Conclusão** — Ao completar (`POST /{id}/instances/{instanceId}/tasks/{taskId}/complete`):
   - Status muda para "Completed"
   - Timestamp `completedAt` é definido
   - Evidências são salvas como JSON
   - Verifica-se se todas as tarefas da etapa foram concluídas
   - Se sim, a instância avança automaticamente para a próxima etapa

5. **Monitoramento** — Gestores podem consumir os endpoints de contagem:
   - `GET /{id}/tasks/count/by-status` — quantas tarefas estão Pending, In_progress, Completed
   - `GET /{id}/tasks/count/overdue` — quantas tarefas estão em andamento há mais tempo que o limite configurado

### Dashboard Integration (Próximas Etapas)

Os dados desses endpoints podem ser usados para novos KPIs no dashboard:
- **"Tarefas em andamento"** — `countByStatus(status = "In_progress")`
- **"Tarefas vencidas"** — `countOverdue(threshold = now - 24h)`
- **"Taxa de conclusão"** — `countByStatus(status = "Completed") / total_tasks`
- **"Tempo médio de conclusão"** — cálculo a partir de `completedAt - startedAt` das tarefas completadas

### Sequência entre Fases

| Fase | Foco | Dependências |
|------|------|-------------|
| **Fase 3** | Formulários dinâmicos e tipos de ticket | Formulários reutilizados como evidências de tarefa |
| **Fase 4** | Helpdesk Avançado (SLA policies) | Policies usadas no `countOverdue` e no cálculo de `paused_ms` |
| **Fase 5** | Execução de Workflows | Cria a base de instâncias e tarefas |
| **Fase 6** | Tarefas e Auditoria | **Ponto atual** — completa o ciclo task <→ workflow |

### Resumo das Mudanças

| Camada | Arquivo/Componente | Responsabilidade |
|--------|-------------------|------------------|
| Backend Service | `TaskService.java` | Lógica de atribuição, conclusão e contagem de tarefas |
| Backend DTO | `TaskDtos.java` | Contratos de request/response para task management |
| Backend Controller | `WorkflowController.java` | 6 endpoints REST para task management |
| Frontend Page | `TaskPage.tsx` | UI de gestão de tarefas (listar, atribuir, concluir) |
| Frontend Route | `AppRoutes.tsx` | Rota `/tasks` com gating por módulo |
| Integração | `WorkflowInstanceService.java` | Criação automática de tarefas ao iniciar workflow |
| Documentação | `docs/desenvolvimento/fase-6-tarefas-e-auditoria.md` | Escopo e fluxo completo |

## Próximos Passos (Fase 7)

- **SLA breach alerts** — notificações automáticas quando tarefas estiverem prestes a expirar
- **Evidence upload** — suporte a anexos de arquivos (imagens, documentos) como evidência
- **Task comments/feedback** — histórico de comunicação entre responsável e atribuidor
- **Advanced reporting** — filtros por período, responsável, estágios, tipos de tarefa
- **Integração com RH/AD** — sincronização de usuários do sistema com grupos/equipes

---
**Phase 6 está em implementação.** A gestão completa de tarefas agora está disponível, fechando o ciclo do workflow do planejamento (Fases 3-5) para a execução operacional (Fase 6) e preparando o terreno para relatórios avançados (Fases 7-8).