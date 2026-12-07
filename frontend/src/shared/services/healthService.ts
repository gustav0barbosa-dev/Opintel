import { http } from './httpClient';
import type { HealthResponse } from '@/shared/types';

export function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return http.get<HealthResponse>('/health', { signal });
}
