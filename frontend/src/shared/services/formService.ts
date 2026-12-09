import { http } from './httpClient';
import type {
  FormDetail,
  FormMetadataRequest,
  FormSummary,
  FormVersionSummary,
  FormVersionView,
  SaveFormDraftRequest,
  TicketTypeDtos,
} from '@/shared/types';

export const formService = {
  list: () => http.get<FormSummary[]>('/forms'),
  get: (id: string) => http.get<FormDetail>(`/forms/${id}`),
  create: (request: FormMetadataRequest) =>
    http.post<FormDetail>('/forms', request),
  update: (id: string, request: FormMetadataRequest) =>
    http.put<FormSummary>(`/forms/${id}`, request),
  saveDraft: (id: string, request: SaveFormDraftRequest) =>
    http.put<FormDetail>(`/forms/${id}/draft`, request),
  publish: (id: string) => http.post<FormVersionView>(`/forms/${id}/publish`),
  createDraft: (id: string) => http.post<FormDetail>(`/forms/${id}/draft`),
  listVersions: (id: string) =>
    http.get<FormVersionSummary[]>(`/forms/${id}/versions`),
  getVersion: (id: string, versionId: string) =>
    http.get<FormVersionView>(`/forms/${id}/versions/${versionId}`),
  remove: (id: string) => http.delete<void>(`/forms/${id}`),
  /** Nova assinatura: inclui campos de tipo de ticket */
  getWithTicketType: (id: string) =>
    http.get<FormSummary>(`/forms/${id}/with-ticket-type`),
};
