# Fase 3 — Formulários dinâmicos e tipos de ticket

## Objetivo

Completar a experiência de formulários dinâmicos associados aos tipos de ticket, permitindo:
- Gestão completa de tipos de ticket (CRUD + vínculos com Helpdesk, formulário, workflow, categoria e prioridade)
- Renderização dinâmica do formulário publicado na abertura de ticket
- Persistência das respostas do formulário no caso/ticket

## O que foi implementado

### Backend

1. **`TicketTypeService.getPublishedForm(String ticketTypeId)`** — Retorna a versão publicada do formulário associado a um tipo de ticket. Valida que o formulário tem versão publicada antes de retornar.

2. **`TicketTypeController.getPublishedForm`** — Endpoint `GET /api/v1/ticket-types/{id}/form` que expõe o serviço acima, com autorização `ticket-types:read`.

3. **Migração V13** (`V13__form_answers.sql`) — Adiciona a coluna `form_answers_json` na tabela `cases`, permitindo armazenar as respostas do formulário como JSON. Também cria índice para busca por organização.

4. **Atualizações de entidade e DTO**:
   - `Case` entity: novo campo `formAnswersJson` (VARCHAR(1000000))
   - `CaseDtos.CreateRequest`: novo campo `formAnswersJson` (opcional)
   - `CaseDtos.CaseView`: novo campo `formAnswersJson` (retorno)
   - `CaseService.create()`: persiste `formAnswersJson` quando fornecido no payload

### Frontend

1. **`features/ticket-types/TicketTypesPage.tsx`** — Tela completa de CRUD de tipos de ticket com:
   - Listagem paginada com colunas: nome, código, helpdesk, formulário, workflow, categoria/prioridade, status
   - Create/Edit modal com validações (código único por organização, referência a helpdesk/formulário/workflow existentes)
   - Listagem de tipos existentes com ação de excluir

2. **Rota e menu**:
   - Nova rota `/tipos-de-ticket` em `AppRoutes.tsx`, protegida por módulo `TICKET_TYPES` e permissão `ticket-types:read`
   - Item de menu "Tipos de ticket" adicionado em `AppLayout.tsx` na grupo "Configuração", com gating por módulo e permissão

3. **`CasesPage.tsx`** — Atualizações principais:
   - Quando um ticket type com `formDefinitionId` é selecionado, o componente busca automaticamente a versão publicada do formulário via `ticketTypeService.get()` + `formService.listVersions()` + `formService.getVersion()`
   - Campos do formulário são renderizados dinamicamente usando componente `DynamicForm` que suporta tipos: TEXT, TEXTAREA, NUMBER, SELECT, MULTISELECT, CHECKBOX, DATE, DATETIME, EMAIL, PHONE
   - valores dos campos são acompanhados no estado `formValues` e `formFieldKeys`
   - No submit do formulário, as respostas são coletadas e incluídas no payload como `formAnswersJson: JSON.stringify(formAnswers)`
   - Após sucesso, o estado do formulário é resetado e a listagem é recarregada

4. **Tipos TypeScript atualizados**:
   - `TicketTypeView` já incluía `formDefinitionId` (existente)
   - `CaseView` agora inclui `formAnswersJson: string | null`
   - `CaseRequest` agora inclui `formAnswersJson?: string`
   - `OrganizationModuleView` e `OrganizationSettingView` sem alterações (já existentes)

### Fluxo completo

1. Usuário acessa `/tipos-de-ticket` → lista/tipo de ticket CRUD (módulo TICKET_TYPES)
2. Usuário acessa `/casos` → `CasesPage` carrega ticket types disponíveis
3. Usuário seleciona um ticket type que tem formulário associado
4. O sistema busca automaticamente a versão publicada do formulário
5. Os campos do formulário são exibidos abaixo dos campos tradicionais (solicitante, equipamento, descrição)
6. Usuário preenche as respostas do formulário
7. Ao submeter, as respostas são enviadas no campo `formAnswersJson` no payload
8. O backend persiste as respostas na coluna `form_answers_json` do caso
9. O workflow (se definido no tipo de ticket) é iniciado normalmente com a versão publicada

## Próximos passos

- Criar testes de integração para:
  - CRUD de tipos de ticket com validações de referência (helpdesk, formulário, workflow)
  - Formulário publicado na abertura de ticket (caso tipo tenha formDefinitionId)
  - Persistência de formAnswersJson no caso
  - Isolamento multiempresa para tipos de ticket
- Rodar `.\mvnw.cmd clean test` e `npm run build` para validar
- Atualizar links em `docs/README.md` e `docs/desenvolvimento/roadmap.md`
- Considerar validação de campos do formulário no backend durante a criação do caso