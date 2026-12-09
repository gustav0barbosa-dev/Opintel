import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Select,
  StatusBadge,
  TextArea,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { operationalSystemService } from '@/shared/services/accessService';
import { workflowService } from '@/shared/services/workflowService';
import type { OperationalSystemView, WorkflowSummary } from '@/shared/types';

interface WorkflowFormState {
  id?: string;
  name: string;
  category: string;
  description: string;
  owner: string;
  sla: string;
  operationalSystemId: string;
}

const emptyForm: WorkflowFormState = {
  name: '',
  category: '',
  description: '',
  owner: '',
  sla: '',
  operationalSystemId: '',
};

function versionBadges(workflow: WorkflowSummary) {
  const badges = [];
  if (workflow.publishedVersionNumber !== null) {
    badges.push(
      <StatusBadge key="published" variant="success">
        Publicado v{workflow.publishedVersionNumber}
      </StatusBadge>,
    );
  }
  if (workflow.hasDraft) {
    badges.push(
      <StatusBadge key="draft" variant="warning">
        Rascunho v{workflow.draftVersionNumber}
      </StatusBadge>,
    );
  }
  if (badges.length === 0) {
    badges.push(
      <StatusBadge key="none" variant="neutral">
        Sem versão
      </StatusBadge>,
    );
  }
  return <div className="inline-actions" style={{ justifyContent: 'flex-start' }}>{badges}</div>;
}

