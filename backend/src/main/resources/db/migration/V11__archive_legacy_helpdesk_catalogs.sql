-- OpIntel - arquivamento dos catálogos legados do Helpdesk (V5).
-- A V5 criou tabelas sem entidade/API e com chave primária global por `code`,
-- incompatíveis com multiempresa. A implementação ativa é a V9 (`ticket_types`
-- + `categories`/`priorities`). As tabelas são renomeadas em vez de removidas
-- para preservar dados históricos e permitir auditoria/purga manual.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

ALTER TABLE ticket_type      RENAME TO legacy_ticket_type;
ALTER TABLE ticket_category  RENAME TO legacy_ticket_category;
ALTER TABLE ticket_priority  RENAME TO legacy_ticket_priority;
ALTER TABLE ticket_status    RENAME TO legacy_ticket_status;
ALTER TABLE ticket_sla_policy RENAME TO legacy_ticket_sla_policy;
