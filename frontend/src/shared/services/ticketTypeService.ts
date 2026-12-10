import { http } from './httpClient';
import type { TicketTypeRequest, TicketTypeView } from '@/shared/types';

export const ticketTypeService = {
  list: () => http.get<TicketTypeView[]>('/ticket-types'),
  get: (id: string) => http.get<TicketTypeView>(`/ticket-types/${id}`),
  create: (request: TicketTypeRequest) =>
    http.post<TicketTypeView>('/ticket-types', request),
  update: (id: string, request: TicketTypeRequest) =>
    http.put<TicketTypeView>(`/ticket-types/${id}`, request),
  remove: (id: string) => http.delete<void>(`/ticket-types/${id}`),
};
