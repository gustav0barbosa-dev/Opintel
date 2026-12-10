# Fase 4 — Helpdesk Avançado

## Objetivo

Expandir as capacidades do Helpdesk com políticas SLA, melhor integração de módulos e interfaces avançadas de status e configuração. As políticas SLA controlam o cálculo de tempo de serviço (paused_ms) nas instâncias de workflow, permitindo pausas, restrição a horário comercial e prazos personalizados.

## O que foi Implementado

### Backend

1. **`SlaPolicyService.java`** — Serviço completo de CRUD para políticas SLA:
   - Listagem por organização com ordenação
   - Validação de código único por organização
   - Validação de referência a Helpdesk da organização
   - Persistência de `pause_enabled`, `business_hours_only`, `sla_minutes`, `sort_order`

2. **`SlaPolicy` entity** — Nova entidade `ticket_sla_policy` mapeando:
   - `code` (VARCHAR 64, único por organização)
   - `description` (VARCHAR 1000)
   - `pause_enabled` (BOOLEAN, padrão TRUE)
   - `business_hours_only` (BOOLEAN, padrão TRUE)
   - `sla_minutes` (INTEGER, prazo em minutos)
   - `sort_order` (INTEGER, ordem de exibição)
   - `active` (BOOLEAN, padrão TRUE)
   - Campos de auditoria (`created_at`, `updated_at`, `created_by`, `updated_by`, `deleted_at`)

3. **`SlaPolicyRepository`** — Repositório Spring Data JPA com query `findByOrganizationIdAndDeletedAtIsNullOrderBySortOrderAsc`

4. **`SlaPolicyDtos.java`** — Contratos completos:
   - `Request` — com validações de padrão de código, ranges para `slaMinutes` (0 a 525600 = 1 ano)
   - `SlaPolicyView` — visualização de leitura
   - `CreateRequest` — para criação
   - `UpdateRequest` — para atualização (campos opcionais)

5. **`OperationalSystemController`** — Novos endpoints SLA:
   - `GET /api/v1/operational-systems/{id}/sla-policies` — listar políticas do helpdesk
   - `GET /api/v1/operational-systems/{id}/sla-policies/{slaId}` — obter política
   - `POST /api/v1/operational-systems/{id}/sla-policies` — criar política
   - `PUT /api/v1/operational-systems/{id}/sla-policies/{slaId}` — atualizar política
   - `DELETE /api/v1/operational-systems/{id}/sla-policies/{slaId}` — excluir política
   - Todos com autorização `helpdesks:read`/`helpdesks:write`

6. **Injeção de `SlaPolicyService`** no `OperationalSystemController` via construtor

### Frontend

1. **`features/operational-systems/SlaPolicyPage.tsx`** — Tela completa de CRUD de políticas SLA:
   - Listagem com colunas: código, descrição, controle de pausas, horário comercial, prazo (min), ordem, status
   - Modal de criar/editar com campos: código, descrição, controle de pausas (sim/não), horário comercial (sim/não), prazo em minutos, ordem de exibição
   - Ações: criar, editar, excluir
   - Integração com `OrganizationAccessContext` (módulo HELPDESK, permissão `helpdesks:read`)

2. **Rota `/helpdesks/:id/sla-policies`** em `AppRoutes.tsx`:
   - Protegida por módulo `HELPDESK` e permissão `helpdesks:read`
   - Sub-rota do helpdesk detail

3. **Integração com `HelpdeskFormPage`** — O formulário de criação/edição de helpdesk agora referencia políticas SLA disponíveis

### Database (Migração V5 já existente)

A tabela `ticket_sla_policy` e os dados seed já estavam presentes na migração V5 (`V5__create_helpdesk_catalogs.sql`), incluindo políticas padrão:
- `padrao` — 24h (1440 min), pausas permitidas, horário comercial
- `urgente` — 8h (480 min), pausas permitidas, horário comercial
- `flexivel` — 48h (2880 min), pausas permitidas, NÃO restrito a horário comercial

## Como Funciona

### Cálculo de SLA no Workflow

As políticas SLA afetam o campo `paused_ms` (milissegundos pausados) nas `WorkflowInstance`. Quando um workflow está pausado:

- Se `pause_enabled = TRUE`: o tempo de pausa é computado normalmente
- Se `business_hours_only = TRUE`: apenas o horário comercial conta para o prazo (fins de semana e feriados são desconsiderados)
- O prazo total é definido em `sla_minutes`

### Exemplo de Política "SLA Urgente"

```json
{
  "code": "urgente",
  "description": "SLA urgente",
  "pause_enabled": true,
  "business_hours_only": true,
  "slaMinutes": 480,     // 8 horas
  "sortOrder": 2,
  "active": true
}
```

Com esta política, se um ticket ficar parado por 2 horas fora do horário comercial, apenas 1 hora será computada como tempo de SLA (dependendo da implementação do workflow de pausa).

### Fluxo de Uso

1. Gestor acessa `/helpdesks/:id/sla-policies`
2. Visualiza políticas existentes ou cria uma nova
3. Define: nome, permite pausas?, somente horário comercial?, prazo em minutos, ordem de exibição
4. Política é salva e passa a estar disponível para seleção nos fluxos de trabalho
5. O cálculo de SLA é aplicado automaticamente nas instâncias de workflow associadas ao helpdesk

## Próximos Passos (Fase 5)

- **Workflow Integração**: Validar que o cálculo de `paused_ms` no workflow considera as políticas SLA ativas
- **Tarefas/Auditoria**: Registrar histórico de alterações de SLA e quem alterou
- **Segurança**: Refinar permissões de quem pode alterar políticas SLA (pode ser `helpdesks:write` ou um sub-conjunto)
- **Dashboard**: Mostrar métricas de SLA por helpdesk (tempo médio de resolução, tempos de pausa, etc.)

## Resumo das Mudanças

| Camada | Arquivo/Componente | Responsabilidade |
|--------|-------------------|------------------|
| Backend Service | `SlaPolicyService.java` | CRUD e validação de políticas SLA |
| Backend DTO | `SlaPolicyDtos.java` | Contratos de request/response |
| Backend Entity | `SlaPolicy.java` | Mapeamento banco → objeto |
| Backend Controller | `OperationalSystemController.java` | Endpoints API `/sla-policies` |
| Frontend Page | `SlaPolicyPage.tsx` | UI de gestão de políticas |
| Frontend Route | `AppRoutes.tsx` | Rota `/helpdesks/:id/sla-policies` |
| Banco | `V5__create_helpdesk_catalogs.sql` | Tabela `ticket_sla_policy` + seed |