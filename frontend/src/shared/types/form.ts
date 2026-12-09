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
