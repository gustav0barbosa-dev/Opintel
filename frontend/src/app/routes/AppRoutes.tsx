import { Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/app/layouts/AppLayout';
import { CasesPage } from '@/features/cases/CasesPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { LoginPage } from '@/features/authentication/LoginPage';
import { NotFoundPage } from '@/features/not-found/NotFoundPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import { WorkflowsPage } from '@/features/workflow-management/WorkflowsPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="workflows" element={<WorkflowsPage />} />
        <Route path="casos" element={<CasesPage />} />
        <Route path="configuracoes" element={<SettingsPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
