# Fase 1 (roadmap de 8 fases) — Desacoplamento Helpdesk × Workflow

Entrega da **Fase 1 — Revisão arquitetural e desacoplamento**. O objetivo foi
remover a dependência estrutural obrigatória entre Helpdesk e Workflow antes de
ampliar funcionalidades.

> Este documento complementa o [roadmap legado](roadmap.md) (fases 0–4). A
> numeração aqui segue o roadmap de 8 fases acordado para a evolução da
> plataforma.

## Resultado

O Helpdesk e o Workflow deixaram de se exigir mutuamente no domínio e no banco:

- Um ticket pode ser aberto **sem workflow** (por tipo de chamado ou diretamente
  por um Helpdesk) e é listado normalmente.
- Um ticket **com workflow** continua fixando a versão publicada e criando a
  execução + tarefa inicial como antes.
- Uma `WorkflowInstance` pode existir **sem `case_id`**, com origem `MANUAL`,
  preservando a versão publicada que a originou.
- Tarefas e solicitações deixaram de exigir versão/etapa de workflow.
- Formulários não carregam mais um vínculo duplicado com tipo de ticket; a fonte
  única é `ticket_types.form_definition_id`.

## Banco de dados

### Migrations adicionadas

| Migration | Conteúdo |
|---|---|
| `V10__decouple_workflow_and_ticket_types.sql` | Adiciona `cases.ticket_type_id`; remove `NOT NULL` de workflow em `cases`, `tasks` e `requests`; torna `workflow_instances.case_id` opcional e adiciona `origin_type`/`origin_id`; remove `ticket_type_id`/`ticket_type_name` de `form_versions`; adiciona FKs de organização em `ticket_types`, `form_definitions` e `form_versions`. |
| `V11__archive_legacy_helpdesk_catalogs.sql` | Renomeia as 5 tabelas mortas da V5 para `legacy_ticket_*`, preservando dados para auditoria/purga. |

### Script manual

`backend/src/main/resources/db/manual/purge_demo_tenant.sql` — **não é uma
migration** e nunca roda automaticamente. Remove o tenant `org-demo`, usuários e
fluxos demonstrativos em produção, em ordem segura de FKs.

> O seed demo (V3/V4/V5) foi **preservado em dev/test** porque a suíte existente
> autentica nele (`AuthFlowTest`, `TenantTicketFlowTest`, `TicketTypeTest`,
> `WorkflowPublishingTest` e `OpintelApplicationTests`). A remoção em produção é
> operacional, via script manual, e deve ser tratada na Fase 8.

## Backend

### Entidades

- `Case`: `ticketTypeId` adicionado; `workflowDefinitionId`/`workflowVersionId`
  agora opcionais.
- `Task`: `workflowVersionId`/`workflowStageId` opcionais. `caseId` continua
  obrigatório nesta fase (tarefas totalmente independentes ficam na Fase 7).
- `Request`: `workflowVersionId` opcional.
- `WorkflowInstance`: `caseId` opcional; novos `originType` (`CASE`, `TASK`,
  `REQUEST`, `MANUAL`) e `originId`.
- `FormVersion`: removidos `ticketTypeId`/`ticketTypeName`.

### Serviços e contratos

- `CaseDtos.CreateRequest`: `operationalSystemId` e `workflowDefinitionId`
  opcionais; novo `ticketTypeId` opcional.
- `CaseDtos.CaseView`: expõe `ticketTypeId` e aceita workflow nulo.
- `CaseService.create`:
  - resolve o tipo de ticket dentro da organização da sessão (404 quando
    estrangeiro, 422 quando inativo);
  - usa o tipo como fonte preferencial de Helpdesk, workflow, categoria e
    prioridade;
  - sem workflow, **não** cria `WorkflowInstance` nem tarefa inicial;
  - mantém a validação de que o workflow pertence ao Helpdesk.
- `CaseRepository`: listagem padrão passa a filtrar `deleted_at IS NULL`.
- `FormService`/`FormDtos`: removido o vínculo duplicado de tipo de ticket.

### Endpoints

Nenhuma rota nova. Contrato alterado:

- `POST /api/v1/cases` (`cases:write`) aceita:
  - `ticketTypeId` (recomendado), **ou**
  - `operationalSystemId`;
  - `workflowDefinitionId` é opcional.
- `GET /api/v1/cases` (`cases:read`) retorna `ticketTypeId` e workflow nulo
  quando não houver processo.

## Frontend

- Novo `shared/services/ticketTypeService.ts` e tipos `TicketTypeView`/
  `TicketTypeRequest`.
- `CasesPage`: abertura por **tipo de chamado** ou por Helpdesk; workflow com
  opção explícita **“Sem workflow (Helpdesk puro)”**; a tela não bloqueia mais a
  abertura quando não há workflow publicado; coluna “Processo” indica com/sem
  workflow.
- Removido o método morto `getWithTicketType` e os campos de tipo de ticket de
  `FormSummary`.

## Testes

Comando: `backend> .\mvnw.cmd clean test`

Resultado: **34 testes, 0 falhas, 0 erros, BUILD SUCCESS**.

Novos testes:

- `CaseWithoutWorkflowTest`
  - tipo de ticket sem workflow abre ticket e **não** cria instância/tarefa;
  - abertura direta por Helpdesk sem workflow;
  - tipo de ticket de outra organização retorna `TICKET_TYPE_NOT_FOUND`.
- `WorkflowInstanceWithoutCaseTest`
  - instância com `case_id = null` e origem `MANUAL`;
  - instância com origem `CASE` preserva a referência do caso.

Regressão preservada: 29 testes anteriores continuam verdes, incluindo
`TenantTicketFlowTest` (ticket com workflow).

Frontend: `tsc --noEmit` sem erros e `vite build` concluído.

## Matriz de cenários (estado após a Fase 1)

| Cenário | Estado |
|---|---|
| Helpdesk sem Workflow | ✅ Ticket abre e lista sem workflow |
| Workflow sem Helpdesk | 🟡 Estrutura pronta (`case_id` nulo, origem `MANUAL`); motor de execução entra na Fase 5 |
| Ticket com Workflow | ✅ Regressão coberta |
| Ticket sem Workflow | ✅ Coberto por teste |
| Task com Workflow | 🟡 Schema aceita; API de tarefas entra na Fase 7 |
| Task sem Workflow | 🟡 Schema aceita (sem versão/etapa); API na Fase 7 |
| Formulário dinâmico | 🟡 Builder/versionamento existentes; respostas e vínculo por etapa na Fase 3 |
| Personalização | 🟡 Organização/usuários/papéis/tipos de ticket existentes; CRUD visual de tipos na Fase 2/4 |
| Multiempresa | ✅ Tipo de ticket e workflow validados pela sessão |
| Versionamento | ✅ Versão publicada continua congelada no ticket |

## Decisões registradas

- `tasks.case_id` permanece obrigatório na Fase 1.
- E-mail permanece único global (uma pessoa = uma organização).
- Seeds demo preservados em dev/test; purga de produção é manual.
- A fonte única do vínculo formulário ↔ tipo de ticket é
  `ticket_types.form_definition_id`.

## Pendências conhecidas

- CRUD visual de tipos de chamado, filas, SLA e status/transições (Fases 2 e 4).
- Motor de execução de workflow e API para iniciar execuções manuais (Fase 5).
- API e ciclo de vida de tarefas independentes (Fase 7).
- Persistência de respostas de formulário e associação por etapa (Fase 3).
- Remoção definitiva do tenant demo em produção (Fase 8).
