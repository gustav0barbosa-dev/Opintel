export interface FieldError {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  timestamp: string;
  status: number;
  error: string;
  code: string;
  message: string;
  path: string;
  fieldErrors?: FieldError[];
}

export type SortDirection = 'asc' | 'desc';

export interface PageRequest {
  page: number;
  size: number;
  sort?: string;
  direction?: SortDirection;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';
