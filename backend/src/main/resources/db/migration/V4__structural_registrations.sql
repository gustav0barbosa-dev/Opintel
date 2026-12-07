-- OpIntel - cadastros estruturais da Fase 1.
-- Organização ativa, usuários, papéis, permissões, equipes, categorias e prioridades.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

-- ---------------------------------------------------------------------------
-- 1. Catálogo de permissões (global, não pertence a uma organização)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS permissions (
    code              VARCHAR(64)  PRIMARY KEY,
    description       VARCHAR(255) NOT NULL,
    permission_group  VARCHAR(64)  NOT NULL
);

-- ---------------------------------------------------------------------------
-- 2. Papéis por organização e suas permissões
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
    id              VARCHAR(64)  PRIMARY KEY,
    organization_id VARCHAR(64)  NOT NULL,
    code            VARCHAR(64)  NOT NULL,
    name            VARCHAR(120) NOT NULL,
    description     VARCHAR(500),
    system_role     BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE,
    created_by      VARCHAR(120),
    updated_by      VARCHAR(120),
    deleted_at      TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_roles_organization FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT uk_roles_organization_code UNIQUE (organization_id, code)
);

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id          VARCHAR(64) NOT NULL,
    permission_code  VARCHAR(64) NOT NULL,
    PRIMARY KEY (role_id, permission_code),
    CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES roles (id),
    CONSTRAINT fk_role_permissions_permission FOREIGN KEY (permission_code) REFERENCES permissions (code)
);

-- ---------------------------------------------------------------------------
-- 3. Usuários da organização
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS app_users (
    id              VARCHAR(64)  PRIMARY KEY,
    organization_id VARCHAR(64)  NOT NULL,
    name            VARCHAR(255) NOT NULL,
    email           VARCHAR(255) NOT NULL,
    password_hash   VARCHAR(120) NOT NULL,
    status          VARCHAR(32)  NOT NULL DEFAULT 'Ativo',
    last_login_at   TIMESTAMP WITH TIME ZONE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE,
    created_by      VARCHAR(120),
    updated_by      VARCHAR(120),
    deleted_at      TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_app_users_organization FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT uk_app_users_organization_email UNIQUE (organization_id, email),
    CONSTRAINT ck_app_users_status CHECK (status IN ('Ativo', 'Inativo'))
);

CREATE TABLE IF NOT EXISTS app_user_roles (
    user_id VARCHAR(64) NOT NULL,
    role_id VARCHAR(64) NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_app_user_roles_user FOREIGN KEY (user_id) REFERENCES app_users (id),
    CONSTRAINT fk_app_user_roles_role FOREIGN KEY (role_id) REFERENCES roles (id)
);

-- ---------------------------------------------------------------------------
-- 4. Equipes e membros
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teams (
    id              VARCHAR(64)  PRIMARY KEY,
    organization_id VARCHAR(64)  NOT NULL,
    name            VARCHAR(120) NOT NULL,
    description     VARCHAR(500),
    status          VARCHAR(32)  NOT NULL DEFAULT 'Ativo',
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE,
    created_by      VARCHAR(120),
    updated_by      VARCHAR(120),
    deleted_at      TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_teams_organization FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT uk_teams_organization_name UNIQUE (organization_id, name),
    CONSTRAINT ck_teams_status CHECK (status IN ('Ativo', 'Inativo'))
);

CREATE TABLE IF NOT EXISTS team_members (
    team_id VARCHAR(64) NOT NULL,
    user_id VARCHAR(64) NOT NULL,
    PRIMARY KEY (team_id, user_id),
    CONSTRAINT fk_team_members_team FOREIGN KEY (team_id) REFERENCES teams (id),
    CONSTRAINT fk_team_members_user FOREIGN KEY (user_id) REFERENCES app_users (id)
);

-- ---------------------------------------------------------------------------
-- 5. Categorias e prioridades por organização
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
    id              VARCHAR(64)  PRIMARY KEY,
    organization_id VARCHAR(64)  NOT NULL,
    name            VARCHAR(120) NOT NULL,
    description     VARCHAR(500),
    color           VARCHAR(24),
    status          VARCHAR(32)  NOT NULL DEFAULT 'Ativo',
    sort_order      INTEGER      NOT NULL DEFAULT 0,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE,
    created_by      VARCHAR(120),
    updated_by      VARCHAR(120),
    deleted_at      TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_categories_organization FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT uk_categories_organization_name UNIQUE (organization_id, name),
    CONSTRAINT ck_categories_status CHECK (status IN ('Ativo', 'Inativo'))
);

