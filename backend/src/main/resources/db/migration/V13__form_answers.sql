-- OpIntel - Fase 3: respostas de formulário nos tickets.
-- Migração V13: armazena as respostas do formulário dinâmico como JSON no caso.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

-- ---------------------------------------------------------------------------
-- 1. Coluna de respostas do formulário no chamado
-- ---------------------------------------------------------------------------
ALTER TABLE cases ADD COLUMN IF NOT EXISTS form_answers_json VARCHAR(1000000);
CREATE INDEX IF NOT EXISTS idx_cases_form_answers ON cases (organization_id, form_answers_json);