import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  ErrorAlert,
  FormField,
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
import { caseService, taskService, userService } from '@/shared/services/accessService';
import type { CaseView, TaskDtos, UserView } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

const STATUS_LABELS: Record<string, string> = {
  Pending: 'Pendente',
  In_progress: 'Em andamento',
  Completed: 'Concluída',
  Returned: 'Devolvida',
  Reassigned: 'Reatribuída',
};

function statusVariant(status: string): 'success' | 'warning' | 'info' | 'neutral' {
  if (status === 'Completed') return 'success';
  if (status === 'Pending') return 'warning';
  if (status === 'In_progress') return 'info';
  return 'neutral';
}

export function TaskPage() {
  useDocumentTitle('Tarefas');

  const { showToast } = useToast();
  const [tasks, setTasks] = useState<TaskDtos.TaskView[]>([]);
  const [users, setUsers] = useState<UserView[]>([]);
  const [cases, setCases] = useState<CaseView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createDescription, setCreateDescription] = useState('');
  const [createPriority, setCreatePriority] = useState('3');
  const [createAssignee, setCreateAssignee] = useState('');
  const [createCaseId, setCreateCaseId] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<unknown>(null);

  const [assignTarget, setAssignTarget] = useState<TaskDtos.TaskView | null>(null);
  const [assignValue, setAssignValue] = useState('');
  const [isAssigning, setIsAssigning] = useState(false);
  const [assignError, setAssignError] = useState<unknown>(null);

  const [completeTarget, setCompleteTarget] = useState<TaskDtos.TaskView | null>(null);
  const [evidence, setEvidence] = useState('');
  const [isCompleting, setIsCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<unknown>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [taskList, userList] = await Promise.all([
        taskService.listAll(),
        userService.list(),
      ]);
      setTasks(taskList);
      setUsers(userList);

      // A tarefa é independente do Helpdesk: a lista de chamados é apenas um
      // vínculo opcional e não deve impedir o uso da tela de tarefas.
      try {
        setCases(await caseService.list());
      } catch {
        setCases([]);
      }
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const userLabel = useCallback(
    (value: string | null) => {
      if (!value) return '—';
      const user = users.find((item) => item.email === value || item.id === value);
      return user ? user.name : value;
    },
    [users],
  );

  const filteredTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (statusFilter && task.status !== statusFilter) return false;
        if (assigneeFilter && task.assignedTo !== assigneeFilter) return false;
        return true;
      }),
    [tasks, statusFilter, assigneeFilter],
  );

  const openCreate = () => {
    setCreateError(null);
    setCreateDescription('');
    setCreatePriority('3');
    setCreateAssignee('');
    setCreateCaseId('');
    setIsCreateOpen(true);
  };

  const handleCreate = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (createDescription.trim() === '') return;

    setCreateError(null);
    setIsCreating(true);
    try {
      await taskService.create({
        description: createDescription.trim(),
        priority: Number(createPriority),
        assignedTo: createAssignee || null,
        caseId: createCaseId || null,
      });
      showToast({ title: 'Tarefa criada', variant: 'success' });
      setIsCreateOpen(false);
      await load();
    } catch (cause) {
      setCreateError(cause);
    } finally {
      setIsCreating(false);
    }
  };

  const openAssign = (task: TaskDtos.TaskView) => {
    setAssignError(null);
    setAssignValue(task.assignedTo ?? '');
    setAssignTarget(task);
  };

  const handleAssign = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!assignTarget || !assignValue) return;

    setAssignError(null);
    setIsAssigning(true);
    try {
      await taskService.assign(assignTarget.id, assignValue);
      showToast({ title: 'Tarefa atribuída', variant: 'success' });
      setAssignTarget(null);
      await load();
    } catch (cause) {
      setAssignError(cause);
    } finally {
      setIsAssigning(false);
    }
  };

  const openComplete = (task: TaskDtos.TaskView) => {
    setCompleteError(null);
    setEvidence('');
    setCompleteTarget(task);
  };

  const handleComplete = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!completeTarget || evidence.trim() === '') return;

    setCompleteError(null);
    setIsCompleting(true);
    try {
      await taskService.complete(completeTarget.id, { descricao: evidence.trim() });
      showToast({ title: 'Tarefa concluída', variant: 'success' });
      setCompleteTarget(null);
      await load();
    } catch (cause) {
      setCompleteError(cause);
    } finally {
      setIsCompleting(false);
    }
  };

  const columns: DataTableColumn<TaskDtos.TaskView>[] = [
    {
      key: 'description',
      header: 'Tarefa',
      render: (row) => <span>{row.description ?? '—'}</span>,
    },
    {
      key: 'assignedTo',
      header: 'Responsável',
      render: (row) => userLabel(row.assignedTo),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge variant={statusVariant(row.status)}>
          {STATUS_LABELS[row.status] ?? row.status}
        </StatusBadge>
      ),
    },
    {
      key: 'priority',
      header: 'Prioridade',
      render: (row) => <span>{row.priority ? `N${row.priority}` : '—'}</span>,
    },
    {
      key: 'startedAt',
      header: 'Iniciada em',
      render: (row) => (row.startedAt ? formatDateTime(row.startedAt) : '—'),
    },
    {
      key: 'completedAt',
      header: 'Concluída em',
      render: (row) => (row.completedAt ? formatDateTime(row.completedAt) : '—'),
    },
    {
      key: 'actions',
      header: 'Ações',
      align: 'right',
      render: (row) => (
        <div className="inline-actions">
          {row.status !== 'Completed' ? (
            <Button variant="ghost" size="small" onClick={() => openAssign(row)}>
              Atribuir
            </Button>
          ) : null}
          {row.status !== 'Completed' ? (
            <Button variant="ghost" size="small" onClick={() => openComplete(row)}>
              Concluir
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  if (isLoading && tasks.length === 0) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Tarefas"
          title="Tarefas"
          description="Carregando tarefas da organização..."
        />
        <Card>
          <LoadingState message="Carregando tarefas..." />
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Tarefas"
        title="Tarefas"
        description="Tarefas da organização. Cada tarefa mantém o próprio status, independentemente do workflow."
        actions={<Button onClick={openCreate}>Nova tarefa</Button>}
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar as tarefas"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      <Card
        title="Filtros"
        description="Combine responsável e status para localizar tarefas."
      >
        <div className="form-grid">
          <FormField label="Status">
            <Select
              options={[
                { value: '', label: 'Todos os status' },
                ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
              ]}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            />
          </FormField>

          <FormField label="Responsável">
            <Select
              options={[
                { value: '', label: 'Todos os responsáveis' },
                ...users.map((user) => ({ value: user.email, label: user.name })),
              ]}
              value={assigneeFilter}
              onChange={(event) => setAssigneeFilter(event.target.value)}
            />
          </FormField>
        </div>
      </Card>

      <Card
        title="Tarefas da organização"
        description="Tarefas podem existir com ou sem chamado e com ou sem workflow."
      >
        {filteredTasks.length === 0 ? (
          <EmptyState
            title="Nenhuma tarefa encontrada"
            description="Não há tarefas para os filtros selecionados."
          />
        ) : (
          <DataTable
            columns={columns}
            rows={filteredTasks}
            getRowId={(row) => row.id}
            caption="Tarefas da organização"
            isLoading={isLoading}
            emptyMessage="Nenhuma tarefa encontrada."
          />
        )}
      </Card>

      <Modal
        open={isCreateOpen}
        title="Nova tarefa"
        onClose={() => setIsCreateOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)} disabled={isCreating}>
              Cancelar
            </Button>
            <Button
              onClick={() => void handleCreate()}
              isLoading={isCreating}
              disabled={createDescription.trim() === ''}
            >
              Criar tarefa
            </Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="form-grid">
          {createError ? (
            <ErrorAlert title="Não foi possível criar a tarefa" error={createError} />
          ) : null}

          <FormField
            label="Descrição"
            hint="A tarefa pode existir sem chamado e sem workflow."
            required
          >
            <TextArea
              value={createDescription}
              onChange={(event) => setCreateDescription(event.target.value)}
              maxLength={2000}
              required
            />
          </FormField>

          <FormField label="Prioridade">
            <Select
              options={[1, 2, 3, 4, 5].map((level) => ({
                value: String(level),
                label: `N${level}`,
              }))}
              value={createPriority}
              onChange={(event) => setCreatePriority(event.target.value)}
            />
          </FormField>

          <FormField label="Responsável (opcional)">
            <Select
              options={[
                { value: '', label: 'Sem responsável' },
                ...users.map((user) => ({
                  value: user.email,
                  label: `${user.name} (${user.email})`,
                })),
              ]}
              value={createAssignee}
              onChange={(event) => setCreateAssignee(event.target.value)}
            />
          </FormField>

          <FormField label="Chamado (opcional)" hint="Vincule a tarefa a um chamado existente.">
            <Select
              options={[
                { value: '', label: 'Sem chamado' },
                ...cases.map((item) => ({
                  value: item.id,
                  label: `${item.solicitante} — ${item.descricao ?? item.id}`,
                })),
              ]}
              value={createCaseId}
              onChange={(event) => setCreateCaseId(event.target.value)}
            />
          </FormField>
        </form>
      </Modal>

      <Modal
        open={assignTarget !== null}
        title="Atribuir tarefa"
        onClose={() => setAssignTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignTarget(null)} disabled={isAssigning}>
              Cancelar
            </Button>
            <Button
              onClick={() => void handleAssign()}
              isLoading={isAssigning}
              disabled={!assignValue}
            >
              Atribuir
            </Button>
          </>
        }
      >
        {assignTarget ? (
          <form onSubmit={handleAssign} className="form-grid">
            {assignError ? (
              <ErrorAlert title="Não foi possível atribuir a tarefa" error={assignError} />
            ) : null}

            <FormField label="Tarefa">
              <TextInput value={assignTarget.description ?? ''} readOnly />
            </FormField>

            <FormField label="Novo responsável" required>
              <Select
                options={[
                  { value: '', label: 'Selecione um usuário' },
                  ...users.map((user) => ({
                    value: user.email,
                    label: `${user.name} (${user.email})`,
                  })),
                ]}
                value={assignValue}
                onChange={(event) => setAssignValue(event.target.value)}
                required
              />
            </FormField>
          </form>
        ) : null}
      </Modal>

      <Modal
        open={completeTarget !== null}
        title="Concluir tarefa"
        onClose={() => setCompleteTarget(null)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setCompleteTarget(null)}
              disabled={isCompleting}
            >
              Cancelar
            </Button>
            <Button
              onClick={() => void handleComplete()}
              isLoading={isCompleting}
              disabled={evidence.trim() === ''}
            >
              Confirmar conclusão
            </Button>
          </>
        }
      >
        {completeTarget ? (
          <form onSubmit={handleComplete} className="form-grid">
            {completeError ? (
              <ErrorAlert title="Não foi possível concluir a tarefa" error={completeError} />
            ) : null}

            <FormField label="Tarefa">
              <TextInput value={completeTarget.description ?? ''} readOnly />
            </FormField>

            <FormField
              label="Evidência da conclusão"
              hint="Descreva o que foi feito. A evidência é persistida no backend."
              required
            >
              <TextArea
                value={evidence}
                onChange={(event) => setEvidence(event.target.value)}
                maxLength={2000}
                required
              />
            </FormField>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
