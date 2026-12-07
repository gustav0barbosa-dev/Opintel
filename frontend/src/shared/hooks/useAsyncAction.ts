import { useCallback, useState } from 'react';
import { ApiError, toApiError } from '@/shared/services/httpClient';

export function useAsyncAction<TArgs extends unknown[], TResult>(
  action: (...args: TArgs) => Promise<TResult>,
) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const execute = useCallback(
    async (...args: TArgs): Promise<TResult> => {
      setIsLoading(true);
      setError(null);
      try {
        return await action(...args);
      } catch (cause) {
        const normalized = toApiError(cause);
        setError(normalized);
        throw normalized;
      } finally {
        setIsLoading(false);
      }
    },
    [action],
  );

  const reset = useCallback(() => setError(null), []);

  return { execute, isLoading, error, reset };
}
