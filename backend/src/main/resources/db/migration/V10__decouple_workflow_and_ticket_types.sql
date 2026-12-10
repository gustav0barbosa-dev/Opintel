-- OpIntel - Fase 1: desacoplamento entre Helpdesk e Workflow.
-- Migração V10: o ticket passa a referenciar o tipo de ticket, o workflow
-- deixa de ser obrigatório em casos/tarefas/solicitações e a execução do
-- workflow pode existir sem um caso (por exemplo, execução manual).
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

-- ---------------------------------------------------------------------------
-- 1. Tipo de ticket no chamado
--    O tipo é a ponte configurável entre Helpdesk, formulário e workflow.
-- ---------------------------------------------------------------------------
ALTER TABLE cases ADD COLUMN IF NOT EXISTS ticket_type_id VARCHAR(64);

CREATE INDEX IF NOT EXISTS idx_cases_ticket_type
    ON cases (organization_id, ticket_type_id);

ALTER TABLE cases
    ADD CONSTRAINT fk_cases_ticket_type
    FOREIGN KEY (ticket_type_id) REFERENCES ticket_types (id);

-- ---------------------------------------------------------------------------
-- 2. Workflow deixa de ser obrigatório no chamado, na tarefa e na solicitação
-- ---------------------------------------------------------------------------
ALTER TABLE cases    ALTER COLUMN workflow_definition_id DROP NOT NULL;
ALTER TABLE cases    ALTER COLUMN workflow_version_id    DROP NOT NULL;

ALTER TABLE tasks    ALTER COLUMN workflow_version_id    DROP NOT NULL;
ALTER TABLE tasks    ALTER COLUMN workflow_stage_id      DROP NOT NULL;

ALTER TABLE requests ALTER COLUMN workflow_version_id    DROP NOT NULL;

-- ---------------------------------------------------------------------------
-- 3. Execução independente de Workflow
--    `case_id` passa a ser opcional e a origem da execução fica registrada.
--    origin_type: CASE | TASK | REQUEST | MANUAL
-- ---------------------------------------------------------------------------
ALTER TABLE workflow_instances ALTER COLUMN case_id DROP NOT NULL;

ALTER TABLE workflow_instances
    ADD COLUMN IF NOT EXISTS origin_type VARCHAR(16) NOT NULL DEFAULT 'CASE';
ALTER TABLE workflow_instances
    ADD COLUMN IF NOT EXISTS origin_id VARCHAR(64);

CREATE INDEX IF NOT EXISTS idx_workflow_instances_origin
    ON workflow_instances (organization_id, origin_type, origin_id);

-- ---------------------------------------------------------------------------
-- 4. Fonte única do vínculo formulário <-> tipo de ticket
--    A relação passa a viver em ticket_types.form_definition_id.
-- ---------------------------------------------------------------------------
ALTER TABLE form_versions DROP COLUMN ticket_type_id;
ALTER TABLE form_versions DROP COLUMN ticket_type_name;

-- ---------------------------------------------------------------------------
-- 5. Chaves estrangeiras de organização ausentes
-- ---------------------------------------------------------------------------
ALTER TABLE ticket_types
    ADD CONSTRAINT fk_ticket_types_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);

ALTER TABLE form_definitions
    ADD CONSTRAINT fk_form_definitions_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);

ALTER TABLE form_versions
    ADD CONSTRAINT fk_form_versions_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
