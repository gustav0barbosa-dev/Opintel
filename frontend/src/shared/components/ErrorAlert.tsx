import { toApiError } from '@/shared/services/httpClient';
import { Button } from './Button';

interface ErrorAlertProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
}

export function ErrorAlert({
  error,
  title = 'Não foi possível concluir a operação',
  onRetry,
}: ErrorAlertProps) {
  const normalized = toApiError(error);

  return (
    <div className="alert alert--error" role="alert">
      <div className="alert__content">
        <strong>{title}</strong>
        <p>{normalized.message}</p>
        {normalized.fieldErrors.length > 0 ? (
          <ul className="alert__list">
            {normalized.fieldErrors.map((fieldError) => (
              <li key={`${fieldError.field}-${fieldError.message}`}>
                <span className="alert__field">{fieldError.field}:</span> {fieldError.message}
              </li>
            ))}
          </ul>
        ) : null}
        {normalized.code ? (
          <small className="alert__meta">
            Código: {normalized.code}
            {normalized.requestId ? ` · Requisição: ${normalized.requestId}` : ''}
          </small>
        ) : null}
      </div>
      {onRetry ? (
        <Button variant="secondary" size="small" onClick={onRetry}>
          Tentar novamente
        </Button>
      ) : null}
    </div>
  );
}
