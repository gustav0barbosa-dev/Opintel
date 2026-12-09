import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  ErrorAlert,
  FormField,
  LoadingState,
  PageHeader,
  Select,
  StatusBadge,
  TextInput,
  useToast,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { organizationService } from '@/shared/services/accessService';
import type { OrganizationView } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface OrganizationFormState {
  name: string;
  subdomain: string;
  status: string;
  plan: string;
}

const statusOptions = [
  { value: 'Ativo', label: 'Ativo' },
  { value: 'Inativo', label: 'Inativo' },
  { value: 'Suspenso', label: 'Suspenso' },
];

const planOptions = [
  { value: 'Gratis', label: 'Grátis' },
  { value: 'Pro', label: 'Pro' },
  { value: 'Enterprise', label: 'Enterprise' },
];

function statusVariant(status: string) {
  if (status === 'Ativo') return 'success' as const;
  if (status === 'Suspenso') return 'danger' as const;
  return 'neutral' as const;
}

export function OrganizationPage() {
  useDocumentTitle('Organização');
  const { showToast } = useToast();

  const [organization, setOrganization] = useState<OrganizationView | null>(null);
  const [form, setForm] = useState<OrganizationFormState | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<unknown>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await organizationService.get();
      setOrganization(data);
      setForm({
        name: data.name,
        subdomain: data.subdomain,
        status: data.status,
        plan: data.plan,
      });
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setSaveError(null);
    setIsSaving(true);
    try {
      const updated = await organizationService.update({
        name: form.name.trim(),
        subdomain: form.subdomain.trim(),
        status: form.status,
        plan: form.plan,
      });
      setOrganization(updated);
      showToast({ title: 'Organização atualizada', variant: 'success' });
    } catch (cause) {
      setSaveError(cause);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading && organization === null) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Administração"
          title="Organização"
          description="Carregando os dados da organização ativa..."
        />
        <Card>
          <LoadingState message="Carregando organização..." />
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Administração"
        title="Organização"
        description="Dados da organização autenticada. O identificador da organização vem da sessão e não é editável pelo cliente."
        actions={
          <Button variant="secondary" onClick={() => void load()} isLoading={isLoading}>
            Recarregar
          </Button>
        }
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar a organização"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      {organization ? (
        <div className="stack">
          <Card
            title={organization.name}
            description={`Subdomínio ${organization.subdomain}`}
            actions={
              <StatusBadge variant={statusVariant(organization.status)}>
                {organization.status}
              </StatusBadge>
            }
          >
            <dl className="detail-grid">
              <div>
                <dt>Identificador</dt>
                <dd>
                  <code>{organization.id}</code>
                </dd>
              </div>
              <div>
                <dt>Plano</dt>
                <dd>{organization.plan}</dd>
              </div>
              <div>
                <dt>Criada em</dt>
                <dd>{formatDateTime(organization.createdAt)}</dd>
              </div>
              <div>
                <dt>Última atualização</dt>
                <dd>{formatDateTime(organization.updatedAt)}</dd>
              </div>
            </dl>
          </Card>

          <Card
            title="Dados cadastrais"
            description="Campos conforme UpdateOrganizationRequest."
          >
            {saveError ? (
              <ErrorAlert title="Não foi possível salvar a organização" error={saveError} />
            ) : null}
            {form ? (
              <form className="form-grid" onSubmit={handleSubmit}>
                <FormField label="Nome" required className="span-2">
                  <TextInput
                    value={form.name}
                    onChange={(event) =>
                      setForm((current) =>
                        current ? { ...current, name: event.target.value } : current,
                      )
                    }
                    maxLength={255}
                    required
                  />
                </FormField>
                <FormField
                  label="Subdomínio"
                  hint="Letras minúsculas, números e hífen. Ex.: minha-organizacao."
                  required
                >
                  <TextInput
                    value={form.subdomain}
                    onChange={(event) =>
                      setForm((current) =>
                        current ? { ...current, subdomain: event.target.value.toLowerCase() } : current,
                      )
                    }
                    pattern="^[a-z0-9]([a-z0-9-]*[a-z0-9])?$"
                    maxLength={120}
                    required
                  />
                </FormField>
                <FormField label="Status" required>
                  <Select
                    options={statusOptions}
                    value={form.status}
                    onChange={(event) =>
                      setForm((current) =>
                        current ? { ...current, status: event.target.value } : current,
                      )
                    }
                    required
                  />
                </FormField>
                <FormField label="Plano" required>
                  <Select
                    options={planOptions}
                    value={form.plan}
                    onChange={(event) =>
                      setForm((current) =>
                        current ? { ...current, plan: event.target.value } : current,
                      )
                    }
                    required
                  />
                </FormField>
                <div className="form-actions">
                  <Button type="submit" isLoading={isSaving}>
                    Salvar alterações
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => setForm({
                      name: organization.name,
                      subdomain: organization.subdomain,
                      status: organization.status,
                      plan: organization.plan,
                    })}
                    disabled={isSaving}
                  >
                    Descartar
                  </Button>
                </div>
              </form>
            ) : null}
          </Card>
        </div>
      ) : null}
    </div>
  );
}
