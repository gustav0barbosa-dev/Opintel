-- OpIntel - catálogos do Helpdesk configuráveis por organização.
-- Migração V5: tipos, categorias, prioridades, status e políticas de SLA.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

-- ---------------------------------------------------------------------------
-- 1. Tipos de ticket (ex.: problema, solicitação, manutenção)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ticket_type (
    code              VARCHAR(64)  PRIMARY KEY,
    description       VARCHAR(255) NOT NULL,
    organization_id   VARCHAR(64)  NOT NULL,
    sort_order        INTEGER      NOT NULL DEFAULT 0,
    active            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at        TIMESTAMP WITH TIME ZONE,
    created_by        VARCHAR(120),
    updated_by        VARCHAR(120),
    deleted_at        TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_ticket_type_org_code UNIQUE (organization_id, code)
);

-- ---------------------------------------------------------------------------
-- 2. Categorias de ticket (ex.: equipamento, software, documento)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ticket_category (
    code              VARCHAR(64)  PRIMARY KEY,
    description       VARCHAR(255) NOT NULL,
    organization_id   VARCHAR(64)  NOT NULL,
    sort_order        INTEGER      NOT NULL DEFAULT 0,
    active            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at        TIMESTAMP WITH TIME ZONE,
    created_by        VARCHAR(120),
    updated_by        VARCHAR(120),
    deleted_at        TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_ticket_category_org_code UNIQUE (organization_id, code)
);

-- ---------------------------------------------------------------------------
-- 3. Prioridades do helpdesk (configuráveis por organização).
--    Nota: o projeto já possui Priority (nível 1-9), este catálogo
--        traz níveis e prazos de SLA específicos do helpdesk.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ticket_priority (
    code              VARCHAR(64)  PRIMARY KEY,
    name              VARCHAR(60)  NOT NULL,
    level             INTEGER      NOT NULL,
    color             VARCHAR(24),
    sla_duration_min  INTEGER,           -- prazo em minutos
    organization_id   VARCHAR(64)  NOT NULL,
    sort_order        INTEGER      NOT NULL DEFAULT 0,
    active            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at        TIMESTAMP WITH TIME ZONE,
    created_by        VARCHAR(120),
    updated_by        VARCHAR(120),
    deleted_at        TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_ticket_priority_org_code UNIQUE (organization_id, code)
);

-- ---------------------------------------------------------------------------
-- 4. Status do ticket (ex.: aberto, em andamento, concluído).
--    Diferente do status de tarefa ou da execução do workflow.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ticket_status (
    code              VARCHAR(32)  PRIMARY KEY,
    description       VARCHAR(120) NOT NULL,
    organization_id   VARCHAR(64)  NOT NULL,
    sort_order        INTEGER      NOT NULL DEFAULT 0,
    active            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at        TIMESTAMP WITH TIME ZONE,
    created_by        VARCHAR(120),
    updated_by        VARCHAR(120),
    deleted_at        TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_ticket_status_org_code UNIQUE (organization_id, code)
);

-- ---------------------------------------------------------------------------
-- 5. Políticas de SLA (pausas, calendário, condições).
--    Controla como o SLA é computado no WorkflowInstance (paused_ms).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ticket_sla_policy (
    code              VARCHAR(64)  PRIMARY KEY,
    description       VARCHAR(255),
    organization_id   VARCHAR(64)  NOT NULL,
    pause_enabled     BOOLEAN      NOT NULL DEFAULT TRUE,
    business_hours_only BOOLEAN      NOT NULL DEFAULT TRUE,
    SLA_minutes       INTEGER,           -- prazo total em minutos quando ativo
    sort_order        INTEGER      NOT NULL DEFAULT 0,
    active            BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at        TIMESTAMP WITH TIME ZONE,
    created_by        VARCHAR(120),
    updated_by        VARCHAR(120),
    deleted_at        TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_ticket_sla_org_code UNIQUE (organization_id, code)
);

-- ---------------------------------------------------------------------------
-- 6. Índices para consultas frequentes
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_ticket_type_organization
    ON ticket_type (organization_id, active);

CREATE INDEX IF NOT EXISTS idx_ticket_category_organization
    ON ticket_category (organization_id, active);

CREATE INDEX IF NOT EXISTS idx_ticket_priority_organization
    ON ticket_priority (organization_id, active);

CREATE INDEX IF NOT EXISTS idx_ticket_status_organization
    ON ticket_status (organization_id, active);

CREATE INDEX IF NOT EXISTS idx_ticket_sla_organization
    ON ticket_sla_policy (organization_id, active);

-- ---------------------------------------------------------------------------
-- 7. Seed inicial (opcional): tipos, categorias e prioridades
--    para demonstração. Ajuste os valores conforme a necessidade da sua
--    organização. O status 'Aberto' já existe no Case status hardcoded.
-- ---------------------------------------------------------------------------

-- Tipos de ticket
INSERT INTO ticket_type (code, description, organization_id, sort_order, active, created_at, created_by)
VALUES
    ('problema',   'Problema operacional',          'org-demo', 1, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('solicitacao','Solicitação de serviço',       'org-demo', 2, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('manutencao', 'Manutenção de equipamento',    'org-demo', 3, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('relatorio',  'Solicitação de relatório',     'org-demo', 4, TRUE, CURRENT_TIMESTAMP, 'system');

-- Categorias de ticket
INSERT INTO ticket_category (code, description, organization_id, sort_order, active, created_at, created_by)
VALUES
    ('equipamento','Problema em equipamento',        'org-demo', 1, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('software',   'Issue em sistema/software',    'org-demo', 2, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('documento',  'Solicitação de documento',     'org-demo', 3, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('rede',       'Problema de rede/conectividade', 'org-demo', 4, TRUE, CURRENT_TIMESTAMP, 'system');

-- Prioridades do helpdesk (com duração de SLA em minutos)
INSERT INTO ticket_priority (code, name, level, color, sla_duration_min, organization_id, sort_order, active, created_at, created_by)
VALUES
    ('baixa',   'Baixa',      1, '#147d52', 240, 'org-demo', 1, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('media',   'Média',      2, '#1466b8', 120, 'org-demo', 2, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('alta',    'Alta',       3, '#8a5a06',  48,  'org-demo', 3, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('critica', 'Crítica',    4, '#b03030',  24,  'org-demo', 4, TRUE, CURRENT_TIMESTAMP, 'system');

-- Status do ticket
INSERT INTO ticket_status (code, description, organization_id, sort_order, active, created_at, created_by)
VALUES
    ('aberto',     'Aberto',          'org-demo', 1, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('andamento','Em andamento',    'org-demo', 2, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('concluido','Concluído',       'org-demo', 3, TRUE, CURRENT_TIMESTAMP, 'system'),
    ('cancelado','Cancelado',       'org-demo', 4, TRUE, CURRENT_TIMESTAMP, 'system');

-- Políticas de SLA
INSERT INTO ticket_sla_policy (code, description, organization_id, pause_enabled, business_hours_only, SLA_minutes, sort_order, active, created_at, created_by)
VALUES
    ('padrao',   'SLA padrão da organização', 'org-demo', TRUE, TRUE, 1440, 1, TRUE, CURRENT_TIMESTAMP, 'system'),  -- 24h
    ('urgente',  'SLA urgente',            'org-demo', TRUE, TRUE,  480, 2, TRUE, CURRENT_TIMESTAMP, 'system'),  -- 8h
    ('flexivel', 'SLA flexível (pausas permitidas)', 'org-demo', TRUE, FALSE, 2880, 3, TRUE, CURRENT_TIMESTAMP, 'system'); -- 48h