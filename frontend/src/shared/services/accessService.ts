import { http } from './httpClient';
import type {
  CaseRequest,
  CaseView,
  OperationalSystemRequest,
  OperationalSystemUpdateRequest,
  OperationalSystemView,
  OrganizationRequest,
  OrganizationView,
  PermissionView,
  RoleView,
  TeamRequest,
  TeamView,
  UserRequest,
  UserView,
} from '@/shared/types';

export const organizationService = {
  get: () => http.get<OrganizationView>('/organization'),
  update: (request: OrganizationRequest) =>
    http.put<OrganizationView>('/organization', request),
};

export const roleService = {
  list: () => http.get<RoleView[]>('/roles'),
  listPermissions: () => http.get<PermissionView[]>('/roles/permissions'),
  create: (request: Omit<RoleView, 'id' | 'systemRole' | 'permissions'> & { permissions: string[] }) =>
    http.post<RoleView>('/roles', request),
  update: (id: string, request: { code: string; name: string; description: string; permissions: string[] }) =>
    http.put<RoleView>(`/roles/${id}`, request),
  remove: (id: string) => http.delete<void>(`/roles/${id}`),
};

export const userService = {
  list: () => http.get<UserView[]>('/users'),
  create: (request: UserRequest & { password: string }) =>
    http.post<UserView>('/users', request),
  update: (id: string, request: UserRequest) =>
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
