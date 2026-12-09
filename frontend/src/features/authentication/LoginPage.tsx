import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import {
  Button,
  Card,
  ErrorAlert,
  FormField,
  PageHeader,
  TextInput,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';

interface LoginLocationState {
  from?: string;
}

export function LoginPage() {
  useDocumentTitle('Entrar');

  const { isAuthenticated, isRestoring, isSubmitting, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LoginLocationState | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (!isRestoring && isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, isRestoring, from, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await login({ email: email.trim(), password });
    } catch (cause) {
      setError(cause);
    }
  }

  return (
    <div className="page page--narrow">
      <PageHeader
        eyebrow="Acesso"
        title="Entrar no OpIntel"
        description="Use a conta da sua organização para continuar."
      />

      <Card>
        {error ? <ErrorAlert title="Não foi possível entrar" error={error} /> : null}

        <form onSubmit={handleSubmit} className="form-grid">
          <FormField label="E-mail" required>
            <TextInput
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </FormField>

          <FormField label="Senha" required>
            <TextInput
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </FormField>

          <div className="form-actions">
            <Button type="submit" isLoading={isSubmitting}>
              Entrar
            </Button>
            <Link className="button button--ghost" to="/register">
              Criar conta
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
