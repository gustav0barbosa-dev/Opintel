-- OpIntel - dados iniciais mínimos para desenvolvimento e demonstração.
-- A organização de demonstração é criada com um workflow publicado de exemplo.
-- Papéis, usuários e permissões serão criados na Fase 1 (cadastros estruturais).

INSERT INTO organizations (id, name, subdomain, status, plan, created_at, updated_at, created_by, updated_by)
VALUES ('org-demo', 'Organização Demonstração', 'demo', 'Ativo', 'Pro', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed');

INSERT INTO workflow_definitions
    (id, organization_id, name, category, description, owner, sla, status, version, dirty, created_at, updated_at, created_by, updated_by)
VALUES
    ('wf-spprev-demo', 'org-demo', 'Fluxo SPPREV (demonstração)', 'SPPREV',
     'Workflow de exemplo com as etapas mínimas do fluxo SPPREV.', 'Coordenação', 24,
     'Publicado', 1, FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed');

INSERT INTO workflow_versions
    (id, organization_id, workflow_definition_id, version_number, status, published_at, snapshot_json, created_at, updated_at, created_by, updated_by)
VALUES
    ('wfv-spprev-demo-v1', 'org-demo', 'wf-spprev-demo', 1, 'Publicado', CURRENT_TIMESTAMP, '{}',
     CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed');

INSERT INTO workflow_stages
    (id, organization_id, workflow_version_id, name, description, team, sla, approval, evidence, checklist_json, stage_type, order_index, created_at, updated_at, created_by, updated_by)
VALUES
    ('stg-spprev-abertura', 'org-demo', 'wfv-spprev-demo-v1', 'Abertura', NULL, 'Atendimento', 1, FALSE, FALSE, NULL, 'Abertura', 0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('stg-spprev-triagem', 'org-demo', 'wfv-spprev-demo-v1', 'Triagem', NULL, 'Triagem', 2, FALSE, FALSE, NULL, 'Triagem', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('stg-spprev-execucao', 'org-demo', 'wfv-spprev-demo-v1', 'Execução', NULL, 'Técnica', 8, FALSE, TRUE, NULL, 'Execução', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('stg-spprev-encerramento', 'org-demo', 'wfv-spprev-demo-v1', 'Encerramento', NULL, 'Coordenação', 1, TRUE, FALSE, NULL, 'Encerramento', 3, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed');

INSERT INTO workflow_transitions
    (id, organization_id, workflow_version_id, source_stage_id, target_stage_id, condition_type, condition_field, condition_operator, condition_value, required_evidence, required_approvals_json, required_dependencies_json, mandatory_checklist_json, created_at, updated_at, created_by, updated_by)
VALUES
    ('trn-spprev-abertura-triagem', 'org-demo', 'wfv-spprev-demo-v1', 'stg-spprev-abertura', 'stg-spprev-triagem', 'FIELD_EQUALS', 'status', 'EQUALS', 'Aberto', FALSE, NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('trn-spprev-triagem-execucao', 'org-demo', 'wfv-spprev-demo-v1', 'stg-spprev-triagem', 'stg-spprev-execucao', 'FIELD_EQUALS', 'status', 'EQUALS', 'Classificado', FALSE, NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed'),
    ('trn-spprev-execucao-encerramento', 'org-demo', 'wfv-spprev-demo-v1', 'stg-spprev-execucao', 'stg-spprev-encerramento', 'FIELD_EQUALS', 'status', 'EQUALS', 'Concluido', TRUE, NULL, NULL, NULL, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 'seed', 'seed');
