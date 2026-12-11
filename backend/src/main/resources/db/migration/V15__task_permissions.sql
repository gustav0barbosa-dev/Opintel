-- V15: permissões explícitas para o módulo independente de tarefas.
INSERT INTO permissions (code, description, permission_group) VALUES
    ('tasks:read', 'Consultar tarefas da organização', 'tasks'),
    ('tasks:write', 'Criar, atribuir, atualizar e concluir tarefas', 'tasks');

INSERT INTO role_permissions (role_id, permission_code) VALUES
    ('role-admin', 'tasks:read'),
    ('role-admin', 'tasks:write'),
    ('role-manager', 'tasks:read'),
    ('role-manager', 'tasks:write'),
    ('role-analyst', 'tasks:read');
