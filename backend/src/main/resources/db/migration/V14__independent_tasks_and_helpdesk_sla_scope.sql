-- V14: corrige a chave primária legada do catálogo SLA e permite escopo por Helpdesk.
ALTER TABLE ticket_sla_policy ADD COLUMN IF NOT EXISTS id VARCHAR(64);
UPDATE ticket_sla_policy SET id = code WHERE id IS NULL;
ALTER TABLE ticket_sla_policy ALTER COLUMN id SET NOT NULL;
-- A coluna id é preenchida com o código para registros legados; novos IDs são gerados pela aplicação.
ALTER TABLE ticket_sla_policy ADD CONSTRAINT uq_ticket_sla_policy_id UNIQUE (id);
ALTER TABLE ticket_sla_policy ADD COLUMN IF NOT EXISTS operational_system_id VARCHAR(64);
ALTER TABLE ticket_sla_policy ALTER COLUMN description TYPE VARCHAR(1000);
ALTER TABLE ticket_sla_policy
    ADD CONSTRAINT fk_ticket_sla_policy_operational_system
    FOREIGN KEY (operational_system_id) REFERENCES operational_systems (id);
CREATE INDEX IF NOT EXISTS idx_ticket_sla_policy_helpdesk
    ON ticket_sla_policy (organization_id, operational_system_id, active);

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