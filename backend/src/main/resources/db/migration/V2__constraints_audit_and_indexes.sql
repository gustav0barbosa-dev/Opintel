-- OpIntel - auditoria, exclusão lógica, chaves estrangeiras, constraints e índices.
-- Compatível com PostgreSQL 15+ e H2 em modo PostgreSQL (testes).

-- ---------------------------------------------------------------------------
-- 1. Campos de auditoria e exclusão lógica
-- ---------------------------------------------------------------------------
ALTER TABLE organizations          ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE organizations          ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE organizations          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE workflow_definitions   ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE workflow_definitions   ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE workflow_definitions   ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE workflow_versions      ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE workflow_versions      ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE workflow_versions      ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE workflow_stages        ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE workflow_stages        ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE workflow_stages        ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE workflow_transitions   ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE workflow_transitions   ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE workflow_transitions   ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE cases                  ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE cases                  ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE cases                  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE requests               ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE requests               ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE requests               ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE tasks                  ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE tasks                  ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE tasks                  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE external_dependencies  ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE external_dependencies  ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE external_dependencies  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE approvals              ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE approvals              ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE approvals              ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE workflow_instances     ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE workflow_instances     ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE workflow_instances     ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE domain_events          ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE domain_events          ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE domain_events          ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE audit_events           ADD COLUMN IF NOT EXISTS created_by VARCHAR(120);
ALTER TABLE audit_events           ADD COLUMN IF NOT EXISTS updated_by VARCHAR(120);
ALTER TABLE audit_events           ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- ---------------------------------------------------------------------------
-- 2. Chaves estrangeiras (evitam registros órfãos)
-- ---------------------------------------------------------------------------
ALTER TABLE workflow_definitions
    ADD CONSTRAINT fk_workflow_definitions_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);

ALTER TABLE workflow_versions
    ADD CONSTRAINT fk_workflow_versions_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE workflow_versions
    ADD CONSTRAINT fk_workflow_versions_definition
    FOREIGN KEY (workflow_definition_id) REFERENCES workflow_definitions (id);

ALTER TABLE workflow_stages
    ADD CONSTRAINT fk_workflow_stages_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE workflow_stages
    ADD CONSTRAINT fk_workflow_stages_version
    FOREIGN KEY (workflow_version_id) REFERENCES workflow_versions (id);

ALTER TABLE workflow_transitions
    ADD CONSTRAINT fk_workflow_transitions_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE workflow_transitions
    ADD CONSTRAINT fk_workflow_transitions_version
    FOREIGN KEY (workflow_version_id) REFERENCES workflow_versions (id);
ALTER TABLE workflow_transitions
    ADD CONSTRAINT fk_workflow_transitions_source_stage
    FOREIGN KEY (source_stage_id) REFERENCES workflow_stages (id);
ALTER TABLE workflow_transitions
    ADD CONSTRAINT fk_workflow_transitions_target_stage
    FOREIGN KEY (target_stage_id) REFERENCES workflow_stages (id);

ALTER TABLE cases
    ADD CONSTRAINT fk_cases_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE cases
    ADD CONSTRAINT fk_cases_definition
    FOREIGN KEY (workflow_definition_id) REFERENCES workflow_definitions (id);
ALTER TABLE cases
    ADD CONSTRAINT fk_cases_version
    FOREIGN KEY (workflow_version_id) REFERENCES workflow_versions (id);
ALTER TABLE cases
    ADD CONSTRAINT fk_cases_current_stage
    FOREIGN KEY (workflow_stage_id) REFERENCES workflow_stages (id);

ALTER TABLE requests
    ADD CONSTRAINT fk_requests_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE requests
    ADD CONSTRAINT fk_requests_case
    FOREIGN KEY (case_id) REFERENCES cases (id);
ALTER TABLE requests
    ADD CONSTRAINT fk_requests_version
    FOREIGN KEY (workflow_version_id) REFERENCES workflow_versions (id);
ALTER TABLE requests
    ADD CONSTRAINT fk_requests_stage
    FOREIGN KEY (stage_id) REFERENCES workflow_stages (id);

ALTER TABLE tasks
    ADD CONSTRAINT fk_tasks_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE tasks
    ADD CONSTRAINT fk_tasks_case
    FOREIGN KEY (case_id) REFERENCES cases (id);
ALTER TABLE tasks
    ADD CONSTRAINT fk_tasks_version
    FOREIGN KEY (workflow_version_id) REFERENCES workflow_versions (id);
ALTER TABLE tasks
    ADD CONSTRAINT fk_tasks_stage
    FOREIGN KEY (workflow_stage_id) REFERENCES workflow_stages (id);

ALTER TABLE external_dependencies
    ADD CONSTRAINT fk_external_dependencies_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE external_dependencies
    ADD CONSTRAINT fk_external_dependencies_case
    FOREIGN KEY (case_id) REFERENCES cases (id);

ALTER TABLE approvals
    ADD CONSTRAINT fk_approvals_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE approvals
    ADD CONSTRAINT fk_approvals_case
    FOREIGN KEY (case_id) REFERENCES cases (id);
