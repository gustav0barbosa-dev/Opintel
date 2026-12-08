import { Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/app/layouts/AppLayout';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { LoginPage } from '@/features/authentication/LoginPage';
import { NotFoundPage } from '@/features/not-found/NotFoundPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { WorkflowsPage } from '@/features/workflow-management/WorkflowsPage';
import { UsersPage } from '@/features/users-management/UsersPage';
import { RolesPage } from '@/features/roles-management/RolesPage';
import { TeamsPage } from '@/features/team-management/TeamsPage';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { HelpdesksPage } from '@/features/operational-systems/HelpdesksPage';
import { HelpdeskFormPage } from '@/features/operational-systems/HelpdeskFormPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="workflows" element={<WorkflowsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="roles" element={<RolesPage />} />
        <Route path="teams" element={<TeamsPage />} />
        <Route path="configuracoes" element={<SettingsPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="onboarding" element={<OnboardingPage />} />
        <Route path="helpdesks" element={<HelpdesksPage />} />
        <Route path="helpdesks/new" element={<HelpdeskFormPage />} />
        <Route path="helpdesks/:id" element={<HelpdeskFormPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}