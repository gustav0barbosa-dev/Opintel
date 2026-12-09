-- OpIntel - tipos de ticket configuráveis.
-- Migração V9: o tipo de ticket é a ponte entre a configuração do Helpdesk,
-- o formulário de abertura e o workflow publicado. Não reutiliza as tabelas
-- da V5, que não possuem entidade/API e usam código como chave primária global.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

CREATE TABLE IF NOT EXISTS ticket_types (
    id                       VARCHAR(64)  PRIMARY KEY,
    organization_id          VARCHAR(64)  NOT NULL,
    name                     VARCHAR(160) NOT NULL,
    code                     VARCHAR(64)  NOT NULL,
    description              VARCHAR(1000),
    operational_system_id    VARCHAR(64),
    form_definition_id       VARCHAR(64),
    workflow_definition_id   VARCHAR(64),
    default_category_id      VARCHAR(64),
    default_priority_id      VARCHAR(64),
    active                   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at               TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at               TIMESTAMP WITH TIME ZONE,
    created_by               VARCHAR(120),
    updated_by               VARCHAR(120),
    deleted_at               TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_ticket_types_org_code UNIQUE (organization_id, code)
);

CREATE INDEX IF NOT EXISTS idx_ticket_types_organization
    ON ticket_types (organization_id, deleted_at);

CREATE INDEX IF NOT EXISTS idx_ticket_types_operational_system
    ON ticket_types (operational_system_id);

ALTER TABLE ticket_types
    ADD CONSTRAINT fk_ticket_types_operational_system
    FOREIGN KEY (operational_system_id) REFERENCES operational_systems (id);

ALTER TABLE ticket_types
    ADD CONSTRAINT fk_ticket_types_form
    FOREIGN KEY (form_definition_id) REFERENCES form_definitions (id);

ALTER TABLE ticket_types
    ADD CONSTRAINT fk_ticket_types_workflow
    FOREIGN KEY (workflow_definition_id) REFERENCES workflow_definitions (id);

ALTER TABLE ticket_types
    ADD CONSTRAINT fk_ticket_types_category
    FOREIGN KEY (default_category_id) REFERENCES categories (id);

ALTER TABLE ticket_types
    ADD CONSTRAINT fk_ticket_types_priority
    FOREIGN KEY (default_priority_id) REFERENCES priorities (id);

-- ---------------------------------------------------------------------------
-- Permissões de tipos de ticket
-- ---------------------------------------------------------------------------
INSERT INTO permissions (code, description, permission_group) VALUES
    ('ticket-types:read',  'Consultar tipos de ticket', 'ticket-types'),
    ('ticket-types:write', 'Criar e alterar tipos de ticket', 'ticket-types');

INSERT INTO role_permissions (role_id, permission_code) VALUES
    ('role-admin',   'ticket-types:read'), ('role-admin',   'ticket-types:write'),
    ('role-manager', 'ticket-types:read'), ('role-manager', 'ticket-types:write'),
    ('role-analyst', 'ticket-types:read');
