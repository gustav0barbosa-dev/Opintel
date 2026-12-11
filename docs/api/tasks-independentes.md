# Tarefas independentes — API e regras

## Objetivo

Uma tarefa pode existir sem chamado (Case) e sem workflow. Quando associada a uma instância de workflow, a referência é feita à instância exata, além da versão e da etapa atuais.

## Modelo

- `case_id`: opcional; quando informado, o chamado precisa pertencer à organização autenticada.
- `workflow_instance_id`: opcional; quando informado, a instância precisa pertencer à organização autenticada.
- `workflow_version_id` e `workflow_stage_id`: preenchidos a partir da instância vinculada, não aceitos como referências soltas na criação.
- `evidence_json`: armazena evidências da conclusão.
- `organization_id`: sempre obtido da sessão autenticada; nunca aceito do cliente.

A migration `V14__independent_tasks_and_helpdesk_sla_scope.sql` torna `case_id` anulável, adiciona `workflow_instance_id` e `evidence_json`, e cria a tabela ativa de políticas SLA por Helpdesk. A migration `V15__task_permissions.sql` concede permissões explícitas para leitura e escrita de tarefas.

## Endpoints

| Método | Rota | Permissão | Resultado |
|---|---|---|---|
| GET | `/api/v1/tasks` | `tasks:read` | Lista tarefas da organização |
| GET | `/api/v1/tasks/{id}` | `tasks:read` | Consulta tarefa da organização |
| POST | `/api/v1/tasks` | `tasks:write` | Cria tarefa independente ou vinculada a Case/instância |
| PUT | `/api/v1/tasks/{id}` | `tasks:write` | Atualiza descrição e prioridade |
| POST | `/api/v1/tasks/{id}/assign` | `tasks:write` | Atribui a usuário da mesma organização |
| POST | `/api/v1/tasks/{id}/complete` | `tasks:write` | Conclui e registra evidências |

## Exemplo de criação independente

```json
{
  "description": "Revisar documentação operacional",
  "priority": 2
}
```

## Regras de segurança

1. Todas as consultas e alterações são escopadas pela organização da sessão.
2. O usuário responsável precisa pertencer à organização atual.
3. Um Case de outra organização é rejeitado.
4. Uma instância de workflow de outra organização é rejeitada.
5. Nas rotas aninhadas de workflow, a tarefa precisa pertencer à instância informada.
6. Tarefas concluídas não podem ser reatribuídas ou editadas.

## Status

- `Pending`: criada, ainda não iniciada.
- `In_progress`: atribuída/iniciada.
- `Completed`: concluída com evidência.
- `Returned` e `Reassigned`: estados reservados para fluxos adicionais.

## Frontend

A tela de tarefas usa a rota `/tasks`, independente do módulo WORKFLOW. O menu e a rota exigem a permissão `tasks:read`, mas não exigem que o módulo WORKFLOW esteja habilitado.
