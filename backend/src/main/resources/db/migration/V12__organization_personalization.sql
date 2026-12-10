-- OpIntel - Fase 2: personalização da organização pelo gestor.
-- Migração V12: módulos disponíveis e parâmetros organizacionais,
-- permissões de áreas/módulos/parâmetros e configuração inicial da
-- organização de demonstração.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

-- ---------------------------------------------------------------------------
-- 1. Módulos disponíveis por organização
--    O catálogo de módulos pertence ao produto; cada organização decide
--    quais módulos ficam habilitados. O registro só existe quando a
--    organização já personalizou o módulo ou quando o padrão foi aplicado.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS organization_modules (
    id              VARCHAR(64)  PRIMARY KEY,
    organization_id VARCHAR(64)  NOT NULL,
    module_code     VARCHAR(64)  NOT NULL,
    enabled         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE,
    created_by      VARCHAR(120),
    updated_by      VARCHAR(120),
    deleted_at      TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_organization_modules_organization
        FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT uk_organization_modules_code
        UNIQUE (organization_id, module_code)
);

CREATE INDEX IF NOT EXISTS idx_organization_modules_organization
    ON organization_modules (organization_id);

-- ---------------------------------------------------------------------------
-- 2. Parâmetros organizacionais
--    Chave/valor validado pelo catálogo de parâmetros da aplicação.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS organization_settings (
    id              VARCHAR(64)  PRIMARY KEY,
    organization_id VARCHAR(64)  NOT NULL,
    setting_key     VARCHAR(120) NOT NULL,
    setting_value   VARCHAR(500),
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE,
    created_by      VARCHAR(120),
    updated_by      VARCHAR(120),
    deleted_at      TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_organization_settings_organization
        FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT uk_organization_settings_key
        UNIQUE (organization_id, setting_key)
);

CREATE INDEX IF NOT EXISTS idx_organization_settings_organization
    ON organization_settings (organization_id);

-- ---------------------------------------------------------------------------
-- 3. Permissões de áreas, módulos e parâmetros
-- ---------------------------------------------------------------------------
INSERT INTO permissions (code, description, permission_group) VALUES
    ('areas:read',     'Consultar áreas e seus membros', 'areas'),
    ('areas:write',    'Criar e alterar áreas', 'areas'),
    ('modules:read',   'Consultar módulos disponíveis', 'modules'),
    ('modules:write',  'Habilitar e desabilitar módulos', 'modules'),
    ('settings:read',  'Consultar parâmetros organizacionais', 'settings'),
    ('settings:write', 'Alterar parâmetros organizacionais', 'settings');

INSERT INTO role_permissions (role_id, permission_code) VALUES
    ('role-admin', 'areas:read'), ('role-admin', 'areas:write'),
    ('role-admin', 'modules:read'), ('role-admin', 'modules:write'),
    ('role-admin', 'settings:read'), ('role-admin', 'settings:write'),
    ('role-manager', 'areas:read'), ('role-manager', 'areas:write'),
    ('role-manager', 'modules:read'), ('role-manager', 'modules:write'),
    ('role-manager', 'settings:read'), ('role-manager', 'settings:write'),
    ('role-analyst', 'areas:read'),
    ('role-analyst', 'modules:read'),
    ('role-analyst', 'settings:read');

-- ---------------------------------------------------------------------------
-- 4. Configuração inicial da organização de demonstração
--    Organizações novas recebem os padrões no cadastro (AuthService).
-- ---------------------------------------------------------------------------
INSERT INTO organization_modules
    (id, organization_id, module_code, enabled, created_at, created_by)
SELECT 'mod-org-demo-' || lower(module_code), 'org-demo', module_code, TRUE,
       CURRENT_TIMESTAMP, 'system'
FROM (
    SELECT 'HELPDESK' AS module_code
    UNION ALL SELECT 'CASES'
    UNION ALL SELECT 'FORMS'
    UNION ALL SELECT 'WORKFLOW'
    UNION ALL SELECT 'CATALOG'
) AS demo_modules
WHERE EXISTS (SELECT 1 FROM organizations WHERE id = 'org-demo');

INSERT INTO organization_settings
    (id, organization_id, setting_key, setting_value, created_at, created_by)
SELECT 'set-org-demo-' || replace(setting_key, '.', '-'), 'org-demo', setting_key,
       setting_value, CURRENT_TIMESTAMP, 'system'
FROM (
    SELECT 'organization.timezone' AS setting_key, 'America/Sao_Paulo' AS setting_value
    UNION ALL SELECT 'organization.locale', 'pt-BR'
    UNION ALL SELECT 'tickets.default_priority', 'Média'
    UNION ALL SELECT 'tickets.sla_hours', '24'
    UNION ALL SELECT 'tickets.allow_external_requests', 'false'
    UNION ALL SELECT 'security.session_timeout_minutes', '60'
) AS demo_settings
WHERE EXISTS (SELECT 1 FROM organizations WHERE id = 'org-demo');