ALTER TABLE approvals
    ADD CONSTRAINT fk_approvals_stage
    FOREIGN KEY (workflow_stage_id) REFERENCES workflow_stages (id);

ALTER TABLE workflow_instances
    ADD CONSTRAINT fk_workflow_instances_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE workflow_instances
    ADD CONSTRAINT fk_workflow_instances_definition
    FOREIGN KEY (workflow_definition_id) REFERENCES workflow_definitions (id);
ALTER TABLE workflow_instances
    ADD CONSTRAINT fk_workflow_instances_version
    FOREIGN KEY (workflow_version_id) REFERENCES workflow_versions (id);
ALTER TABLE workflow_instances
    ADD CONSTRAINT fk_workflow_instances_case
    FOREIGN KEY (case_id) REFERENCES cases (id);
ALTER TABLE workflow_instances
    ADD CONSTRAINT fk_workflow_instances_current_stage
    FOREIGN KEY (current_stage_id) REFERENCES workflow_stages (id);

ALTER TABLE domain_events
    ADD CONSTRAINT fk_domain_events_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);
ALTER TABLE domain_events
    ADD CONSTRAINT fk_domain_events_case
    FOREIGN KEY (case_id) REFERENCES cases (id);

ALTER TABLE audit_events
    ADD CONSTRAINT fk_audit_events_organization
    FOREIGN KEY (organization_id) REFERENCES organizations (id);

-- ---------------------------------------------------------------------------
-- 3. Constraints de unicidade e domínio
-- ---------------------------------------------------------------------------
ALTER TABLE workflow_definitions
    ADD CONSTRAINT uk_workflow_definition_org_name UNIQUE (organization_id, name);

ALTER TABLE workflow_stages
    ADD CONSTRAINT uk_workflow_stage_version_order UNIQUE (workflow_version_id, order_index);

ALTER TABLE organizations
    ADD CONSTRAINT ck_organizations_status
    CHECK (status IN ('Ativo', 'Inativo', 'Suspenso'));

ALTER TABLE organizations
    ADD CONSTRAINT ck_organizations_plan
    CHECK (plan IN ('Gratis', 'Pro', 'Enterprise'));

ALTER TABLE workflow_versions
    ADD CONSTRAINT ck_workflow_versions_number
    CHECK (version_number > 0);

ALTER TABLE workflow_stages
    ADD CONSTRAINT ck_workflow_stages_order
    CHECK (order_index >= 0);

ALTER TABLE cases
    ADD CONSTRAINT ck_cases_rework_count
    CHECK (rework_count >= 0);

ALTER TABLE workflow_instances
    ADD CONSTRAINT ck_workflow_instances_paused_ms
    CHECK (paused_ms >= 0);

-- ---------------------------------------------------------------------------
-- 4. Índices para consultas por organização, status e responsável
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_workflow_definitions_org_status
    ON workflow_definitions (organization_id, status);

CREATE INDEX IF NOT EXISTS idx_workflow_versions_definition_status
    ON workflow_versions (workflow_definition_id, status);

CREATE INDEX IF NOT EXISTS idx_workflow_stages_version_order
    ON workflow_stages (workflow_version_id, order_index);

CREATE INDEX IF NOT EXISTS idx_workflow_transitions_version_source
    ON workflow_transitions (workflow_version_id, source_stage_id);

CREATE INDEX IF NOT EXISTS idx_cases_org_responsavel
    ON cases (organization_id, responsavel);
CREATE INDEX IF NOT EXISTS idx_cases_org_prioridade
    ON cases (organization_id, prioridade);
CREATE INDEX IF NOT EXISTS idx_cases_org_prazo
    ON cases (organization_id, prazo);
CREATE INDEX IF NOT EXISTS idx_cases_version
    ON cases (workflow_version_id);

CREATE INDEX IF NOT EXISTS idx_requests_org_case
    ON requests (organization_id, case_id);

CREATE INDEX IF NOT EXISTS idx_tasks_org_case
    ON tasks (organization_id, case_id);
CREATE INDEX IF NOT EXISTS idx_tasks_version
    ON tasks (workflow_version_id);

CREATE INDEX IF NOT EXISTS idx_external_dependencies_org_status
    ON external_dependencies (organization_id, status);
CREATE INDEX IF NOT EXISTS idx_external_dependencies_case
    ON external_dependencies (case_id, status);

CREATE INDEX IF NOT EXISTS idx_approvals_org_case
    ON approvals (organization_id, case_id, status);

CREATE INDEX IF NOT EXISTS idx_workflow_instances_org_case
    ON workflow_instances (organization_id, case_id);
CREATE INDEX IF NOT EXISTS idx_workflow_instances_org_status
    ON workflow_instances (organization_id, status);

CREATE INDEX IF NOT EXISTS idx_domain_events_org_case
    ON domain_events (organization_id, case_id, occurred_at);

CREATE INDEX IF NOT EXISTS idx_audit_events_org_logged
    ON audit_events (organization_id, logged_at);
CREATE INDEX IF NOT EXISTS idx_audit_events_entity
    ON audit_events (affected_entity, affected_id);
