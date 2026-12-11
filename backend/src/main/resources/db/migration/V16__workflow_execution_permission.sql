-- V16: permissão explícita para executar instâncias de workflow.
INSERT INTO permissions (code, description, permission_group) VALUES
    ('workflows:execute', 'Iniciar, avançar e executar instâncias de workflow', 'workflows');

INSERT INTO role_permissions (role_id, permission_code) VALUES
    ('role-admin', 'workflows:execute'),
    ('role-manager', 'workflows:execute'),
    ('role-analyst', 'workflows:execute');
