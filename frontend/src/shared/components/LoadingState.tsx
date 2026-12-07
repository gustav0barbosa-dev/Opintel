import { classNames } from '@/shared/utils/classNames';

interface LoadingStateProps {
  message?: string;
  compact?: boolean;
}

export function LoadingState({ message = 'Carregando…', compact = false }: LoadingStateProps) {
  return (
    <div className={classNames('loading-state', compact && 'loading-state--compact')} role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
