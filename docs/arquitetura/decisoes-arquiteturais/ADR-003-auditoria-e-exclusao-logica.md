# ADR-003 — Auditoria padrão e exclusão lógica

## Status

Aceito.

## Contexto

O sistema precisa responder quem criou/alterou um registro e quando, além de
preservar histórico para auditoria. Exclusões físicas dificultam rastrear
casos, tarefas e configurações removidas.

## Decisão

- Entidades de negócio carregam `created_at`, `updated_at`, `created_by` e
  `updated_by`.
- A exclusão é lógica, via `deleted_at`; registros não são apagados fisicamente
  pela aplicação.
- Consultas de negócio filtram `deleted_at IS NULL`.
- O preenchimento é feito pelo Spring Data JPA Auditing (`BaseEntity`).
- Enquanto não há autenticação real, o ator é `system`; na Fase 1 passa a ser o
  usuário autenticado, sem alterar as entidades.
- `EventoAuditoria` registra operações sensíveis separadamente dos eventos de
  domínio.

## Consequências

- O histórico permanece disponível para investigação e compliance.
- Consultas precisam incluir o filtro de exclusão; isso deve ser padronizado em
  repositórios/serviços.
- Dados “excluídos” continuam ocupando espaço; uma política de retenção e
  arquivamento será necessária no futuro.
- A auditoria automática não substitui o registro explícito de operações
  relevantes.
