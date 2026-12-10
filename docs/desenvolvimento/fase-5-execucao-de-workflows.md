# Fase 5 — Execução de Workflows

## Objetivo

Implementar a camada de execução runtime de workflows, permitindo:
- Instanciar workflows (tanto vinculados a casos quanto manualmente, sem caso)
- Avançar etapas (stages) com base em condições definidas nas transições
- Concluir tarefas (tasks) associadas às etapas
- Monitorar SLA por etapa e evidências de conclusão

## O que foi Implementado

### Backend

1. **`WorkflowInstanceService.java`** — Serviço completo de execução de workflows:
   - `createInstance(workflowDefinitionId, originType, originId)` — cria nova instância
     - Valida que o workflow tem versão publicada
     - Busca a primeira etapa da versão publicada
     - Suporta quatro tipos de origem: CASE, TASK, REQUEST, MANUAL
     - Cria tarefa inicial se a etapa exige aprovação
   - `advanceInstance(instanceId, conditionValues)` — avança para a próxima etapa
     - Busca transições da etapa atual
     - Avalia condições (`EQUALS`, `NOTEQUALS`, `CONTAINS`, `GREATER_THAN`, `LESS_THAN`) contra valores fornecidos
     - Move a instância para a etapa destino
     - Cria/atualiza tarefa para a nova etapa
   - `completeTask(instanceId, taskId, evidence)` — marca tarefa como concluída
     - Atualiza status da tarefa para "Completed" e registra evidências
     - Verifica se todas as tarefas da etapa foram concluídas e avança automaticamente
   - `evaluateCondition(transition, conditionValues)` — motor de avaliação de condições simples

2. **`WorkflowInstanceDtos.java`** — novos DTOs para execução:
   - `WorkflowInstanceView` — visualização de instância (id, workflow, versão, etapa, origem, status, timestamps)
   - `TaskView` — visualização de tarefa (id, case, workflow, stage, assignedTo, status, priority, timestamps, checklist, evidência)
   - `CreateInstanceRequest` — payload para criação de instância (workflowDefinitionId, originType, originId)
   - `AdvanceInstanceRequest` — payload para avanço (conditionValues map)
   - `CompleteTaskRequest` — payload para conclusão de tarefa (evidence map)

3. **`WorkflowController.java`** — 6 novos endpoints REST:
   - `POST /api/v1/workflows/{id}/instances` — criar instância (autorização `workflows:execute`)
   - `POST /api/v1/workflows/{id}/instances/{instanceId}/advance` — avançar etapa (autorização `workflows:execute`)
   - `POST /api/v1/workflows/{id}/instances/{instanceId}/tasks/{taskId}/complete` — completar tarefa (autorização `workflows:execute`)
   - `GET /api/v1/workflows/{id}/instances` — listar todas as instâncias (autorização `workflows:read`)
   - `GET /api/v1/workflows/{id}/instances/{instanceId}` — obter instância (autorização `workflows:read`)

4. **Injeção de `WorkflowInstanceService`** no `WorkflowController` via construtor

### Frontend

1. **`features/workflow-management/WorkflowInstancePage.tsx`** — tela de gestão de instâncias:
   - Listagem de todas as instâncias da organização
   - Filtro por status e origem
   - Formulário para criar nova instância com seleção de:
     - Definição do workflow
     - Tipo de origem (CASE, TASK, REQUEST, MANUAL)
     - ID da origem (opcional, ID do caso/tarefa/solicitação)
   - Ação "Iniciar workflow" que chama o backend
   - DataTable com colunas: iniciado em, status, origem, ID origem, etapa atual
   - Integração com `OrganizationAccessContext` (módulo WORKFLOW, permissão `workflows:execute`)

2. **Rota `/workflows/:id/instances`** em `AppRoutes.tsx`:
   - Protegida por módulo WORKFLOW e permissão `workflows:execute`
   - Sub-rota do workflow detail

### Integração com Casos/Tickets

O fluxo de criação de caso com workflow (já existente em `CaseService.java`) continua funcionando:
- Quando um `TicketType` tem `workflowDefinitionId`, ao abrir um caso o `CaseService` cria um `WorkflowInstance` com `origin_type = CASE`
- Agora também suporta instâncias manuais (`origin_type = MANUAL`) que não dependem de um caso pré-existente

### Fluxo de Execução

1. Usuário acessa `/workflows/:id/instances`
2. Clica em "Nova instância"
3. Seleciona o tipo de origem (ex.: "A partir de um Caso" ou "Manual")
4. Se não for manual, informe o ID do caso/tarefa/solicitação originadora
5. O backend cria a instância com a primeira etapa da versão publicada
6. Uma tarefa inicial é criada (se a etapa exige aprovação)
7. Usuário pode:
   - Avançar para a próxima etapa (condições avaliadas)
   - Completar a tarefa atual (marcar como concluída com evidências)
   - O sistema avança automaticamente se todas as tarefas da etapa estiverem concluídas

### Integração com SLA

As políticas SLA criadas na Fase 4 (`pause_enabled`, `business_hours_only`, `sla_minutes`) afetam o cálculo de `paused_ms` nas `WorkflowInstance`. Quando um workflow está pausado:
- Se `pause_enabled = TRUE`: tempo de pausa é computado
- Se `business_hours_only = TRUE`: apenas horário comercial conta para o prazo
- O prazo total é definido em `sla_minutes` (já existente em `WorkflowStage.sla` em horas)

## Próximos Passos (Fase 6)

- **Task Assignment UI** — interface para atribuir tarefas a usuários/equipes específicas
- **Transition Condition Validation** — expansão do motor de condições com mais operadores e tipos de campo
- **SLA Breach Alerts** — notificações quando instâncias estiverem prestes a expirar o SLA
- **Evidence Management** — interface rica para upload/attach de arquivos como evidência
- **Workflow Reporting** — dashboards com métricas de tempo médio por etapa, taxa de conclusão, SLA compliance
- **Version Comparison** — diff visual entre versões de workflow (etapas/transições adicionadas/removidas)

## Resumo das Mudanças

| Camada | Arquivo/Componente | Responsabilidade |
|--------|-------------------|------------------|
| Backend Service | `WorkflowInstanceService.java` | Lógica de criação, avanço e conclusão de instâncias |
| Backend DTO | `WorkflowInstanceDtos.java` | Contratos de request/response para execução |
| Backend Controller | `WorkflowController.java` | Endpoints API `/instances` |
| Frontend Page | `WorkflowInstancePage.tsx` | UI de gestão de instâncias |
| Frontend Route | `AppRoutes.tsx` | Rota `/workflows/:id/instances` |
| Integração | `CaseService.java` | Cria instância CASE ao abrir ticket com workflow |
| Documentação | `docs/desenvolvimento/fase-5-execucao-de-workflows.md` | Escopo e fluxo completo |

## Dependências entre Fases

- **Fase 3** (formulários dinâmicos) — fornece forms que podem ser vinculados a tipos de ticket
- **Fase 4** (Helpdesk Avançado) — políticas SLA configuráveis, usadas no cálculo de `paused_ms`
- **Fase 5** (Execução de Workflows) — camada runtime que orquestra instâncias, stages, tasks e SLA
- **Fase 6** (Tarefas/Auditoria) — UI para atribuição e conclusão de tarefas, histórico de alterações

---
**Phase 5 está em implementação.** O foco é fornecer a layer de execução runtime que falta ao modelo de workflows, transformando definições estáticas em processos ativos que podem ser iniciados, acompanhados e concluídos. As fases seguintes (6-8) construirão sobre esta base para adicionir atribuição de tarefas, relatórios e integrações externas.