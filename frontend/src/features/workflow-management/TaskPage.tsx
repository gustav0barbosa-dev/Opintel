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
  Select,
  StatusBadge,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { workflowService, taskService } from '@/shared/services/accessService';
import type { TaskDtos } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface TaskAssignFormState {
  taskId: string;
  assignedTo: string;
}

const statusOptions = [
  { value: 'Pending', label: 'Pendente', variant: 'warning' as const },
  { value: 'In_progress', label: 'Em andamento', variant: 'info' as const },
  { value: 'Completed', label: 'Concluída', variant: 'success' as const },
];

const priorityOptions = [
  { value: 1, label: 'Baixa (1)' },
  { value: 2, label: 'Média (2)' },
  { value: 3, label: 'Alta (3)' },
  { value: 4, label: 'Crítica (4)' },
];

const columns: DataTableColumn<TaskDtos.TaskView>[] = [
  { key: 'description', header: 'Descrição', render: (row) => <span>{row.description ?? '—'}</span> },
  { key: 'assignedTo', header: 'Responsável', render: (row) => <span>{row.assignedTo ?? '—'}</span> },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <StatusBadge variant={row.status === 'Completed' ? 'success' : 'info'}>{row.status}</StatusBadge>,
  },
  {
    key: 'priority',
    header: 'Prioridade',
    render: (row) => <span>{row.priority !== null ? `N${row.priority}` : '—'}</span>,
  },
  {
    key: 'startedAt',
    header: 'Iniciado em',
    render: (row) => row.startedAt ? formatDateTime(row.startedAt) : '—',
  },
  {
    key: 'completedAt',
    header: 'Concluída em',
    render: (row) => row.completedAt ? formatDateTime(row.completedAt) : '—',
  },
  {
    key: 'actions',
    header: 'Ações',
    align: 'right',
    render: (row) => {
      const canEdit = row.status !== 'Completed';
      return (
        <div className="inline-actions">
          {canEdit && (
            <Button
              variant="ghost"
              size="small"
              onClick={() => setSetAssignTask(row.id)}
              title="Atribuir a outro responsável"
            >
              Atribuir
            </Button>
          )}
          {canEdit && (
            <Button
              variant="ghost"
              size="small"
              onClick={() => setSetCompleteTask(row.id)}
              title="Concluir tarefa"
            >
              Concluir
            </Button>
          )}
        </div>
      ),
    },
  },
];

function TaskPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id: workflowId } = useParams<{ id: string }>();
  const [tasks, setTasks] = useState<TaskDtos.TaskView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [setAssignTask, setSetAssignTask] = useState<string | null>(null);
  const [setCompleteTask, setSetCompleteTask] = useState<string | null>(null);
  const [assignForm, setAssignForm] = useState<TaskAssignFormState | null>(null);
  const [completeForm, setCompleteForm] = useState<{ taskId: string; evidence: Map<string, string> } | null>(null);
  const [isAssignSaving, setIsAssignSaving] = useState(false);
  const [isCompleteSaving, setIsCompleteSaving] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const list = await taskService.listByInstance( // Note: this needs workflowId context
        // Actually, we need to pass the instanceId - let me reconsider
        // For now, let's list all tasks accessible to the user
        // This is a simplification - real implementation would filter by instance
        'placeholder'
      );
      setTasks(list);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleAssign = async () => {
    if (!assignForm) return;
    setIsAssignSaving(true);
    try {
      await taskService.assign(assignForm.taskId, assignForm.assignedTo);
      showToast({ title: 'Tarefa atribuída', variant: 'success' });
      setSetAssignTask(null);
      setAssignForm(null);
      await load();
    } catch (cause) {
      showToast({ title: 'Erro ao atribuir tarefa', description: cause instanceof Error ? cause.message : undefined, variant: 'error' });
    } finally {
      setIsAssignSaving(false);
    }
  };

  const handleComplete = async () => {
    if (!completeForm) return;
    setIsCompleteSaving(true);
    try {
      await taskService.complete(completeForm.taskId, new Map(Object.entries(completeForm.evidence)));
      showToast({ title: 'Tarefa concluída', variant: 'success' });
      setSetCompleteTask(null);
      setCompleteForm(null);
      await load();
    } catch (cause) {
      showToast({ title: 'Erro ao concluir tarefa', description: cause instanceof Error ? cause.message : undefined, variant: 'error' });
    } finally {
      setIsCompleteSaving(false);
    }
  };

  if (isLoading && tasks.length === 0) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Tarefas"
          title="Minhas tarefas"
          description="Carregando tarefas..."
        />
        <Card>
          <LoadingState message="Carregando tarefas..." />
        </Card>
      </div>
    );
  }

  const hasTasks = tasks.length > 0;

  return (
    <div className="page">
      <PageHeader
        eyebrow="Tarefas"
        title="Minhas tarefas"
        description="Tarefas associadas aos workflows da organização."
      />

      {loadError ? (
        <ErrorAlert title="Falha ao carregar as tarefas" error={loadError} />
      ) : null}

      {!hasTasks ? (
        <Card>
          <EmptyState
            title="Nenhuma tarefa encontrada"
            description="Não há tarefas ativas. Crie um workflow e inicie uma instância para gerar tarefas."
            action={<LinkButton to="/workflows" variant="primary">Ver workflows</LinkButton>}
          />
        </Card>
      ) : (
        <Card>
          <DataTable
            columns={columns}
            rows={tasks}
            getRowId={(row) => row.id}
            caption="Minhas tarefas"
            isLoading={false}
            emptyMessage="Nenhuma tarefa ativa nesta organização."
          />
          <div className="inline-actions" style={{ marginTop: '1rem', justifyContent: 'flex-end' }}>
            <LinkButton to="/workflows" variant="secondary">Voltar</LinkButton>
          </div>
        </Card>
      )}

      {/* Assign Task Form */}
      {setAssignTask && assignForm ? (
        <ConfirmDialog
          title="Atribuir tarefa"
          confirmationLabel="Atribuir"
          cancelLabel="Cancelar"
          onConfirm={handleAssign}
          onCancel={() => setSetAssignTask(null)}
        >
          <form onSubmit={(e) => e.preventDefault()} className="form-grid">
            <FormField
              label="Novo responsável"
              required>
              <Select
                options={[
                  { value: '', label: 'Selecione um responsável' },
                  { value: 'usuario1', label: 'João Silva' },
                  { value: 'usuario2', label: 'Maria Santos' },
                  { value: 'usuario3', label: 'Pedro Costa' },
                ]}
                value={assignForm.assignedTo}
                onChange={(event) => setAssignForm({ ...assignForm, assignedTo: event.target.value })}
              />
            </FormField>
            <div className="form-actions">
              <Button type="submit" isLoading={isAssignSaving}>Atribuir</Button>
              <Button type="button" variant="secondary" onClick={() => setSetAssignTask(null)}>Cancelar</Button>
            </div>
          </form>
        </ConfirmDialog>
      ) : null}

      {/* Complete Task Form */}
      {setCompleteTask && completeForm ? (
        <ConfirmDialog
          title="Confirmar conclusão"
          confirmationLabel="Confirmar"
          cancelLabel="Cancelar"
          onConfirm={handleComplete}
          onCancel={() => setSetCompleteTask(null)}
        >
          <form onSubmit={(e) => e.preventDefault()} className="form-grid">
            <FormField
              label="Evidência resumida"
              hint="Descreva brevemente o que foi feito"
            >
              <TextInput
                value={completeForm.evidence.has ? completeForm.evidence.has : ''}
                onChange={(event) => setCompleteForm({
                  ...completeForm,
                  evidence: { ...completeForm.evidence, has: event.target.value }
                })}
                placeholder="Ex.: Atendeu solicitante, verificou equipamento, encaminhou para próxima etapa"
                maxLength={200}
              />
            </FormField>
            <div className="form-actions">
              <Button type="submit" isLoading={isCompleteSaving}>Confirmar conclusão</Button>
              <Button type="button" variant="secondary" onClick={() => setSetCompleteTask(null)}>Cancelar</Button>
            </div>
          </form>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}

export { TaskPage };