import type { ApiErrorPayload, FieldError } from '@/shared/types';

const BASE_URL = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL ?? '/api/v1');

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: FieldError[];
  readonly requestId?: string;

  constructor(
    message: string,
    status: number,
    code: string,
    fieldErrors: FieldError[] = [],
    requestId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
    this.requestId = requestId;
  }
}

interface HttpOptions extends Omit<RequestInit, 'body' | 'method'> {
  body?: unknown;
}

type RequestOptions = HttpOptions & { method: string };

async function request<T>(path: string, options: RequestOptions): Promise<T> {
  const { body, headers, ...init } = options;
  const hasBody = body !== undefined && body !== null;

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Accept')) {
    requestHeaders.set('Accept', 'application/json');
  }
  if (hasBody && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  const response = await fetch(buildUrl(path), {
    ...init,
    credentials: 'include',
    headers: requestHeaders,
    body: hasBody ? JSON.stringify(body) : undefined,
  });

  const requestId = response.headers.get('X-Request-Id') ?? undefined;

  if (!response.ok) {
    const payload = await readErrorPayload(response);
    throw new ApiError(
      payload?.message ?? `A requisição falhou (HTTP ${response.status}).`,
      response.status,
      payload?.code ?? 'HTTP_ERROR',
      payload?.fieldErrors ?? [],
      requestId,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  return text ? (JSON.parse(text) as T) : (undefined as T);
}

async function readErrorPayload(response: Response): Promise<ApiErrorPayload | undefined> {
  try {
    return (await response.json()) as ApiErrorPayload;
  } catch {
    return undefined;
  }
}

function normalizeBaseUrl(value: string): string {
  const trimmed = value.trim();
  return trimmed.endsWith('/') ? trimmed.slice(0, -1) : trimmed;
}

function buildUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  return `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export const http = {
  get: <T>(path: string, options?: HttpOptions) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: HttpOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, options?: HttpOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  patch: <T>(path: string, body?: unknown, options?: HttpOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  delete: <T>(path: string, options?: HttpOptions) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};

export function toApiError(cause: unknown): ApiError {
  if (cause instanceof ApiError) {
    return cause;
  }
  if (cause instanceof Error) {
    return new ApiError(cause.message, 0, 'NETWORK_ERROR');
  }
  return new ApiError('Erro inesperado ao chamar a API.', 0, 'UNKNOWN_ERROR');
}

export function toQueryString(
  params: Record<string, string | number | boolean | undefined | null>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    search.set(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}
