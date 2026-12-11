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
  areaId: string | null;
  areaName: string | null;
  members: TeamMemberView[];
  createdAt: string;
  updatedAt: string | null;
}

export interface TeamRequest {
  name: string;
  description: string;
  status: string;
  areaId?: string | null;
  memberIds: string[];
}

export interface AreaMemberView {
  id: string;
  name: string;
  email: string;
}

export interface AreaView {
  id: string;
  name: string;
  description: string | null;
  status: string;
  parentAreaId: string | null;
  allowChildren: boolean;
  members: AreaMemberView[];
  teamIds: string[];
  createdAt: string;
  updatedAt: string | null;
}

export interface AreaRequest {
  name: string;
  description: string;
  status: string;
  parentAreaId?: string | null;
  allowChildren: boolean;
  memberIds: string[];
}

export interface OrganizationModuleView {
  code: string;
  name: string;
  description: string;
  group: string;
  enabled: boolean;
}

export interface UpdateModulesRequest {
  modules: Record<string, boolean>;
}

export interface OrganizationSettingView {
  key: string;
  label: string;
  description: string;
  group: string;
  type: 'TEXT' | 'NUMBER' | 'BOOLEAN';
  value: string;
  defaultValue: string;
}

export interface UpdateSettingsRequest {
  settings: Record<string, string>;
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
  operationalSystemId: string | null;
  ticketTypeId: string | null;
  workflowDefinitionId: string | null;
  workflowVersionId: string | null;
  workflowStageId: string | null;
  solicitante: string;
  equipamento: string | null;
  descricao: string | null;
  categoria: string | null;
  prioridade: string;
  status: string;
  areaId: string | null;
  dataCriacao: string;
  formAnswersJson: string | null;
}

export interface CaseRequest {
  solicitante: string;
  equipamento: string;
  descricao: string;
  /** Opcional quando um ticketTypeId resolve o Helpdesk. */
  operationalSystemId?: string;
  /** Tipo configurado que resolve Helpdesk, workflow e padrões. */
  ticketTypeId?: string;
  /** Opcional: sem workflow o ticket opera apenas no Helpdesk. */
  workflowDefinitionId?: string;
  areaId?: string;
  categoria?: string;
  prioridade?: string;
  status?: string;
  formAnswersJson?: string;
}

export interface TicketTypeView {
  id: string;
  name: string;
  code: string;
  description: string | null;
  operationalSystemId: string | null;
  formDefinitionId: string | null;
  workflowDefinitionId: string | null;
  defaultCategoryId: string | null;
  defaultPriorityId: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface TicketTypeRequest {
  name: string;
  code: string;
  description: string;
  operationalSystemId?: string;
  formDefinitionId?: string;
  workflowDefinitionId?: string;
  defaultCategoryId?: string;
  defaultPriorityId?: string;
  active: boolean;
}

export interface SlaPolicyView {
  id: string;
  operationalSystemId: string;
  code: string;
  description: string | null;
  pauseEnabled: boolean;
  businessHoursOnly: boolean;
  slaMinutes: number | null;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export namespace TaskDtos {
  export interface TaskView {
    id: string;
    caseId: string | null;
    workflowInstanceId: string | null;
    workflowVersionId: string | null;
    workflowStageId: string | null;
    assignedTo: string | null;
    status: string;
    priority: number;
    startedAt: string | null;
    completedAt: string | null;
    description: string | null;
    checklistJson: string | null;
    evidenceJson: string | null;
  }

  export interface CreateRequest {
    description: string;
    priority?: number;
    assignedTo?: string | null;
    caseId?: string | null;
    workflowInstanceId?: string | null;
  }
}

export namespace WorkflowInstanceDtos {
  export interface WorkflowInstanceView {
    id: string;
    workflowDefinitionId: string;
    workflowVersionId: string;
    currentStageId: string;
    originType: string;
    originId: string | null;
    startedAt: string;
    completedAt: string | null;
    status: string;
    pausedMs: number;
  }
}
