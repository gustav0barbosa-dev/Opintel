import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  ConfirmDialog,
  DataTable,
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
import { operationalSystemService } from '@/shared/services/accessService';
import { catalogService } from '@/shared/services/catalogService';
import { formService } from '@/shared/services/formService';
import { ticketTypeService } from '@/shared/services/ticketTypeService';
import { workflowService } from '@/shared/services/workflowService';
import type {
  CategoryView,
  FormSummary,
  OperationalSystemView,
  PriorityView,
  TicketTypeView,
  WorkflowSummary,
} from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface TicketTypeFormState {
  id?: string;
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

function emptyForm(): TicketTypeFormState {
  return {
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
}

export function TicketTypesPage() {
  useDocumentTitle('Tipos de ticket');
  const { showToast } = useToast();

  const [ticketTypes, setTicketTypes] = useState<TicketTypeView[]>([]);
  const [helpdesks, setHelpdesks] = useState<OperationalSystemView[]>([]);
  const [forms, setForms] = useState<FormSummary[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowSummary[]>([]);
  const [categories, setCategories] = useState<CategoryView[]>([]);
  const [priorities, setPriorities] = useState<PriorityView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);

  const [form, setForm] = useState<TicketTypeFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TicketTypeView | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [typeList, helpdeskList, formList, workflowList, categoryList, priorityList] =
        await Promise.all([
          ticketTypeService.list(),
          operationalSystemService.list(),
          formService.list(),
          workflowService.list(),
          catalogService.listCategories(),
          catalogService.listPriorities(),
        ]);
      setTicketTypes(typeList);
      setHelpdesks(helpdeskList);
      setForms(formList);
      setWorkflows(workflowList);
      setCategories(categoryList);
      setPriorities(priorityList);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setFormError(null);
    setForm(emptyForm());
  };

  const openEdit = (ticketType: TicketTypeView) => {
    setFormError(null);
    setForm({
      id: ticketType.id,
      name: ticketType.name,
      code: ticketType.code,
      description: ticketType.description ?? '',
      operationalSystemId: ticketType.operationalSystemId ?? '',
      formDefinitionId: ticketType.formDefinitionId ?? '',
      workflowDefinitionId: ticketType.workflowDefinitionId ?? '',
      defaultCategoryId: ticketType.defaultCategoryId ?? '',
      defaultPriorityId: ticketType.defaultPriorityId ?? '',
      active: ticketType.active,
    });
  };

  const handleSubmit = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!form) return;

    setFormError(null);
    setIsSaving(true);
    try {
      const request = {
        name: form.name.trim(),
        code: form.code.trim().toLowerCase(),
        description: form.description.trim(),
        operationalSystemId: form.operationalSystemId || undefined,
        formDefinitionId: form.formDefinitionId || undefined,
        workflowDefinitionId: form.workflowDefinitionId || undefined,
        defaultCategoryId: form.defaultCategoryId || undefined,
        defaultPriorityId: form.defaultPriorityId || undefined,
        active: form.active,
      };

      if (form.id) {
        await ticketTypeService.update(form.id, request);
        showToast({ title: 'Tipo de ticket atualizado', variant: 'success' });
      } else {
        await ticketTypeService.create(request);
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

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await ticketTypeService.remove(deleteTarget.id);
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
  };

  const helpdeskName = (id: string | null) =>
    helpdesks.find((helpdesk) => helpdesk.id === id)?.name ?? id ?? '—';
  const formName = (id: string | null) => forms.find((item) => item.id === id)?.name ?? id ?? '—';
  const workflowName = (id: string | null) =>
    workflows.find((item) => item.id === id)?.name ?? id ?? '—';
  const categoryName = (id: string | null) =>
    categories.find((item) => item.id === id)?.name ?? id ?? '—';
  const priorityName = (id: string | null) =>
    priorities.find((item) => item.id === id)?.name ?? id ?? '—';

  const publishedForms = forms.filter((item) => item.publishedVersionNumber !== null);
  const publishedWorkflows = workflows.filter(
    (item) => item.publishedVersionNumber !== null || item.version > 0,
  );

  const columns: DataTableColumn<TicketTypeView>[] = [
    { key: 'name', header: 'Nome', render: (row) => row.name },
    { key: 'code', header: 'Código', render: (row) => <code>{row.code}</code> },
    {
      key: 'operationalSystemId',
      header: 'Helpdesk',
      render: (row) => helpdeskName(row.operationalSystemId),
    },
    {
      key: 'formDefinitionId',
      header: 'Formulário',
      render: (row) => formName(row.formDefinitionId),
    },
    {
      key: 'workflowDefinitionId',
      header: 'Workflow',
      render: (row) => workflowName(row.workflowDefinitionId),
    },
    {
      key: 'defaultCategoryId',
      header: 'Categoria padrão',
      render: (row) => categoryName(row.defaultCategoryId),
    },
    {
      key: 'defaultPriorityId',
      header: 'Prioridade padrão',
      render: (row) => priorityName(row.defaultPriorityId),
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
      key: 'updatedAt',
      header: 'Atualizado',
      render: (row) => formatDateTime(row.updatedAt ?? row.createdAt),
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

  return (
    <div className="page">
      <PageHeader
        eyebrow="Operação"
        title="Tipos de ticket"
        description="Cada tipo associa Helpdesk, formulário publicado, workflow opcional e padrões de categoria e prioridade."
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar os tipos de ticket"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      <Card
        title="Tipos configurados"
        description="O workflow é opcional: o tipo pode operar apenas com o Helpdesk."
      >
        <DataTable
          columns={columns}
          rows={ticketTypes}
          getRowId={(row) => row.id}
          caption="Tipos de ticket da organização"
          isLoading={isLoading}
          emptyMessage="Nenhum tipo de ticket configurado."
        />
        <div className="inline-actions" style={{ marginTop: '1rem', justifyContent: 'flex-end' }}>
          <Button onClick={openCreate}>Novo tipo de ticket</Button>
        </div>
      </Card>

      <Modal
        open={form !== null}
        title={form?.id ? 'Editar tipo de ticket' : 'Criar tipo de ticket'}
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button onClick={() => void handleSubmit()} isLoading={isSaving}>
              {form?.id ? 'Salvar alterações' : 'Criar tipo de ticket'}
            </Button>
          </>
        }
      >
        {form ? (
          <form onSubmit={handleSubmit} className="form-grid">
            {formError ? (
              <ErrorAlert title="Não foi possível salvar o tipo de ticket" error={formError} />
            ) : null}

            <FormField label="Nome" required>
              <TextInput
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                maxLength={160}
                required
              />
            </FormField>

            <FormField
              label="Código"
              hint="Use letras minúsculas, números e hífen."
              required
            >
              <TextInput
                value={form.code}
                onChange={(event) =>
                  setForm({ ...form, code: event.target.value.toLowerCase() })
                }
                maxLength={64}
                pattern="[a-z0-9][a-z0-9-]*"
                required
              />
            </FormField>

            <FormField label="Descrição">
              <TextInput
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                maxLength={1000}
              />
            </FormField>

            <FormField label="Helpdesk" hint="Ambiente de atendimento que receberá os tickets.">
              <Select
                options={[
                  { value: '', label: 'Sem Helpdesk' },
                  ...helpdesks.map((helpdesk) => ({
                    value: helpdesk.id,
                    label: `${helpdesk.name} (${helpdesk.status})`,
                  })),
                ]}
                value={form.operationalSystemId}
                onChange={(event) =>
                  setForm({ ...form, operationalSystemId: event.target.value })
                }
              />
            </FormField>

            <FormField
              label="Formulário de abertura"
              hint="Somente formulários com versão publicada podem ser usados."
            >
              <Select
                options={[
                  { value: '', label: 'Sem formulário' },
                  ...publishedForms.map((item) => ({
                    value: item.id,
                    label: `${item.name} — v${item.publishedVersionNumber}`,
                  })),
                ]}
                value={form.formDefinitionId}
                onChange={(event) =>
                  setForm({ ...form, formDefinitionId: event.target.value })
                }
              />
            </FormField>

            <FormField
              label="Workflow"
              hint="Opcional. Só workflows com versão publicada podem ser associados."
            >
              <Select
                options={[
                  { value: '', label: 'Sem workflow (Helpdesk puro)' },
                  ...publishedWorkflows.map((item) => ({
                    value: item.id,
                    label: `${item.name} — v${item.publishedVersionNumber ?? item.version}`,
                  })),
                ]}
                value={form.workflowDefinitionId}
                onChange={(event) =>
                  setForm({ ...form, workflowDefinitionId: event.target.value })
                }
              />
            </FormField>

            <FormField label="Categoria padrão">
              <Select
                options={[
                  { value: '', label: 'Sem categoria padrão' },
                  ...categories
                    .filter((item) => item.status === 'Ativo')
                    .map((item) => ({ value: item.id, label: item.name })),
                ]}
                value={form.defaultCategoryId}
                onChange={(event) =>
                  setForm({ ...form, defaultCategoryId: event.target.value })
                }
              />
            </FormField>

            <FormField label="Prioridade padrão">
              <Select
                options={[
                  { value: '', label: 'Sem prioridade padrão' },
                  ...priorities
                    .filter((item) => item.status === 'Ativo')
                    .map((item) => ({
                      value: item.id,
                      label: `${item.name} (N${item.level})`,
                    })),
                ]}
                value={form.defaultPriorityId}
                onChange={(event) =>
                  setForm({ ...form, defaultPriorityId: event.target.value })
                }
              />
            </FormField>

            <FormField label="Ativo">
              <Select
                options={[
                  { value: 'true', label: 'Sim' },
                  { value: 'false', label: 'Não' },
                ]}
                value={form.active ? 'true' : 'false'}
                onChange={(event) =>
                  setForm({ ...form, active: event.target.value === 'true' })
                }
              />
            </FormField>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Excluir tipo de ticket"
        description={
          deleteTarget
            ? `O tipo "${deleteTarget.name}" será removido. Tickets existentes não são alterados.`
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
