-- OpIntel - esquema inicial (V4)
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).
-- Flyway é a fonte de evolução do esquema; Hibernate apenas valida o mapeamento
-- (spring.jpa.hibernate.ddl-auto=validate).
--
-- Observação: colunas JSON usam VARCHAR(1000000) em vez de TEXT para manter o
-- mesmo tipo JDBC (VARCHAR) em PostgreSQL e H2, permitindo a validação do
-- Hibernate nos testes.

CREATE TABLE IF NOT EXISTS organizations (
    id          VARCHAR(64) PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    subdomain   VARCHAR(120) NOT NULL UNIQUE,
    status      VARCHAR(32)  NOT NULL DEFAULT 'Ativo',
    plan        VARCHAR(32)  NOT NULL DEFAULT 'Pro',
    created_at  TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at  TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS workflow_definitions (
    id              VARCHAR(64) PRIMARY KEY,
    organization_id VARCHAR(64) NOT NULL,
    name            VARCHAR(255) NOT NULL,
    category        VARCHAR(120),
    description     VARCHAR(2000),
    owner           VARCHAR(120),
    sla             INTEGER,
    status          VARCHAR(32) NOT NULL DEFAULT 'Rascunho',
    version         INTEGER NOT NULL DEFAULT 0,
    dirty           BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS workflow_versions (
    id                     VARCHAR(64) PRIMARY KEY,
    organization_id        VARCHAR(64) NOT NULL,
    workflow_definition_id VARCHAR(64) NOT NULL,
    version_number         INTEGER NOT NULL,
    status                 VARCHAR(32) NOT NULL DEFAULT 'Rascunho',
    published_at           TIMESTAMP WITH TIME ZONE,
    snapshot_json          VARCHAR(1000000),
    created_at             TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at             TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uk_workflow_version UNIQUE (workflow_definition_id, version_number)
);

CREATE TABLE IF NOT EXISTS workflow_stages (
    id                  VARCHAR(64) PRIMARY KEY,
    organization_id     VARCHAR(64) NOT NULL,
    workflow_version_id VARCHAR(64) NOT NULL,
    name                VARCHAR(255) NOT NULL,
    description         VARCHAR(2000),
    team                VARCHAR(120),
    sla                 INTEGER,
    approval            BOOLEAN NOT NULL DEFAULT FALSE,
    evidence            BOOLEAN NOT NULL DEFAULT FALSE,
    checklist_json      VARCHAR(1000000),
    stage_type          VARCHAR(48) NOT NULL,
    order_index         INTEGER NOT NULL DEFAULT 0,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at          TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS workflow_transitions (
    id                          VARCHAR(64) PRIMARY KEY,
    organization_id             VARCHAR(64) NOT NULL,
    workflow_version_id         VARCHAR(64) NOT NULL,
    source_stage_id             VARCHAR(64) NOT NULL,
    target_stage_id             VARCHAR(64) NOT NULL,
    condition_type              VARCHAR(32) NOT NULL DEFAULT 'FIELD_EQUALS',
    condition_field             VARCHAR(120),
    condition_operator          VARCHAR(32),
    condition_value             VARCHAR(255),
    required_evidence           BOOLEAN NOT NULL DEFAULT FALSE,
    required_approvals_json     VARCHAR(1000000),
    required_dependencies_json  VARCHAR(1000000),
    mandatory_checklist_json    VARCHAR(1000000),
    created_at                  TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at                  TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS cases (
    id                     VARCHAR(64) PRIMARY KEY,
    organization_id        VARCHAR(64) NOT NULL,
    workflow_definition_id VARCHAR(64) NOT NULL,
    workflow_version_id    VARCHAR(64) NOT NULL,
    workflow_stage_id      VARCHAR(64),
    solicitante            VARCHAR(255) NOT NULL,
    equipamento            VARCHAR(120),
    responsavel            VARCHAR(120),
    prioridade             VARCHAR(32) NOT NULL DEFAULT 'Média',
    status                 VARCHAR(32) NOT NULL DEFAULT 'Aberto',
    categoria              VARCHAR(120),
    criticidade            VARCHAR(32),
    prazo                  TIMESTAMP WITH TIME ZONE,
    data_criacao           TIMESTAMP WITH TIME ZONE NOT NULL,
    data_solucao           TIMESTAMP WITH TIME ZONE,
    data_fechamento        TIMESTAMP WITH TIME ZONE,
    tipo_fechamento        VARCHAR(32),
    rework_count           INTEGER NOT NULL DEFAULT 0,
    created_at             TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at             TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS requests (
    id                  VARCHAR(64) PRIMARY KEY,
    organization_id     VARCHAR(64) NOT NULL,
    case_id             VARCHAR(64) NOT NULL,
    workflow_version_id VARCHAR(64) NOT NULL,
    request_type        VARCHAR(32) NOT NULL,
    stage_id            VARCHAR(64),
    stage_name          VARCHAR(120),
    status              VARCHAR(32) NOT NULL DEFAULT 'pending',
    requested_by        VARCHAR(120) NOT NULL,
    requested_at        TIMESTAMP WITH TIME ZONE NOT NULL,
    justification       VARCHAR(2000),
    resolved_by         VARCHAR(120),
    resolved_at         TIMESTAMP WITH TIME ZONE,
    resolution          VARCHAR(2000),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at          TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS tasks (
    id                  VARCHAR(64) PRIMARY KEY,
    organization_id     VARCHAR(64) NOT NULL,
    case_id             VARCHAR(64) NOT NULL,
    workflow_version_id VARCHAR(64) NOT NULL,
    workflow_stage_id   VARCHAR(64) NOT NULL,
    assigned_to         VARCHAR(120),
    status              VARCHAR(32) NOT NULL DEFAULT 'Pending',
    started_at          TIMESTAMP WITH TIME ZONE,
    completed_at        TIMESTAMP WITH TIME ZONE,
    description         VARCHAR(2000),
    checklist_json      VARCHAR(1000000),
    evidence_name       VARCHAR(255),
    evidence_size       BIGINT,
    evidence_type       VARCHAR(64),
    evidence_at         TIMESTAMP WITH TIME ZONE,
    blockers_json       VARCHAR(1000000),
    priority            INTEGER NOT NULL DEFAULT 3,
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at          TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS external_dependencies (
    id                  VARCHAR(64) PRIMARY KEY,
    organization_id     VARCHAR(64) NOT NULL,
    case_id             VARCHAR(64) NOT NULL,
    dependency_type     VARCHAR(32) NOT NULL,
    description         VARCHAR(2000),
    responsible         VARCHAR(120),
    opened_at           TIMESTAMP WITH TIME ZONE NOT NULL,
    expected_resolution TIMESTAMP WITH TIME ZONE,
    resolved_at         TIMESTAMP WITH TIME ZONE,
    status              VARCHAR(32) NOT NULL DEFAULT 'Aberta',
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at          TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS approvals (
    id                  VARCHAR(64) PRIMARY KEY,
    organization_id     VARCHAR(64) NOT NULL,
    case_id             VARCHAR(64) NOT NULL,
    workflow_stage_id   VARCHAR(64) NOT NULL,
    approval_type       VARCHAR(32) NOT NULL,
    status              VARCHAR(32) NOT NULL DEFAULT 'pending',
    approved_by         VARCHAR(120),
    approved_at         TIMESTAMP WITH TIME ZONE,
    justificativa       VARCHAR(2000),
    created_at          TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at          TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS workflow_instances (
    id                     VARCHAR(64) PRIMARY KEY,
    organization_id        VARCHAR(64) NOT NULL,
    workflow_definition_id VARCHAR(64) NOT NULL,
    workflow_version_id    VARCHAR(64) NOT NULL,
    case_id                VARCHAR(64) NOT NULL,
    current_stage_id       VARCHAR(64) NOT NULL,
    started_at             TIMESTAMP WITH TIME ZONE NOT NULL,
    paused_ms              BIGINT NOT NULL DEFAULT 0,
    paused_at              TIMESTAMP WITH TIME ZONE,
    completed_at           TIMESTAMP WITH TIME ZONE,
    status                 VARCHAR(32) NOT NULL DEFAULT 'Aberto',
    created_at             TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at             TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS domain_events (
    id              VARCHAR(64) PRIMARY KEY,
    organization_id VARCHAR(64) NOT NULL,
    case_id         VARCHAR(64),
    event_type      VARCHAR(64) NOT NULL,
    actor           VARCHAR(120),
    occurred_at     TIMESTAMP WITH TIME ZONE NOT NULL,
    payload_json    VARCHAR(1000000),
    previous_state  VARCHAR(64),
    new_state       VARCHAR(64),
    justificativa   VARCHAR(2000),
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS audit_events (
    id              VARCHAR(64) PRIMARY KEY,
    organization_id VARCHAR(64) NOT NULL,
    logged_at       TIMESTAMP WITH TIME ZONE NOT NULL,
    logged_by       VARCHAR(120),
    operation       VARCHAR(32) NOT NULL,
    affected_entity VARCHAR(120) NOT NULL,
    affected_id     VARCHAR(64) NOT NULL,
    details_json    VARCHAR(1000000),
    created_at      TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at      TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_cases_org_status ON cases (organization_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_org_assigned ON tasks (organization_id, assigned_to, status);
CREATE INDEX IF NOT EXISTS idx_requests_org_status ON requests (organization_id, status);
CREATE INDEX IF NOT EXISTS idx_instances_case ON workflow_instances (case_id);
CREATE INDEX IF NOT EXISTS idx_domain_events_case ON domain_events (case_id, occurred_at);
