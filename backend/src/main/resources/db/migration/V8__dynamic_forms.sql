-- OpIntel - formulários dinâmicos versionados.
-- Migração V8: definição de formulário, versões imutáveis quando publicadas
-- e o schema de campos/regras serializado por versão.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).
--
-- O formulário é o recurso reutilizável que, nas próximas versões, será
-- associado ao tipo de ticket e às etapas do workflow. O rascunho é editável;
-- a publicação congela a versão.

-- ---------------------------------------------------------------------------
-- 1. Definições de formulário (metadados estáveis entre versões)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS form_definitions (
    id                VARCHAR(64)  PRIMARY KEY,
    organization_id   VARCHAR(64)  NOT NULL,
    name              VARCHAR(160) NOT NULL,
    code              VARCHAR(64)  NOT NULL,
    description       VARCHAR(1000),
    status            VARCHAR(32)  NOT NULL DEFAULT 'Rascunho',
    version           INTEGER      NOT NULL DEFAULT 0,
    created_at        TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at        TIMESTAMP WITH TIME ZONE,
    created_by        VARCHAR(120),
    updated_by        VARCHAR(120),
    deleted_at        TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_form_definitions_org_code UNIQUE (organization_id, code)
);

CREATE INDEX IF NOT EXISTS idx_form_definitions_organization
    ON form_definitions (organization_id, deleted_at);

-- ---------------------------------------------------------------------------
-- 2. Versões do formulário. `fields_json` e `rules_json` guardam o schema
--    congelado da versão. Enquanto o status for 'Rascunho', o conteúdo pode
--    ser substituído; após 'Publicado', a versão não é mais alterada.
--    Agora também armazena o tipo de ticket associado (para reutilização
--    na abertura de tickets e nas etapas de workflow).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS form_versions (
    id                  VARCHAR(64) PRIMARY KEY,
    organization_id     VARCHAR(64) NOT NULL,
    form_definition_id  VARCHAR(64) NOT NULL,
    version_number      INTEGER     NOT NULL,
    status              VARCHAR(32) NOT NULL DEFAULT 'Rascunho',
    published_at        TIMESTAMP WITH TIME ZONE,
    fields_json         VARCHAR(1000000),
    rules_json          VARCHAR(1000000),
    ticket_type_id      VARCHAR(64),
    ticket_type_name    VARCHAR(160),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at          TIMESTAMP WITH TIME ZONE,
    created_by          VARCHAR(120),
    updated_by          VARCHAR(120),
    deleted_at          TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uk_form_version UNIQUE (form_definition_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_form_versions_definition
    ON form_versions (form_definition_id, deleted_at);

ALTER TABLE form_versions
    ADD CONSTRAINT fk_form_versions_definition
    FOREIGN KEY (form_definition_id) REFERENCES form_definitions (id);

-- ---------------------------------------------------------------------------
-- 3. Permissões de formulários. Organizações criadas depois desta migração
--    recebem automaticamente todas as permissões no papel de proprietário;
--    aqui mapeamos os papéis de sistema da organização de demonstração.
-- ---------------------------------------------------------------------------
INSERT INTO permissions (code, description, permission_group) VALUES
    ('forms:read',    'Consultar formulários e versões', 'forms'),
    ('forms:write',   'Criar e editar rascunhos de formulário', 'forms'),
    ('forms:publish', 'Publicar versões de formulário', 'forms');

INSERT INTO role_permissions (role_id, permission_code) VALUES
    ('role-admin',   'forms:read'), ('role-admin', 'forms:write'), ('role-admin', 'forms:publish'),
    ('role-manager', 'forms:read'), ('role-manager', 'forms:write'), ('role-manager', 'forms:publish'),
    ('role-analyst', 'forms:read');
