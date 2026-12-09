export interface FormFieldOption {
  value: string;
  label: string;
}

export interface FormFieldView {
  id: string;
  key: string;
  label: string;
  description: string | null;
  type: string;
  required: boolean;
  defaultValue: string | null;
  placeholder: string | null;
  sortOrder: number;
  options: FormFieldOption[];
  validation: string | null;
  mask: string | null;
  visible: boolean;
  editable: boolean;
  listVisible: boolean;
  filterable: boolean;
}

export interface FormRuleView {
  id: string;
  sourceFieldKey: string;
  operator: string;
  value: string | null;
  action: string;
  targetFieldKey: string;
  sortOrder: number;
}

export interface FormVersionSummary {
  id: string;
  versionNumber: number;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  editable: boolean;
}

export interface FormVersionView extends FormVersionSummary {
  fields: FormFieldView[];
  rules: FormRuleView[];
}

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
}

export interface FormDetail {
  definition: FormSummary;
  version: FormVersionView;
  versions: FormVersionSummary[];
}

export interface FormMetadataRequest {
  name: string;
  code: string;
  description: string;
}

export interface FormFieldRequest {
  id?: string;
  key: string;
  label: string;
  description: string;
  type: string;
  required: boolean;
  defaultValue: string;
  placeholder: string;
  options: FormFieldOption[];
  validation: string;
  mask: string;
  visible: boolean;
  editable: boolean;
  listVisible: boolean;
  filterable: boolean;
}

export interface FormRuleRequest {
  id?: string;
  sourceFieldKey: string;
  operator: string;
  value: string;
  action: string;
  targetFieldKey: string;
}

export interface SaveFormDraftRequest extends FormMetadataRequest {
  fields: FormFieldRequest[];
  rules: FormRuleRequest[];
}
