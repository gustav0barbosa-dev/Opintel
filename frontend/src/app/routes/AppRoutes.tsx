import { Route, Routes } from 'react-router-dom';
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
import { UsersPage } from '@/features/users-management/UsersPage';
import { RolesPage } from '@/features/roles-management/RolesPage';
import { TeamsPage } from '@/features/team-management/TeamsPage';
import { CatalogPage } from '@/features/catalog/CatalogPage';
import { CasesPage } from '@/features/cases/CasesPage';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { OrganizationPage } from '@/features/organization/OrganizationPage';
import { HelpdesksPage } from '@/features/operational-systems/HelpdesksPage';
import { HelpdeskFormPage } from '@/features/operational-systems/HelpdeskFormPage';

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
          <Route path="helpdesks" element={<HelpdesksPage />} />
          <Route path="helpdesks/new" element={<HelpdeskFormPage />} />
          <Route path="helpdesks/:id" element={<HelpdeskFormPage />} />
          <Route path="formularios" element={<FormsPage />} />
          <Route path="formularios/:id" element={<FormBuilderPage />} />
          <Route path="workflows" element={<WorkflowsPage />} />
          <Route path="workflows/:id" element={<WorkflowEditorPage />} />
          <Route path="casos" element={<CasesPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="roles" element={<RolesPage />} />
          <Route path="teams" element={<TeamsPage />} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="organizacao" element={<OrganizationPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