CREATE TABLE IF NOT EXISTS priorities (
    id              VARCHAR(64)  PRIMARY KEY,
    organization_id VARCHAR(64)  NOT NULL,
    name            VARCHAR(60)  NOT NULL,
    priority_level  INTEGER      NOT NULL,
    color           VARCHAR(24),
    status          VARCHAR(32)  NOT NULL DEFAULT 'Ativo',
    sort_order      INTEGER      NOT NULL DEFAULT 0,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE,
    created_by      VARCHAR(120),
    updated_by      VARCHAR(120),
    deleted_at      TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_priorities_organization FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT uk_priorities_organization_name UNIQUE (organization_id, name),
    CONSTRAINT uk_priorities_organization_level UNIQUE (organization_id, priority_level),
    CONSTRAINT ck_priorities_level CHECK (priority_level >= 1 AND priority_level <= 9),
    CONSTRAINT ck_priorities_status CHECK (status IN ('Ativo', 'Inativo'))
);

CREATE INDEX IF NOT EXISTS idx_app_users_organization_status
    ON app_users (organization_id, status);
CREATE INDEX IF NOT EXISTS idx_roles_organization
    ON roles (organization_id);
CREATE INDEX IF NOT EXISTS idx_teams_organization_status
    ON teams (organization_id, status);
CREATE INDEX IF NOT EXISTS idx_categories_organization_status
    ON categories (organization_id, status);
CREATE INDEX IF NOT EXISTS idx_priorities_organization_status
    ON priorities (organization_id, status);

-- ---------------------------------------------------------------------------
-- 6. Seed: permissões, papéis, usuários, equipes, categorias e prioridades
-- ---------------------------------------------------------------------------
INSERT INTO permissions (code, description, permission_group) VALUES
    ('organization:read',  'Consultar a organização ativa', 'organization'),
    ('organization:write', 'Alterar dados da organização ativa', 'organization'),
    ('users:read',         'Consultar usuários', 'users'),
    ('users:write',        'Criar e alterar usuários', 'users'),
    ('roles:read',         'Consultar papéis e permissões', 'roles'),
    ('roles:write',        'Criar e alterar papéis', 'roles'),
    ('teams:read',         'Consultar equipes', 'teams'),
    ('teams:write',        'Criar e alterar equipes', 'teams'),
    ('catalogs:read',      'Consultar categorias e prioridades', 'catalogs'),
    ('catalogs:write',     'Criar e alterar categorias e prioridades', 'catalogs'),
    ('workflows:read',     'Consultar workflows e versões', 'workflows'),
    ('workflows:write',    'Criar e editar rascunhos de workflow', 'workflows'),
    ('workflows:publish',  'Publicar versões de workflow', 'workflows');

INSERT INTO roles (id, organization_id, code, name, description, system_role, created_at, created_by) VALUES
    ('role-admin',   'org-demo', 'ADMIN',   'Administrador', 'Acesso completo à organização', TRUE, CURRENT_TIMESTAMP, 'system'),
    ('role-manager', 'org-demo', 'MANAGER', 'Gestor',        'Gerencia equipes, catálogos e workflows', TRUE, CURRENT_TIMESTAMP, 'system'),
    ('role-analyst', 'org-demo', 'ANALYST', 'Analista',      'Acesso de leitura aos cadastros', TRUE, CURRENT_TIMESTAMP, 'system');

