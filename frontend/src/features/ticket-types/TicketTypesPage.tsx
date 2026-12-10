import { useCallback, useEffect, useMemo, useState } from 'react';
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
  Modal,
  PageHeader,
  StatusBadge,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { ticketTypeService } from '@/shared/services/ticketTypeService';
import type { TicketTypeView } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface TicketTypeForm {
  name: string;
  code: string;
  description: string;
  operationalSystemId: string;
  formDefinitionId: string;
  workflowDefinitionId: string;
  defaultCategoryId: string;
  defaultPriorityId: string;
  active: boolean;
}

const emptyTicketType: TicketTypeForm = {
  name: '',
  code: '',
  description: '',
  operationalSystemId: '',
  formDefinitionId: '',
  workflowDefinitionId: '',
  defaultCategoryId: '',
  defaultPriorityId: '',
  active: true,
};

interface TicketTypeFormState {
  id?: string;
  name: string;
  code: string;
  description: string;
  active: boolean;
}

function TicketTypesPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [ticketTypes, setTicketTypes] = useState<TicketTypeView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [form, setForm] = useState<TicketTypeFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const list = await ticketTypeService.list();
      setTicketTypes(list);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const columns: DataTableColumn<TicketTypeView>[] = [
    { key: 'name', header: 'Nome', render: (row) => row.name },
    { key: 'code', header: 'Código', render: (row) => row.code },
    { key: 'operationalSystemId', header: 'Helpdesk', render: (row) => row.operationalSystemId ?? '—' },
    { key: 'formDefinitionId', header: 'Formulário', render: (row) => row.formDefinitionId ?? '—' },
    { key: 'workflowDefinitionId', header: 'Workflow', render: (row) => row.workflowDefinitionId ?? '—' },
    { key: 'defaultCategoryId', header: 'Categoria padrão', render: (row) => row.defaultCategoryId ?? '—' },
    { key: 'defaultPriorityId', header: 'Prioridade padrão', render: (row) => row.defaultPriorityId ?? '—' },
    { key: 'active', header: 'Ativo', render: (row) => <StatusBadge variant={row.active ? 'success' : 'neutral'}>{row.active ? 'Sim' : 'Não'}</StatusBadge> },
    { key: 'createdAt', header: 'Criado em', render: (row) => formatDateTime(row.createdAt) },
    { key: 'updatedAt', header: 'Atualizado', render: (row) => formatDateTime(row.updatedAt) },
  ];

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setIsSaving(true);
    try {
      if (form?.id) {
        await ticketTypeService.update(form.id, {
          name: form.name.trim(),
          code: form.code.trim(),
          description: form.description.trim(),
          active: form.active,
        });
        showToast({ title: 'Tipo de ticket atualizado', variant: 'success' });
      } else {
        await ticketTypeService.create({
          name: form.name.trim(),
          code: form.code.trim(),
          description: form.description.trim(),
          active: form.active,
        });
        showToast({ title: 'Tipo de ticket criado', variant: 'success' });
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
      await ticketTypeService.remove(id);
      showToast({ title: 'Tipo de ticket excluído', variant: 'success' });
      setDeleteTarget(null);
      await load();
    } catch (cause) {
      showToast({
        title: 'Não foi possível excluir o tipo de ticket',
        description: cause instanceof Error ? cause.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading && ticketTypes.length === 0) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Operação"
          title="Tipos de ticket"
          description="Carregando tipos de ticket da organização..."
        />
        <Card>
          <LoadingState message="Carregando tipos de ticket..." />
        </Card>
      </div>
    );
  }

  const hasTicketTypes = ticketTypes.length > 0;

  return (
    <div className="page">
      <PageHeader
        eyebrow="Operação"
        title="Tipos de ticket"
        description="Configure os tipos de ticket da sua organização. Cada tipo associa um Helpdesk, um formulário publicado, um workflow e valores padrão de categoria/prioridade."
      />

      {loadError ? (
        <ErrorAlert title="Falha ao carregar os tipos de ticket" error={loadError} />
      ) : null}

      {!hasTicketTypes ? (
        <Card>
          <EmptyState
            title="Nenhum tipo de ticket configurado"
            description="Crie o primeiro tipo de ticket para associar Helpdesk, formulário e workflow aos seus atendimentos."
            action={
              <LinkButton to="/tipos-de-ticket/new" variant="primary">
                Criar tipo de ticket
              </LinkButton>
            }
          />
        </Card>
      ) : (
        <Card>
          <DataTable
            columns={columns}
            rows={ticketTypes}
            getRowId={(row) => row.id}
            caption="Tipos de ticket da organização"
            isLoading={false}
            emptyMessage="Nenhum tipo de ticket nesta organização."
          />
          <div className="inline-actions" style={{ marginTop: '1rem', justifyContent: 'flex-end' }}>
            <LinkButton to="/tipos-de-ticket/new" variant="primary">
              Novo tipo de ticket
            </LinkButton>
          </div>
        </Card>
      )}

      {/* Formulário de criação/edição em modal/overlay */}
      {form ? (
        <ConfirmDialog
          title={form.id ? 'Editar tipo de ticket' : 'Criar tipo de ticket'}
          confirmationLabel={form.id ? 'Salvar alterações' : 'Criar tipo de ticket'}
          cancelLabel='Cancelar'
          onConfirm={handleSubmit}
          onCancel={() => setForm(null)}
        >
          <form onSubmit={(e) => e.preventDefault()} className="form-grid">
            <FormField
              label="Nome"
              required>
              <TextInput
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                maxLength={160}
                required
              />
            </FormField>

            <FormField
              label="Código"
              hint="Use letras minúsculas, números e hífen"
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
              hint="Descrição opcional do tipo de ticket"
            >
              <TextInput
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                maxLength={1000}
              />
            </FormField>

            <FormField
              label="Ativo"
            >
              <Select
                options={[
                  { value: 'true', label: 'Sim' },
                  { value: 'false', label: 'Não' },
                ]}
                value={form.active ? 'true' : 'false'}
                onChange={(event) => setForm({ ...form, active: event.target.value === 'true' })}
              />
            </FormField>
          </form>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}

export { TicketTypesPage };