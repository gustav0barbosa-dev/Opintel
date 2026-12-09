export interface StageView {
  id: string;
  name: string;
  description: string | null;
  team: string | null;
  sla: number | null;
  approval: boolean;
  evidence: boolean;
  checklist: string[];
  type: string;
  orderIndex: number;
}

export interface TransitionView {
  id: string;
  sourceStageId: string;
  targetStageId: string;
  conditionType: string;
  conditionField: string | null;
  conditionOperator: string | null;
  conditionValue: string | null;
  requiredEvidence: boolean;
  requiredApprovals: string[];
  requiredDependencies: string[];
  mandatoryChecklist: string[];
}

export interface VersionSummary {
  id: string;
  versionNumber: number;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  editable: boolean;
}

export interface VersionView extends VersionSummary {
  stages: StageView[];
  transitions: TransitionView[];
}

export interface WorkflowSummary {
  id: string;
  name: string;
  operationalSystemId: string | null;
  category: string | null;
  description: string | null;
  owner: string | null;
  sla: number | null;
  status: string;
  version: number;
  dirty: boolean;
  hasDraft: boolean;
  draftVersionNumber: number | null;
  publishedVersionNumber: number | null;
  updatedAt: string | null;
}

export interface WorkflowDetail {
  definition: WorkflowSummary;
  version: VersionView;
  versions: VersionSummary[];
}

export interface WorkflowRequest {
  name: string;
  category: string;
  description: string;
  owner: string;
  sla: number | null;
  operationalSystemId?: string | null;
}

export interface StageRequest {
  id?: string;
  name: string;
  description: string;
  team: string;
  sla: number | null;
  approval: boolean;
  evidence: boolean;
  checklist: string[];
  type: string;
}

export interface TransitionRequest {
  id?: string;
  sourceStageId: string;
  targetStageId: string;
  conditionType: string;
  conditionField: string;
  conditionOperator: string;
  conditionValue: string;
  requiredEvidence: boolean;
  requiredApprovals: string[];
  requiredDependencies: string[];
  mandatoryChecklist: string[];
}

export interface SaveDraftRequest extends WorkflowRequest {
  stages: StageRequest[];
  transitions: TransitionRequest[];
}
