-- V14: tabel ativa de políticas SLA por Helpdesk e desacoplamento de Tasks.
-- V5 foi arquivada em V11; não reutilizar legacy_ticket_sla_policy.

CREATE TABLE IF NOT EXISTS sla_policies (
    id VARCHAR(64) PRIMARY KEY,
    organization_id VARCHAR(64) NOT NULL,
    operational_system_id VARCHAR(64) NOT NULL,
    code VARCHAR(64) NOT NULL,
    description VARCHAR(1000),
    pause_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    business_hours_only BOOLEAN NOT NULL DEFAULT TRUE,
    sla_minutes INTEGER,
    sort_order INTEGER NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE,
    created_by VARCHAR(120),
    updated_by VARCHAR(120),
    deleted_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT uq_sla_policies_helpdesk_code
        UNIQUE (organization_id, operational_system_id, code),
    CONSTRAINT fk_sla_policies_organization
        FOREIGN KEY (organization_id) REFERENCES organizations (id),
    CONSTRAINT fk_sla_policies_helpdesk
        FOREIGN KEY (operational_system_id) REFERENCES operational_systems (id)
);

CREATE INDEX IF NOT EXISTS idx_sla_policies_helpdesk
    ON sla_policies (organization_id, operational_system_id, active);

-- Tarefas podem existir sem Case ou Workflow; a instância, quando presente,
-- identifica inequivocamente a execução a que a tarefa pertence.
ALTER TABLE tasks ALTER COLUMN case_id DROP NOT NULL;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS workflow_instance_id VARCHAR(64);
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS evidence_json VARCHAR(1000000);
ALTER TABLE tasks
    ADD CONSTRAINT fk_tasks_workflow_instance
    FOREIGN KEY (workflow_instance_id) REFERENCES workflow_instances (id);
CREATE INDEX IF NOT EXISTS idx_tasks_instance_stage
    ON tasks (organization_id, workflow_instance_id, workflow_stage_id, status);