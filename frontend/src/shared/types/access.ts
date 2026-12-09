export interface PermissionView {
  code: string;
  description: string;
  group: string;
}

export interface RoleView {
  id: string;
  code: string;
  name: string;
  description: string | null;
  systemRole: boolean;
  permissions: PermissionView[];
}

export interface RoleSummary {
  id: string;
  code: string;
  name: string;
}

export interface UserView {
  id: string;
  name: string;
  email: string;
  status: string;
  roles: RoleSummary[];
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface UserRequest {
  name: string;
  email: string;
  status?: string;
  roleIds: string[];
  password?: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
  roleIds: string[];
}

export interface UpdateUserRequest {
  name: string;
  email: string;
  status: string;
  roleIds: string[];
  password?: string;
}

export interface RoleRequest {
  code: string;
  name: string;
  description: string;
  permissions: string[];
}

export interface TeamMemberView {
  id: string;
  name: string;
  email: string;
}

export interface TeamView {
  id: string;
  name: string;
  description: string | null;
  status: string;
  members: TeamMemberView[];
  createdAt: string;
  updatedAt: string | null;
}

export interface TeamRequest {
  name: string;
  description: string;
  status: string;
  memberIds: string[];
}

export interface CategoryView {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
  status: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface CategoryRequest {
  name: string;
  description: string;
  color: string;
  status: string;
  sortOrder: number;
}

export interface PriorityView {
  id: string;
  name: string;
  level: number;
  color: string | null;
  status: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string | null;
}

export interface PriorityRequest {
  name: string;
  level: number;
  color: string;
  status: string;
  sortOrder: number;
}

export interface OrganizationView {
  id: string;
  name: string;
  subdomain: string;
  status: string;
  plan: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface OrganizationRequest {
  name: string;
  subdomain: string;
  status: string;
  plan: string;
}

export interface OperationalSystemView {
  id: string;
  name: string;
  code: string;
  description: string | null;
  purpose: string | null;
  status: string;
  createdAt: string;
  updatedAt: string | null;
}

export interface OperationalSystemRequest {
  name: string;
  code: string;
  description: string;
  purpose: string;
}

export interface OperationalSystemUpdateRequest extends OperationalSystemRequest {
  status: string;
}

export interface CaseView {
  id: string;
  operationalSystemId: string;
  workflowDefinitionId: string;
  workflowVersionId: string;
  workflowStageId: string | null;
  solicitante: string;
  equipamento: string | null;
  descricao: string | null;
  categoria: string | null;
  prioridade: string;
  status: string;
  areaId: string | null;
  dataCriacao: string;
}

export interface CaseRequest {
  solicitante: string;
  equipamento: string;
  descricao: string;
  operationalSystemId: string;
  workflowDefinitionId: string;
  areaId?: string;
  categoria?: string;
  prioridade?: string;
  status?: string;
}