export function WorkflowsPage() {
  useDocumentTitle('Workflows');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [workflows, setWorkflows] = useState<WorkflowSummary[] | null>(null);
  const [helpdesks, setHelpdesks] = useState<OperationalSystemView[]>([]);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [form, setForm] = useState<WorkflowFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<WorkflowSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [draftTarget, setDraftTarget] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [workflowList, helpdeskList] = await Promise.all([
        workflowService.list(),
        operationalSystemService.list(),
      ]);
      setWorkflows(workflowList);
      setHelpdesks(helpdeskList);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const counts = useMemo(() => {
    const list = workflows ?? [];
    return {
      total: list.length,
      published: list.filter((workflow) => workflow.publishedVersionNumber !== null).length,
      drafts: list.filter((workflow) => workflow.hasDraft).length,
      unpublished: list.filter((workflow) => workflow.publishedVersionNumber === null).length,
    };
  }, [workflows]);

  const helpdeskName = useCallback(
    (id: string | null) =>
      id ? helpdesks.find((helpdesk) => helpdesk.id === id)?.name ?? id : 'Sem Helpdesk',
    [helpdesks],
  );

  const columns = useMemo<DataTableColumn<WorkflowSummary>[]>(
    () => [
      {
        key: 'name',
        header: 'Workflow',
        render: (row) => (
          <div>
            <strong>{row.name}</strong>
            <div className="muted-text">
              {row.category ?? 'Sem categoria'} · {helpdeskName(row.operationalSystemId)}
            </div>
          </div>
        ),
      },
      { key: 'version', header: 'Versões', render: (row) => versionBadges(row) },
      {
        key: 'owner',
        header: 'Responsável',
        render: (row) => row.owner ?? '—',
      },
      {
        key: 'sla',
        header: 'SLA',
        align: 'center',
        render: (row) => (row.sla ? `${row.sla} h` : '—'),
      },
      {
        key: 'actions',
        header: 'Ações',
        align: 'right',
        render: (row) => (
          <div className="inline-actions">
            <LinkButton to={`/workflows/${row.id}`} variant="primary" size="small">
              Editor
            </LinkButton>
            {!row.hasDraft && row.publishedVersionNumber !== null ? (
              <Button
                variant="secondary"
                size="small"
                isLoading={draftTarget === row.id}
                onClick={() => void handleCreateDraft(row)}
              >
                Novo rascunho
              </Button>
            ) : null}
            <Button
              variant="secondary"
              size="small"
              onClick={() => {
                setFormError(null);
                setForm({
                  id: row.id,
                  name: row.name,
                  category: row.category ?? '',
                  description: row.description ?? '',
                  owner: row.owner ?? '',
                  sla: row.sla === null ? '' : String(row.sla),
                  operationalSystemId: row.operationalSystemId ?? '',
                });
              }}
            >
              Dados
            </Button>
            <Button variant="ghost" size="small" onClick={() => setDeleteTarget(row)}>
              Excluir
            </Button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [helpdeskName, draftTarget],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const request = {
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        owner: form.owner.trim(),
        sla: form.sla.trim() === '' ? null : Number(form.sla),
        operationalSystemId: form.operationalSystemId || null,
      };
      if (form.id) {
        await workflowService.update(form.id, request);
        showToast({ title: 'Dados do workflow atualizados', variant: 'success' });
        setForm(null);
        await load();
      } else {
        const created = await workflowService.create(request);
        showToast({
          title: 'Workflow criado',
          description: 'Um rascunho v1 foi criado. Configure as etapas no editor.',
          variant: 'success',
        });
        setForm(null);
        navigate(`/workflows/${created.definition.id}`);
      }
    } catch (cause) {
      setFormError(cause);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreateDraft(workflow: WorkflowSummary) {
    setDraftTarget(workflow.id);
    try {
      await workflowService.createDraft(workflow.id);
      showToast({ title: 'Novo rascunho criado', variant: 'success' });
      navigate(`/workflows/${workflow.id}`);
    } catch (cause) {
      showToast({
        title: 'Não foi possível criar o rascunho',
        description: cause instanceof Error ? cause.message : undefined,
        variant: 'error',
      });
    } finally {
      setDraftTarget(null);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await workflowService.remove(deleteTarget.id);
      showToast({ title: 'Workflow excluído', variant: 'success' });
      setDeleteTarget(null);
      await load();
    } catch (cause) {
      showToast({
        title: 'Não foi possível excluir o workflow',
        description: cause instanceof Error ? cause.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configuração"
        title="Workflows"
        description="Definições versionadas: rascunho editável e versão publicada imutável."
        actions={
          <Button
            onClick={() => {
              setFormError(null);
              setForm({ ...emptyForm, operationalSystemId: helpdesks[0]?.id ?? '' });
            }}
          >
            Novo workflow
          </Button>
        }
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar os workflows"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      <div className="kpi-grid">
        <div className="kpi">
          <span className="kpi__label">Workflows</span>
          <strong className="kpi__value">{counts.total}</strong>
          <span className="kpi__foot">Na organização</span>
        </div>
        <div className="kpi">
          <span className="kpi__label">Publicados</span>
          <strong className="kpi__value">{counts.published}</strong>
          <span className="kpi__foot">Com versão imutável</span>
        </div>
        <div className="kpi">
          <span className="kpi__label">Rascunhos</span>
          <strong className="kpi__value">{counts.drafts}</strong>
          <span className="kpi__foot">Em edição</span>
        </div>
        <div className="kpi">
          <span className="kpi__label">Sem publicação</span>
          <strong className="kpi__value">{counts.unpublished}</strong>
          <span className="kpi__foot">Ainda não operam</span>
        </div>
      </div>

      <Card>
        {workflows === null ? (
          <LoadingState message="Carregando workflows..." />
        ) : workflows.length === 0 ? (
          <EmptyState
            title="Você ainda não possui workflows cadastrados"
            description="Crie seu primeiro workflow para começar a configurar os processos da organização."
            action={
              <Button
                onClick={() => {
                  setFormError(null);
                  setForm({ ...emptyForm, operationalSystemId: helpdesks[0]?.id ?? '' });
                }}
              >
                Criar workflow
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={workflows}
            getRowId={(row) => row.id}
            caption="Workflows da organização"
            isLoading={isLoading}
          />
        )}
      </Card>

      <Modal
        open={form !== null}
        title={form?.id ? 'Dados do workflow' : 'Novo workflow'}
        description="Metadados do contrato. As etapas e transições são editadas no editor do workflow."
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" form="workflow-form" isLoading={isSaving}>
              Salvar
            </Button>
          </>
        }
      >
        {formError ? <ErrorAlert title="Não foi possível salvar o workflow" error={formError} /> : null}
        {form ? (
          <form id="workflow-form" className="form-grid" onSubmit={handleSubmit}>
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
            <FormField label="Categoria">
              <TextInput
                value={form.category}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, category: event.target.value } : current,
                  )
                }
                maxLength={120}
              />
            </FormField>
            <FormField label="Responsável">
              <TextInput
                value={form.owner}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, owner: event.target.value } : current,
                  )
                }
                maxLength={120}
              />
            </FormField>
            <FormField label="SLA (horas)" hint="Opcional. Deve ser positivo quando informado.">
              <TextInput
                type="number"
                min={1}
                value={form.sla}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, sla: event.target.value } : current,
                  )
                }
              />
            </FormField>
            <FormField label="Helpdesk" hint="Vincule o workflow a um sistema operacional da organização.">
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
                  setForm((current) =>
                    current ? { ...current, operationalSystemId: event.target.value } : current,
                  )
                }
              />
            </FormField>
            <FormField label="Descrição" className="span-2">
              <TextArea
                value={form.description}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, description: event.target.value } : current,
                  )
                }
                maxLength={2000}
              />
            </FormField>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Excluir workflow"
        description={
          deleteTarget
            ? `Confirma a exclusão de "${deleteTarget.name}"? Workflows com versão publicada não podem ser excluídos pelo backend.`
            : undefined
        }
        confirmLabel="Excluir"
        isLoading={isDeleting}
        onConfirm={() => void handleDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
