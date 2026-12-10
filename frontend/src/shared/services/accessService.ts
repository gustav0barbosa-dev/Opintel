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
  UpdateModulesRequest,
  UpdateSettingsRequest,
  UpdateUserRequest,
  UserView,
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
