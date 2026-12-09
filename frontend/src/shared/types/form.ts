export interface FormSummary {
  id: string;
  name: string;
  code: string;
  description: string | null;
  status: string;
  version: number;
  fieldCount: number;
  hasDraft: boolean;
  draftVersionNumber: number | null;
  publishedVersionNumber: number | null;
  updatedAt: string | null;
  /** Vínculo opcional para tipos de ticket */
  ticketTypeId: string | null;
  ticketTypeName: string | null;
}

export interface FormDetail {
  definition: FormSummary;
  version: FormVersionView;
  versions: FormVersionSummary[];
}

export interface FormFieldOption {
  value: string;
  label: string;
}

export interface FormFieldRequest {
  key: string;
  label: string;
  description?: string;
  type: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  options?: FormFieldOption[];
  validation?: string;
  mask?: string;
  visible?: boolean;
  editable?: boolean;
  listVisible?: boolean;
  filterable?: boolean;
}

export interface FormFieldView {
  id: string;
  key: string;
  label: string;
  description?: string;
  type: string;
  required: boolean;
  defaultValue?: string;
  placeholder?: string;
  options?: FormFieldOption[];
  validation?: string;
  mask?: string;
  visible: boolean;
  editable: boolean;
  listVisible: boolean;
  filterable: boolean;
}

export interface FormMetadataRequest {
  name: string;
  code: string;
  description: string;
}

export interface FormRuleRequest {
  key?: string;
  sourceFieldKey: string;
  operator: string;
  value?: string;
  action: string;
  targetFieldKey: string;
}

export interface FormRuleView {
  id: string;
  sourceFieldKey: string;
  operator: string;
  value: string;
  action: string;
  targetFieldKey: string;
}

export interface SaveFormDraftRequest {
  fields: FormFieldRequest[];
  rules: FormRuleRequest[];
}

export interface FormVersionSummary {
  id: string;
  versionNumber: number;
  status: string;
  publishedAt: string | null;
  createdAt: string | null;
  editable: boolean;
}

export interface FormVersionView {
  id: string;
  versionNumber: number;
  status: string;
  publishedAt: string | null;
  createdAt: string | null;
  editable: boolean;
  fields: FormFieldView[];
  rules: FormRuleView[];
}
