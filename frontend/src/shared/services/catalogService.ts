import { http } from './httpClient';
import type {
  CategoryRequest,
  CategoryView,
  PriorityRequest,
  PriorityView,
} from '@/shared/types';

export const catalogService = {
  listCategories: () => http.get<CategoryView[]>('/categories'),
  createCategory: (request: CategoryRequest) =>
    http.post<CategoryView>('/categories', request),
  updateCategory: (id: string, request: CategoryRequest) =>
    http.put<CategoryView>(`/categories/${id}`, request),
  removeCategory: (id: string) => http.delete<void>(`/categories/${id}`),

  listPriorities: () => http.get<PriorityView[]>('/priorities'),
  createPriority: (request: PriorityRequest) =>
    http.post<PriorityView>('/priorities', request),
  updatePriority: (id: string, request: PriorityRequest) =>
    http.put<PriorityView>(`/priorities/${id}`, request),
  removePriority: (id: string) => http.delete<void>(`/priorities/${id}`),
};