INSERT INTO role_permissions (role_id, permission_code) VALUES
    ('role-admin', 'organization:read'), ('role-admin', 'organization:write'),
    ('role-admin', 'users:read'), ('role-admin', 'users:write'),
    ('role-admin', 'roles:read'), ('role-admin', 'roles:write'),
    ('role-admin', 'teams:read'), ('role-admin', 'teams:write'),
    ('role-admin', 'catalogs:read'), ('role-admin', 'catalogs:write'),
    ('role-admin', 'workflows:read'), ('role-admin', 'workflows:write'), ('role-admin', 'workflows:publish'),
    ('role-manager', 'organization:read'),
    ('role-manager', 'users:read'),
    ('role-manager', 'roles:read'),
    ('role-manager', 'teams:read'), ('role-manager', 'teams:write'),
    ('role-manager', 'catalogs:read'), ('role-manager', 'catalogs:write'),
    ('role-manager', 'workflows:read'), ('role-manager', 'workflows:write'), ('role-manager', 'workflows:publish'),
    ('role-analyst', 'organization:read'),
    ('role-analyst', 'users:read'),
    ('role-analyst', 'roles:read'),
    ('role-analyst', 'teams:read'),
    ('role-analyst', 'catalogs:read'),
    ('role-analyst', 'workflows:read');

-- Senha dos usuários de demonstração: OpIntel@123 (BCrypt, custo 10).
INSERT INTO app_users (id, organization_id, name, email, password_hash, status, created_at, created_by) VALUES
    ('user-admin',   'org-demo', 'Administrador', 'admin@opintel.local',   '$2a$10$GDQIZ10YCPkIdHWGEXMuGO9euoAUixP4qRVGbKvYjGTjXJS593iCu', 'Ativo', CURRENT_TIMESTAMP, 'system'),
    ('user-manager', 'org-demo', 'Gestor',        'gestor@opintel.local',  '$2a$10$GDQIZ10YCPkIdHWGEXMuGO9euoAUixP4qRVGbKvYjGTjXJS593iCu', 'Ativo', CURRENT_TIMESTAMP, 'system'),
    ('user-analyst', 'org-demo', 'Analista',      'analista@opintel.local','$2a$10$GDQIZ10YCPkIdHWGEXMuGO9euoAUixP4qRVGbKvYjGTjXJS593iCu', 'Ativo', CURRENT_TIMESTAMP, 'system');

INSERT INTO app_user_roles (user_id, role_id) VALUES
    ('user-admin', 'role-admin'),
    ('user-manager', 'role-manager'),
    ('user-analyst', 'role-analyst');

INSERT INTO teams (id, organization_id, name, description, status, created_at, created_by) VALUES
    ('team-suporte', 'org-demo', 'Suporte', 'Atendimento e triagem de casos', 'Ativo', CURRENT_TIMESTAMP, 'system'),
    ('team-infra',   'org-demo', 'Infraestrutura', 'Deploy, redes e ambientes', 'Ativo', CURRENT_TIMESTAMP, 'system');

INSERT INTO team_members (team_id, user_id) VALUES
    ('team-suporte', 'user-admin'),
    ('team-suporte', 'user-analyst'),
    ('team-infra', 'user-manager');

INSERT INTO categories (id, organization_id, name, description, color, status, sort_order, created_at, created_by) VALUES
    ('cat-manutencao', 'org-demo', 'Manutenção', 'Corretiva, preventiva e preditiva', '#1466b8', 'Ativo', 1, CURRENT_TIMESTAMP, 'system'),
    ('cat-infra',      'org-demo', 'Infraestrutura', 'Servidores, redes e ambientes', '#0f9d8f', 'Ativo', 2, CURRENT_TIMESTAMP, 'system'),
    ('cat-acessos',    'org-demo', 'Acessos', 'Permissões, contas e credenciais', '#8a5a06', 'Ativo', 3, CURRENT_TIMESTAMP, 'system');

INSERT INTO priorities (id, organization_id, name, priority_level, color, status, sort_order, created_at, created_by) VALUES
    ('prio-baixa',   'org-demo', 'Baixa',   1, '#147d52', 'Ativo', 1, CURRENT_TIMESTAMP, 'system'),
    ('prio-media',   'org-demo', 'Média',   2, '#1466b8', 'Ativo', 2, CURRENT_TIMESTAMP, 'system'),
    ('prio-alta',    'org-demo', 'Alta',    3, '#8a5a06', 'Ativo', 3, CURRENT_TIMESTAMP, 'system'),
    ('prio-critica', 'org-demo', 'Crítica', 4, '#b03030', 'Ativo', 4, CURRENT_TIMESTAMP, 'system');
