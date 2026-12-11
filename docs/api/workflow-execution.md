# Execução de workflows — API e ciclo de vida

## Separação entre definição e execução

- **Definição**: workflow, versões, etapas e transições configuradas.
- **Execução**: uma instância baseada em uma versão publicada.
- **Tarefa**: unidade operacional associada opcionalmente a uma instância e etapa.

Uma instância pode iniciar com origem `MANUAL`, sem Case ou Helpdesk.

## Endpoints

| Método | Rota | Permissão | Descrição |
|---|---|---|---|
| POST | `/api/v1/workflows/{id}/instances` | `workflows:execute` | Inicia instância usando a versão publicada |
| GET | `/api/v1/workflows/{id}/instances` | `workflows:read` | Lista somente instâncias daquele workflow |
| GET | `/api/v1/workflows/{id}/instances/{instanceId}` | `workflows:read` | Consulta instância pertencente ao workflow |
| POST | `/api/v1/workflows/{id}/instances/{instanceId}/advance` | `workflows:execute` | Avalia transições e avança a etapa |
| GET | `/api/v1/workflows/{id}/instances/{instanceId}/tasks` | `tasks:read` | Lista tarefas da instância |
| POST | `/api/v1/workflows/{id}/instances/{instanceId}/tasks/{taskId}/complete` | `workflows:execute` | Conclui tarefa da etapa atual e registra evidência |

## Exemplo: iniciar execução manual

```http
POST /api/v1/workflows/wf-spprev-demo/instances
Content-Type: application/json

{
  "originType": "MANUAL"
}
```

A API seleciona a versão publicada mais recente e inicia na primeira etapa. Não é necessário criar um Case.

## Transições

O endpoint `advance` recebe os valores usados pelas condições configuradas nas transições. No workflow de demonstração, a sequência de teste é:

1. Abertura → Triagem: `status = Aberto`.
2. Triagem → Execução: `status = Classificado`.
3. Execução → Encerramento: `status = Concluido`.

As condições são avaliadas no backend. Se nenhuma transição corresponder, a API retorna erro de regra de negócio.

## Tarefas obrigatórias por etapa

Quando a etapa exige aprovação ou evidência, a instância cria uma Task vinculada por:
- `workflow_instance_id`;
- `workflow_version_id`;
- `workflow_stage_id`.

A instância não avança enquanto houver tarefas pendentes na etapa atual. A conclusão registra `evidence_json`. Quando a etapa terminal é concluída e não há tarefas pendentes, a instância recebe status `Concluído` e `completed_at`.

## Segurança

- A organização vem da sessão autenticada.
- A rota valida se a instância pertence ao workflow indicado no caminho.
- Uma tarefa precisa pertencer à instância e à etapa atual.
- Instâncias de outra organização ou workflow não são expostas por rotas aninhadas.
- A execução requer `workflows:execute`; as operações de tarefa usam permissões próprias.

## Cobertura automatizada

`WorkflowExecutionLifecycleTest` valida execução manual sem Case, transições condicionais, bloqueio de avanço com tarefa pendente, conclusão de tarefas com evidência e encerramento da instância.
