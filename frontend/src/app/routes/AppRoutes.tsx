import { Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AppLayout } from '@/app/layouts/AppLayout';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { LoginPage } from '@/features/authentication/LoginPage';
import { RegisterPage } from '@/features/authentication/RegisterPage';
import { RequireAuth } from '@/features/authentication/RequireAuth';
import { NotFoundPage } from '@/features/not-found/NotFoundPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { WorkflowsPage } from '@/features/workflow-management/WorkflowsPage';
import { WorkflowEditorPage } from '@/features/workflow-management/WorkflowEditorPage';
import { FormsPage } from '@/features/forms/FormsPage';
import { FormBuilderPage } from '@/features/forms/FormBuilderPage';
import { TicketTypesPage } from '@/features/ticket-types/TicketTypesPage';
import { UsersPage } from '@/features/users-management/UsersPage';
import { RolesPage } from '@/features/roles-management/RolesPage';
import { TeamsPage } from '@/features/team-management/TeamsPage';
import { CatalogPage } from '@/features/catalog/CatalogPage';
import { CasesPage } from '@/features/cases/CasesPage';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { OrganizationPage } from '@/features/organization/OrganizationPage';
import { HelpdesksPage } from '@/features/operational-systems/HelpdesksPage';
import { HelpdeskFormPage } from '@/features/operational-systems/HelpdeskFormPage';
import { AreasPage } from '@/features/areas/AreasPage';
import { ModulesPage } from '@/features/organization-access/ModulesPage';
import { RequireAccess } from '@/features/organization-access/RequireAccess';
import { TaskPage } from '@/features/workflow-management/TaskPage';
import { WorkflowInstancePage } from '@/features/workflow-management/WorkflowInstancePage';
import { SlaPolicyPage } from '@/features/operational-systems/SlaPolicyPage';

function Access({
  permission,
  module,
  children,
}: {
  permission?: string;
  module?: string;
  children: ReactNode;
}) {
  return (
    <RequireAccess permission={permission} module={module}>
      {children}
    </RequireAccess>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* Rotas públicas */}
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />

        {/* Rotas protegidas pela sessão */}
        <Route element={<RequireAuth />}>
          <Route index element={<DashboardPage />} />
          <Route path="onboarding" element={<OnboardingPage />} />
          <Route
            path="helpdesks"
            element={<Access module="HELPDESK" permission="helpdesks:read"><HelpdesksPage /></Access>}
          />
          <Route
            path="helpdesks/new"
            element={<Access module="HELPDESK" permission="helpdesks:write"><HelpdeskFormPage /></Access>}
          />
          <Route
            path="helpdesks/:id"
            element={<Access module="HELPDESK" permission="helpdesks:read"><HelpdeskFormPage /></Access>}
          />
          <Route
            path="formularios"
            element={<Access module="FORMS" permission="forms:read"><FormsPage /></Access>}
          />
          <Route
            path="formularios/:id"
            element={<Access module="FORMS" permission="forms:read"><FormBuilderPage /></Access>}
          />
          <Route
            path="workflows"
            element={<Access module="WORKFLOW" permission="workflows:read"><WorkflowsPage /></Access>}
          />
          <Route
            path="workflows/:id"
            element={<Access module="WORKFLOW" permission="workflows:read"><WorkflowEditorPage /></Access>}
          />
          <Route
            path="casos"
            element={<Access module="CASES" permission="cases:read"><CasesPage /></Access>}
          />
          <Route path="users" element={<Access permission="users:read"><UsersPage /></Access>} />
          <Route path="roles" element={<Access permission="roles:read"><RolesPage /></Access>} />
          <Route path="areas" element={<Access permission="areas:read"><AreasPage /></Access>} />
          <Route path="teams" element={<Access permission="teams:read"><TeamsPage /></Access>} />
          <Route
            path="catalog"
            element={<Access module="CATALOG" permission="catalogs:read"><CatalogPage /></Access>}
          />
          <Route path="workflows/:id/instances"
            element={<Access module="WORKFLOW" permission="workflows:execute"><WorkflowInstancePage /></Access>}
          />
          <Route path="tasks"
            element={<Access module="WORKFLOW" permission="tasks:read"><TaskPage /></Access>}
          />
          <Route path="helpdesks/:id/sla-policies"
            element={<Access module="HELPDESK" permission="helpdesks:read"><SlaPolicyPage /></Access>}
          />
          <Route path="tipos-de-ticket"
            element={<Access module="TICKET_TYPES" permission="ticket-types:read"><TicketTypesPage /></Access>}
          />
          <Route path="organizacao" element={<Access permission="organization:read"><OrganizationPage /></Access>} />
          <Route path="modulos" element={<Access permission="modules:read"><ModulesPage /></Access>} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
