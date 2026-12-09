-- OpIntel - vínculo entre Helpdesk, workflow e ticket.
-- Migração V7: o workflow pode pertencer a um sistema Helpdesk e o ticket
-- passa a registrar em qual Helpdesk nasceu. As permissões de casos são
-- adicionadas para que a abertura de tickets seja autorizada no backend.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

-- ---------------------------------------------------------------------------
-- 1. Workflow vinculado ao Helpdesk (opcional para fluxos legados)
-- ---------------------------------------------------------------------------
ALTER TABLE workflow_definitions ADD COLUMN IF NOT EXISTS operational_system_id VARCHAR(64);

CREATE INDEX IF NOT EXISTS idx_workflow_definitions_operational_system
    ON workflow_definitions (operational_system_id);

ALTER TABLE workflow_definitions
    ADD CONSTRAINT fk_workflow_definitions_operational_system
    FOREIGN KEY (operational_system_id) REFERENCES operational_systems (id);

-- ---------------------------------------------------------------------------
-- 2. Ticket (case) vinculado ao Helpdesk em que foi aberto
--    A coluna é anulável para preservar dados históricos; o serviço de
--    abertura sempre exige um Helpdesk da organização autenticada.
-- ---------------------------------------------------------------------------
ALTER TABLE cases ADD COLUMN IF NOT EXISTS operational_system_id VARCHAR(64);

CREATE INDEX IF NOT EXISTS idx_cases_operational_system
    ON cases (operational_system_id);

ALTER TABLE cases
    ADD CONSTRAINT fk_cases_operational_system
    FOREIGN KEY (operational_system_id) REFERENCES operational_systems (id);

-- ---------------------------------------------------------------------------
-- 3. Permissões de casos/tickets
-- ---------------------------------------------------------------------------
INSERT INTO permissions (code, description, permission_group) VALUES
    ('cases:read',  'Consultar casos e tickets', 'cases'),
    ('cases:write', 'Abrir e atualizar casos e tickets', 'cases');

INSERT INTO role_permissions (role_id, permission_code) VALUES
    ('role-admin', 'cases:read'), ('role-admin', 'cases:write'),
    ('role-manager', 'cases:read'), ('role-manager', 'cases:write'),
    ('role-analyst', 'cases:read'), ('role-analyst', 'cases:write');
