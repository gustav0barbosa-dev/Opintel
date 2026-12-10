-- OpIntel - purga manual do tenant de demonstração.
--
-- NÃO é uma migração Flyway: este arquivo fica fora de `db/migration` e nunca
-- é executado automaticamente. Use-o apenas em ambientes que não devem manter
-- a organização `org-demo`, os usuários de demonstração e os fluxos/fluxos de
-- exemplo criados pelas migrações V3/V4/V5.
--
-- A suíte de testes depende do tenant demo (AuthFlowTest, TenantTicketFlowTest,
-- etc.). Por isso o seed continua sendo aplicado em dev/test; a remoção em
-- produção é uma decisão operacional explícita.
--
-- Execute manualmente em um banco de produção já migrado:
--   psql "$DB_URL" -U "$DB_USERNAME" -f purge_demo_tenant.sql

BEGIN;

-- 1. Dados operacionais
DELETE FROM audit_events         WHERE organization_id = 'org-demo';
DELETE FROM domain_events        WHERE organization_id = 'org-demo';
DELETE FROM approvals            WHERE organization_id = 'org-demo';
DELETE FROM external_dependencies WHERE organization_id = 'org-demo';
DELETE FROM requests             WHERE organization_id = 'org-demo';
DELETE FROM tasks                WHERE organization_id = 'org-demo';
DELETE FROM workflow_instances   WHERE organization_id = 'org-demo';
DELETE FROM cases                WHERE organization_id = 'org-demo';
DELETE FROM ticket_types         WHERE organization_id = 'org-demo';

-- 2. Configuração de workflow e formulários
DELETE FROM workflow_transitions WHERE organization_id = 'org-demo';
DELETE FROM workflow_stages      WHERE organization_id = 'org-demo';
DELETE FROM workflow_versions    WHERE organization_id = 'org-demo';
DELETE FROM workflow_definitions WHERE organization_id = 'org-demo';
DELETE FROM form_versions        WHERE organization_id = 'org-demo';
DELETE FROM form_definitions     WHERE organization_id = 'org-demo';

-- 3. Catálogos legados arquivados pela V11
DELETE FROM legacy_ticket_type        WHERE organization_id = 'org-demo';
DELETE FROM legacy_ticket_category    WHERE organization_id = 'org-demo';
DELETE FROM legacy_ticket_priority    WHERE organization_id = 'org-demo';
DELETE FROM legacy_ticket_status      WHERE organization_id = 'org-demo';
DELETE FROM legacy_ticket_sla_policy  WHERE organization_id = 'org-demo';

-- 4. Estrutura organizacional (equipes, áreas, usuários e papéis)
DELETE FROM role_permissions
    WHERE role_id IN (SELECT id FROM roles WHERE organization_id = 'org-demo');
DELETE FROM app_user_roles
    WHERE user_id IN (SELECT id FROM app_users WHERE organization_id = 'org-demo');
DELETE FROM team_members
    WHERE team_id IN (SELECT id FROM teams WHERE organization_id = 'org-demo');
DELETE FROM area_members
    WHERE area_id IN (SELECT id FROM areas WHERE organization_id = 'org-demo');
DELETE FROM area_teams
    WHERE area_id IN (SELECT id FROM areas WHERE organization_id = 'org-demo');

DELETE FROM teams   WHERE organization_id = 'org-demo';
UPDATE areas SET parent_area_id = NULL WHERE organization_id = 'org-demo';
DELETE FROM areas   WHERE organization_id = 'org-demo';
DELETE FROM app_users WHERE organization_id = 'org-demo';
DELETE FROM roles   WHERE organization_id = 'org-demo';

-- 5. Catálogos e Helpdesks
DELETE FROM categories         WHERE organization_id = 'org-demo';
DELETE FROM priorities         WHERE organization_id = 'org-demo';
DELETE FROM operational_systems WHERE organization_id = 'org-demo';

-- 6. Organização
DELETE FROM organizations WHERE id = 'org-demo';

COMMIT;
