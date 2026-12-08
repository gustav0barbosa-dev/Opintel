-- OpIntel - fundação do onboarding multi-tenant.
-- Migração V6: áreas e seus vínculos, sistemas Helpdesk configuráveis,
-- permissões técnicas de Helpdesk e unicidade global de e-mail.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

-- ---------------------------------------------------------------------------
-- 1. Campo descricao nas cases (adicionado na V6)
-- ---------------------------------------------------------------------------
ALTER TABLE cases ADD COLUMN IF NOT EXISTS descricao VARCHAR(500);

-- ---------------------------------------------------------------------------
-- 2. Campo area_id nas cases (relacionamento com áreas)
-- ---------------------------------------------------------------------------
ALTER TABLE cases ADD COLUMN IF NOT EXISTS area_id VARCHAR(64);

-- ---------------------------------------------------------------------------
-- 3. Áreas / departamentos por organização (cria a tabela)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS areas (
    id              VARCHAR(64)  PRIMARY KEY,
    organization_id VARCHAR(64)  NOT NULL,
    name            VARCHAR(120) NOT NULL,
    description     VARCHAR(500),
    status          VARCHAR(32)  NOT NULL DEFAULT 'Ativo',
    parent_area_id  VARCHAR(64),
    allow_children  BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE,
    created_by      VARCHAR(120),
    updated_by      VARCHAR(120),
    deleted_at      TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_areas_organization FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT uk_areas_organization_name UNIQUE (organization_id, name),
    CONSTRAINT ck_areas_status CHECK (status IN ('Ativo', 'Inativo'))
);

-- ---------------------------------------------------------------------------
-- 4. Vínculos de área com usuários
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS area_members (
    area_id VARCHAR(64) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    PRIMARY KEY (area_id, user_id),
    CONSTRAINT fk_area_members_area FOREIGN KEY (area_id) REFERENCES areas (id),
    CONSTRAINT fk_area_members_user FOREIGN KEY (user_id) REFERENCES app_users (id)
);

-- ---------------------------------------------------------------------------
-- 5. Vínculos de área com equipes
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS area_teams (
    area_id VARCHAR(64) NOT NULL,
    team_id VARCHAR(64) NOT NULL,
    PRIMARY KEY (area_id, team_id),
    CONSTRAINT fk_area_teams_area FOREIGN KEY (area_id) REFERENCES areas (id),
    CONSTRAINT fk_area_teams_team FOREIGN KEY (team_id) REFERENCES teams (id)
);

-- ---------------------------------------------------------------------------
-- 6. Vincular equipes à área (coluna existente já tinha sido adicionada)
-- ---------------------------------------------------------------------------
ALTER TABLE teams ADD COLUMN IF NOT EXISTS area_id VARCHAR(64);
ALTER TABLE teams ADD CONSTRAINT fk_teams_area FOREIGN KEY (area_id) REFERENCES areas (id);

-- ---------------------------------------------------------------------------
-- 7. Índices de área
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_areas_organization_status
    ON areas (organization_id, status);
CREATE INDEX IF NOT EXISTS idx_teams_area
    ON teams (area_id);

-- ---------------------------------------------------------------------------
-- 8. Índices de cases
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_cases_area_id
    ON cases (area_id);

-- ---------------------------------------------------------------------------
-- 9. Sistemas operacionais (Helpdesk) configuráveis por organização
--    Uma organização nova nasce sem nenhum sistema; o primeiro é criado
--    explicitamente pelo cliente no onboarding.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS operational_systems (
    id              VARCHAR(64)  PRIMARY KEY,
    organization_id VARCHAR(64)  NOT NULL,
    name            VARCHAR(160) NOT NULL,
    code            VARCHAR(64)  NOT NULL,
    description     VARCHAR(1000),
    purpose         VARCHAR(500),
    status          VARCHAR(32)  NOT NULL DEFAULT 'Rascunho',
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE,
    created_by      VARCHAR(120),
    updated_by      VARCHAR(120),
    deleted_at      TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_operational_systems_organization FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT uk_operational_systems_organization_code UNIQUE (organization_id, code),
    CONSTRAINT ck_operational_systems_status CHECK (status IN ('Rascunho', 'Validado', 'Publicado', 'Desativado'))
);

CREATE INDEX IF NOT EXISTS idx_operational_systems_organization_status
    ON operational_systems (organization_id, status);

-- ---------------------------------------------------------------------------
-- 10. Permissões técnicas de Helpdesk
-- ---------------------------------------------------------------------------
INSERT INTO permissions (code, description, permission_group) VALUES
    ('helpdesks:read',  'Consultar sistemas Helpdesk', 'helpdesks'),
    ('helpdesks:write', 'Criar e configurar sistemas Helpdesk', 'helpdesks');

INSERT INTO role_permissions (role_id, permission_code) VALUES
    ('role-admin', 'helpdesks:read'), ('role-admin', 'helpdesks:write'),
    ('role-manager', 'helpdesks:read'), ('role-manager', 'helpdesks:write');

-- ---------------------------------------------------------------------------
-- 11. E-mail único global
--    O login identifica o usuário apenas pelo e-mail, sem o cliente informar a
--    organização. A unicidade global elimina ambiguidade entre tenants.
-- ---------------------------------------------------------------------------
ALTER TABLE app_users DROP CONSTRAINT IF EXISTS uk_app_users_organization_email;
CREATE UNIQUE INDEX IF NOT EXISTS uk_app_users_email ON app_users (email);
