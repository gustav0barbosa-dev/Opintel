import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorAlert,
  FormField,
  LinkButton,
  LoadingState,
  PageHeader,
  Select,
  StatusBadge,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { operationalSystemService, slaPolicyService } from '@/shared/services/accessService';
import type { OperationalSystemView, SlaPolicyView } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

const slaPolicyColumns: DataTableColumn<SlaPolicyView>[] = [
  { key: 'code', header: 'Código', render: (row) => <code>{row.code}</code> },
  { key: 'description', header: 'Descrição', render: (row) => <span>{row.description ?? '—'}</span> },
  {
    key: 'pauseEnabled',
    header: 'Controle de Pausas',
    render: (row) => <StatusBadge variant={row.pauseEnabled ? 'success' : 'neutral'}>{row.pauseEnabled ? 'Sim' : 'Não'}</StatusBadge>,
  },
  {
    key: 'businessHoursOnly',
    header: 'Somente Horário Comercial',
    render: (row) => <StatusBadge variant={row.businessHoursOnly ? 'success' : 'neutral'}>{row.businessHoursOnly ? 'Sim' : 'Não'}</StatusBadge>,
  },
  {
    key: 'slaMinutes',
    header: 'Prazo SLA (min)',
    render: (row) => <span>{row.slaMinutes ?? '—'}</span>,
  },
  {
    key: 'sortOrder',
    header: 'Ordem',
    render: (row) => <span>{row.sortOrder ?? '—'}</span>,
  },
  {
    key: 'active',
    header: 'Ativo',
    render: (row) => <StatusBadge variant={row.active ? 'success' : 'neutral'}>{row.active ? 'Sim' : 'Não'}</StatusBadge>,
  },
  {
    key: 'createdAt',
    header: 'Criado em',
    render: (row) => formatDateTime(row.createdAt),
  },
];

function SlaPolicyPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id: helpdeskId } = useParams<{ id: string }>();
  const [slaPolicies, setSlaPolicies] = useState<SlaPolicyView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [form, setForm] = useState<SlaPolicyDtos.CreateRequest | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const list = await slaPolicyService.list();
      setSlaPolicies(list);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async (event: Event) => {
    event.preventDefault();
    setFormError(null);
    setIsSaving(true);
    try {
      if (form?.id) {
        await slaPolicyService.update(form.id, {
          description: form.description,
          pauseEnabled: form.pauseEnabled,
          businessHoursOnly: form.businessHoursOnly,
          slaMinutes: form.slaMinutes,
          sortOrder: form.sortOrder,
        });
        showToast({ title: 'Política SLA atualizada', variant: 'success' });
      } else {
        await slaPolicyService.create({
          code: form.code,
          description: form.description,
          pauseEnabled: form.pauseEnabled,
          businessHoursOnly: form.businessHoursOnly,
          slaMinutes: form.slaMinutes,
          sortOrder: form.sortOrder,
        });
        showToast({ title: 'Política SLA criada', variant: 'success' });
      }
      setForm(null);
      await load();
    } catch (cause) {
      setFormError(cause);
    } finally {
      setIsSaving(false);
    }
  };

  async function handleDelete(id: string) {
    setDeleteTarget(id);
    setIsDeleting(true);
    try {
      await slaPolicyService.remove(id);
      showToast({ title: 'Política SLA excluída', variant: 'success' });
      setDeleteTarget(null);
      await load();
    } catch (cause) {
      showToast({
        title: 'Não foi possível excluir a política SLA',
        description: cause instanceof Error ? cause.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading && slaPolicies.length === 0) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Configurações"
          title="Políticas SLA"
          description="Carregando políticas SLA do Helpdesk..."
        />
        <Card>
          <LoadingState message="Carregando políticas SLA..." />
        </Card>
      </div>
    );
  }

  const hasSlaPolicies = slaPolicies.length > 0;

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title="Políticas SLA"
        description="Configure as políticas de SLA do seu Helpdesk. Controla pausas, horário comercial e prazos de atendimento."
      />

      {loadError ? (
        <ErrorAlert title="Falha ao carregar as políticas SLA" error={loadError} />
      ) : null}

      {!hasSlaPolicies ? (
        <Card>
          <EmptyState
            title="Nenhuma política SLA configurada"
            description="Crie a primeira política SLA para definir como o tempo de serviço será computado nos fluxos de trabalho."
            action={
              <LinkButton to={`/helpdesks/${helpdeskId}/sla-policies/new}` variant="primary">
                Criar política SLA
              </LinkButton>
            }
          />
        </Card>
      ) : (
        <Card>
          <DataTable
            columns={slaPolicyColumns}
            rows={slaPolicies}
            getRowId={(row) => row.id}
            caption="Políticas SLA da organização"
            isLoading={false}
            emptyMessage="Nenhuma política SLA nesta organização."
          />
          <div className="inline-actions" style={{ marginTop: '1rem', justifyContent: 'flex-end' }}>
            <LinkButton to={`/helpdesks/${helpdeskId}/sla-policies/new}` variant="primary">
              Nova política SLA
            </LinkButton>
          </div>
        </Card>
      )}

      {/* Formulário de criação/edição em modal/overlay */}
      {form ? (
        <ConfirmDialog
          title={form.id ? 'Editar política SLA' : 'Criar política SLA'}
          confirmationLabel={form.id ? 'Salvar alterações' : 'Criar política SLA'}
          cancelLabel='Cancelar'
          onConfirm={handleSubmit}
          onCancel={() => setForm(null)}
        >
          <form onSubmit={(e) => e.preventDefault()} className="form-grid">
            <FormField
              label="Código"
              required>
              <TextInput
                value={form.code}
                onChange={(event) => setForm({ ...form, code: event.target.value })}
                maxLength={64}
                required
              />
            </FormField>

            <FormField
              label="Descrição"
              hint="Descrição opcional da política SLA"
            >
              <TextInput
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                maxLength={1000}
              />
            </FormField>

            <FormField
              label="Controle de Pausas"
              hint="Permitir pausas no relógio de serviço?"
            >
              <Select
                options={[
                  { value: 'true', label: 'Sim' },
                  { value: 'false', label: 'Não' },
                ]}
                value={form.pauseEnabled ? 'true' : 'false'}
                onChange={(event) => setForm({ ...form, pauseEnabled: event.target.value === 'true' })}
              />
            </FormField>

            <FormField
              label="Somente Horário Comercial"
              hint="Considerar apenas horário comercial no cálculo do SLA?"
            >
              <Select
                options={[
                  { value: 'true', label: 'Sim' },
                  { value: 'false', label: 'Não' },
                ]}
                value={form.businessHoursOnly ? 'true' : 'false'}
                onChange={(event) => setForm({ ...form, businessHoursOnly: event.target.value === 'true' })}
              />
            </FormField>

            <FormField
              label="Prazo SLA (minutos)"
              hint="Prazo total em minutos quando o SLA estiver ativo (ex.: 1440 = 24h)"
            >
              <TextInput
                value={form.slaMinutes ?? ''}
                onChange={(event) => setForm({ ...form, slaMinutes: event.target.value === '' ? null : parseInt(event.target.value, 10) })}
                placeholder="0"
                maxLength={6}
              />
            </FormField>

            <FormField
              label="Ordem de exibição"
              hint="Número para definir a ordem de listagem (menor primeiro)"
            >
              <TextInput
                value={form.sortOrder ?? ''}
                onChange={(event) => setForm({ ...form, sortOrder: event.target.value === '' ? null : parseInt(event.target.value, 10) })}
                placeholder="0"
                maxLength={3}
              />
            </FormField>
          </form>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}

export { SlaPolicyPage };