import { http } from './httpClient';
import type {
  AreaRequest,
  AreaView,
  CaseRequest,
  CaseView,
  CreateUserRequest,
  OperationalSystemRequest,
  OperationalSystemUpdateRequest,
  OperationalSystemView,
  OrganizationModuleView,
  OrganizationRequest,
  OrganizationSettingView,
  OrganizationView,
  PermissionView,
  RoleRequest,
  RoleView,
  TeamRequest,
  TeamView,
  SlaPolicyView,
  TaskDtos,
  UpdateModulesRequest,
  UpdateSettingsRequest,
  UpdateUserRequest,
  UserView,
  WorkflowInstanceDtos,
  WorkflowSummary,
  WorkflowDetail,
} from '@/shared/types';

export const organizationService = {
  get: () => http.get<OrganizationView>('/organization'),
  update: (request: OrganizationRequest) =>
    http.put<OrganizationView>('/organization', request),
};

export const areaService = {
  list: () => http.get<AreaView[]>('/areas'),
  create: (request: AreaRequest) => http.post<AreaView>('/areas', request),
  update: (id: string, request: AreaRequest) =>
    http.put<AreaView>(`/areas/${id}`, request),
  remove: (id: string) => http.delete<void>(`/areas/${id}`),
};

export const moduleService = {
  list: () => http.get<OrganizationModuleView[]>('/organization/modules'),
  update: (request: UpdateModulesRequest) =>
    http.put<OrganizationModuleView[]>('/organization/modules', request),
};

export const settingService = {
  list: () => http.get<OrganizationSettingView[]>('/organization/settings'),
  update: (request: UpdateSettingsRequest) =>
    http.put<OrganizationSettingView[]>('/organization/settings', request),
};

export const roleService = {
  list: () => http.get<RoleView[]>('/roles'),
  listPermissions: () => http.get<PermissionView[]>('/roles/permissions'),
  create: (request: RoleRequest) => http.post<RoleView>('/roles', request),
  update: (id: string, request: RoleRequest) =>
    http.put<RoleView>(`/roles/${id}`, request),
  remove: (id: string) => http.delete<void>(`/roles/${id}`),
};

export const userService = {
  list: () => http.get<UserView[]>('/users'),
  create: (request: CreateUserRequest) => http.post<UserView>('/users', request),
  update: (id: string, request: UpdateUserRequest) =>
    http.put<UserView>(`/users/${id}`, request),
  remove: (id: string) => http.delete<void>(`/users/${id}`),
};

export const teamService = {
  list: () => http.get<TeamView[]>('/teams'),
  create: (request: TeamRequest) => http.post<TeamView>('/teams', request),
  update: (id: string, request: TeamRequest) =>
    http.put<TeamView>(`/teams/${id}`, request),
  remove: (id: string) => http.delete<void>(`/teams/${id}`),
};

export const operationalSystemService = {
  list: () => http.get<OperationalSystemView[]>('/operational-systems'),
  get: (id: string) => http.get<OperationalSystemView>(`/operational-systems/${id}`),
  create: (request: OperationalSystemRequest) =>
    http.post<OperationalSystemView>('/operational-systems', request),
  update: (id: string, request: OperationalSystemUpdateRequest) =>
    http.put<OperationalSystemView>(`/operational-systems/${id}`, request),
};

export const caseService = {
  list: () => http.get<CaseView[]>('/cases'),
  create: (request: CaseRequest) => http.post<CaseView>('/cases', request),
};

export const slaPolicyService = {
  list: (operationalSystemId: string) =>
    http.get<SlaPolicyView[]>(`/operational-systems/${operationalSystemId}/sla-policies`),
  create: (operationalSystemId: string, request: unknown) =>
    http.post<SlaPolicyView>(`/operational-systems/${operationalSystemId}/sla-policies`, request),
  update: (operationalSystemId: string, id: string, request: unknown) =>
    http.put<SlaPolicyView>(`/operational-systems/${operationalSystemId}/sla-policies/${id}`, request),
  remove: (operationalSystemId: string, id: string) =>
    http.delete<void>(`/operational-systems/${operationalSystemId}/sla-policies/${id}`),
};

export const taskService = {
  listAll: () => http.get<TaskDtos.TaskView[]>('/tasks'),
  create: (request: TaskDtos.CreateRequest) =>
    http.post<TaskDtos.TaskView>('/tasks', request),
  listByInstance: (workflowId: string, instanceId: string) =>
    http.get<TaskDtos.TaskView[]>(`/workflows/${workflowId}/instances/${instanceId}/tasks`),
  assign: (taskId: string, assignedTo: string) =>
    http.post<TaskDtos.TaskView>(`/tasks/${taskId}/assign`, { assignedTo }),
  complete: (taskId: string, evidence: Record<string, unknown>) =>
    http.post<TaskDtos.TaskView>(`/tasks/${taskId}/complete`, evidence),
};

export const workflowService = {
  list: () => http.get<WorkflowSummary[]>('/workflows'),
  get: (id: string) => http.get<WorkflowDetail>(`/workflows/${id}`),
  createInstance: (workflowId: string, request: unknown) =>
    http.post<unknown>(`/workflows/${workflowId}/instances`, request),
};

export const workflowInstanceService = {
  list: (workflowId: string) =>
    http.get<WorkflowInstanceDtos.WorkflowInstanceView[]>(`/workflows/${workflowId}/instances`),
  create: (
    workflowId: string,
    request: { originType: string; originId: string | null },
  ) =>
    http.post<WorkflowInstanceDtos.WorkflowInstanceView>(
      `/workflows/${workflowId}/instances`,
      request,
    ),
};
