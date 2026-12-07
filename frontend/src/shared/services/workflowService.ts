import { http } from './httpClient';
import type {
  SaveDraftRequest,
  VersionSummary,
  VersionView,
  WorkflowDetail,
  WorkflowRequest,
  WorkflowSummary,
} from '@/shared/types';

export const workflowService = {
  list: () => http.get<WorkflowSummary[]>('/workflows'),
  get: (id: string) => http.get<WorkflowDetail>(`/workflows/${id}`),
  create: (request: WorkflowRequest) =>
    http.post<WorkflowDetail>('/workflows', request),
  update: (id: string, request: WorkflowRequest) =>
    http.put<WorkflowSummary>(`/workflows/${id}`, request),
  saveDraft: (id: string, request: SaveDraftRequest) =>
    http.put<WorkflowDetail>(`/workflows/${id}/draft`, request),
  publish: (id: string) => http.post<VersionView>(`/workflows/${id}/publish`),
  createDraft: (id: string) =>
    http.post<WorkflowDetail>(`/workflows/${id}/draft`),
  listVersions: (id: string) =>
    http.get<VersionSummary[]>(`/workflows/${id}/versions`),
  getVersion: (id: string, versionId: string) =>
    http.get<VersionView>(`/workflows/${id}/versions/${versionId}`),
  remove: (id: string) => http.delete<void>(`/workflows/${id}`),
};
