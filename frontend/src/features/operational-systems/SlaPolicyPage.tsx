import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorAlert,
  FormField,
  LoadingState,
  Modal,
  PageHeader,
  Select,
  StatusBadge,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { slaPolicyService } from '@/shared/services/accessService';
import type { SlaPolicyView } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface SlaPolicyFormState {
  id?: string;
  code: string;
  description: string;
  pauseEnabled: boolean;
  businessHoursOnly: boolean;
  slaMinutes: string;
  sortOrder: string;
  active: boolean;
}

function emptyForm(): SlaPolicyFormState {
  return {
    code: '',
    description: '',
    pauseEnabled: true,
    businessHoursOnly: true,
    slaMinutes: '',
    sortOrder: '0',
    active: true,
  };
}

function toNumber(value: string): number | null {
  if (value.trim() === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function SlaPolicyPage() {
  useDocumentTitle('Políticas SLA');
  const { showToast } = useToast();
  const { id: helpdeskId } = useParams<{ id: string }>();

  const [slaPolicies, setSlaPolicies] = useState<SlaPolicyView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [form, setForm] = useState<SlaPolicyFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SlaPolicyView | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    if (!helpdeskId) {
      setSlaPolicies([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    try {
      const list = await slaPolicyService.list(helpdeskId);
      setSlaPolicies(list);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, [helpdeskId]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setFormError(null);
    setForm(emptyForm());
  };

  const openEdit = (policy: SlaPolicyView) => {
    setFormError(null);
    setForm({
      id: policy.id,
      code: policy.code,
      description: policy.description ?? '',
      pauseEnabled: policy.pauseEnabled,
      businessHoursOnly: policy.businessHoursOnly,
      slaMinutes: policy.slaMinutes === null ? '' : String(policy.slaMinutes),
      sortOrder: String(policy.sortOrder),
      active: policy.active,
    });
  };

  const handleSubmit = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!form || !helpdeskId) return;

    setFormError(null);
    setIsSaving(true);
    try {
      const request = {
        code: form.code.trim(),
        description: form.description.trim() || null,
        pauseEnabled: form.pauseEnabled,
        businessHoursOnly: form.businessHoursOnly,
        slaMinutes: toNumber(form.slaMinutes),
        sortOrder: toNumber(form.sortOrder) ?? 0,
        ...(form.id ? { active: form.active } : {}),
      };

      if (form.id) {
        await slaPolicyService.update(helpdeskId, form.id, request);
        showToast({ title: 'Política SLA atualizada', variant: 'success' });
      } else {
        await slaPolicyService.create(helpdeskId, request);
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

  const handleDelete = async () => {
    if (!deleteTarget || !helpdeskId) return;
    setIsDeleting(true);
    try {
      await slaPolicyService.remove(helpdeskId, deleteTarget.id);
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
  };

  const columns: DataTableColumn<SlaPolicyView>[] = [
    { key: 'code', header: 'Código', render: (row) => <code>{row.code}</code> },
    {
      key: 'description',
      header: 'Descrição',
      render: (row) => <span>{row.description ?? '—'}</span>,
    },
    {
      key: 'pauseEnabled',
      header: 'Controle de pausas',
      render: (row) => (
        <StatusBadge variant={row.pauseEnabled ? 'success' : 'neutral'}>
          {row.pauseEnabled ? 'Sim' : 'Não'}
        </StatusBadge>
      ),
    },
    {
      key: 'businessHoursOnly',
      header: 'Horário comercial',
      render: (row) => (
        <StatusBadge variant={row.businessHoursOnly ? 'success' : 'neutral'}>
          {row.businessHoursOnly ? 'Sim' : 'Não'}
        </StatusBadge>
      ),
    },
    {
      key: 'slaMinutes',
      header: 'Prazo SLA (min)',
      render: (row) => <span>{row.slaMinutes ?? '—'}</span>,
    },
    {
      key: 'sortOrder',
      header: 'Ordem',
      render: (row) => <span>{row.sortOrder}</span>,
    },
    {
      key: 'active',
      header: 'Ativo',
      render: (row) => (
        <StatusBadge variant={row.active ? 'success' : 'neutral'}>
          {row.active ? 'Sim' : 'Não'}
        </StatusBadge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Criado em',
      render: (row) => formatDateTime(row.createdAt),
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'right',
      render: (row) => (
        <div className="inline-actions">
          <Button variant="ghost" size="small" onClick={() => openEdit(row)}>
            Editar
          </Button>
          <Button variant="ghost" size="small" onClick={() => setDeleteTarget(row)}>
            Excluir
          </Button>
        </div>
      ),
    },
  ];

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

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title="Políticas SLA"
        description="Configure pausas, horário comercial e prazos de atendimento do Helpdesk."
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar as políticas SLA"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      {!helpdeskId ? (
        <Card>
          <EmptyState
            title="Helpdesk não informado"
            description="Abra as políticas SLA a partir de um Helpdesk da organização."
          />
        </Card>
      ) : (
        <Card
          title="Políticas configuradas"
          description="As políticas são exclusivas desta organização e validadas pelo backend."
        >
          <DataTable
            columns={columns}
            rows={slaPolicies}
            getRowId={(row) => row.id}
            caption="Políticas SLA da organização"
            isLoading={isLoading}
            emptyMessage="Nenhuma política SLA configurada."
          />
          <div
            className="inline-actions"
            style={{ marginTop: '1rem', justifyContent: 'flex-end' }}
          >
            <Button onClick={openCreate}>Nova política SLA</Button>
          </div>
        </Card>
      )}

      <Modal
        open={form !== null}
        title={form?.id ? 'Editar política SLA' : 'Criar política SLA'}
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button onClick={() => void handleSubmit()} isLoading={isSaving}>
              {form?.id ? 'Salvar alterações' : 'Criar política SLA'}
            </Button>
          </>
        }
      >
        {form ? (
          <form onSubmit={handleSubmit} className="form-grid">
            {formError ? (
              <ErrorAlert title="Não foi possível salvar a política SLA" error={formError} />
            ) : null}

            <FormField label="Código" required>
              <TextInput
                value={form.code}
                onChange={(event) => setForm({ ...form, code: event.target.value })}
                maxLength={64}
                placeholder="ex.: atendimento-padrao"
                required
                disabled={Boolean(form.id)}
              />
            </FormField>

            <FormField label="Descrição" hint="Descrição opcional da política SLA.">
              <TextInput
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                maxLength={1000}
              />
            </FormField>

            <FormField label="Controle de pausas" hint="Permitir pausas no relógio de serviço?">
              <Select
                options={[
                  { value: 'true', label: 'Sim' },
                  { value: 'false', label: 'Não' },
                ]}
                value={form.pauseEnabled ? 'true' : 'false'}
                onChange={(event) =>
                  setForm({ ...form, pauseEnabled: event.target.value === 'true' })
                }
              />
            </FormField>

            <FormField
              label="Somente horário comercial"
              hint="Considerar apenas o horário comercial no cálculo do SLA?"
            >
              <Select
                options={[
                  { value: 'true', label: 'Sim' },
                  { value: 'false', label: 'Não' },
                ]}
                value={form.businessHoursOnly ? 'true' : 'false'}
                onChange={(event) =>
                  setForm({ ...form, businessHoursOnly: event.target.value === 'true' })
                }
              />
            </FormField>

            <FormField
              label="Prazo SLA (minutos)"
              hint="Prazo total em minutos quando o SLA estiver ativo (ex.: 1440 = 24h)."
            >
              <TextInput
                type="number"
                min={0}
                max={525600}
                value={form.slaMinutes}
                onChange={(event) => setForm({ ...form, slaMinutes: event.target.value })}
              />
            </FormField>

            {form.id ? (
              <FormField label="Política ativa">
                <Select
                  options={[
                    { value: 'true', label: 'Ativa' },
                    { value: 'false', label: 'Inativa' },
                  ]}
                  value={form.active ? 'true' : 'false'}
                  onChange={(event) => setForm({ ...form, active: event.target.value === 'true' })}
                />
              </FormField>
            ) : null}

            <FormField
              label="Ordem de exibição"
              hint="Número para definir a ordem de listagem (menor primeiro)."
            >
              <TextInput
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
              />
            </FormField>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Excluir política SLA"
        description={
          deleteTarget
            ? `A política "${deleteTarget.code}" será removida. Tickets existentes não são alterados.`
            : undefined
        }
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
