import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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

export function RegisterPage() {
  useDocumentTitle('Criar conta');

  const { isAuthenticated, isRestoring, isSubmitting, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [organizationSubdomain, setOrganizationSubdomain] = useState('');
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    if (!isRestoring && isAuthenticated) {
      navigate('/onboarding', { replace: true });
    }
  }, [isAuthenticated, isRestoring, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        organizationName: organizationName.trim(),
        organizationSubdomain: organizationSubdomain.trim() || undefined,
      });
      navigate('/onboarding', { replace: true });
    } catch (cause) {
      setError(cause);
    }
  }

  return (
    <div className="page page--narrow">
      <PageHeader
        eyebrow="Cadastro"
        title="Criar sua organização"
        description="A organização nasce vazia: você configura o Helpdesk e os processos depois."
      />

      <Card>
        {error ? <ErrorAlert title="Não foi possível criar a conta" error={error} /> : null}

        <form onSubmit={handleSubmit} className="form-grid">
          <FormField label="Seu nome" required>
            <TextInput
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
            />
          </FormField>

          <FormField label="E-mail" required>
            <TextInput
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </FormField>

          <FormField label="Senha" hint="Mínimo de 8 caracteres." required>
            <TextInput
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />
          </FormField>

          <FormField label="Nome da organização" required>
            <TextInput
              value={organizationName}
              onChange={(event) => setOrganizationName(event.target.value)}
              autoComplete="organization"
              required
            />
          </FormField>

          <FormField
            label="Identificador da organização"
            hint="Opcional. Use letras minúsculas, números e hífen. Se vazio, o backend gera a partir do nome."
          >
            <TextInput
              value={organizationSubdomain}
              onChange={(event) => setOrganizationSubdomain(event.target.value)}
              pattern="^$|^[a-z0-9][a-z0-9-]*$"
              placeholder="minha-organizacao"
            />
          </FormField>

          <div className="form-actions">
            <Button type="submit" isLoading={isSubmitting}>
              Criar conta e entrar
            </Button>
            <Link className="button button--ghost" to="/login">
              Já tenho conta
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
