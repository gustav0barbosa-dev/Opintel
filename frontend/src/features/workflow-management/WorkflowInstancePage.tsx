import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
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
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { workflowInstanceService } from '@/shared/services/accessService';
import { workflowService } from '@/shared/services/workflowService';
import type { WorkflowDetail, WorkflowInstanceDtos } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface InstanceFormState {
  originType: string;
  originId: string;
}

const ORIGIN_OPTIONS = [
  { value: 'MANUAL', label: 'Manual (sem chamado ou tarefa)' },
  { value: 'CASE', label: 'A partir de um chamado' },
  { value: 'TASK', label: 'A partir de uma tarefa' },
  { value: 'REQUEST', label: 'A partir de uma solicitação' },
];

function statusVariant(status: string): 'success' | 'warning' | 'info' | 'neutral' {
  if (status === 'Concluído') return 'success';
  if (status === 'Em andamento') return 'warning';
  if (status === 'Aberto') return 'info';
  return 'neutral';
}

export function WorkflowInstancePage() {
  useDocumentTitle('Instâncias de workflow');
  const { showToast } = useToast();
  const { id: workflowId } = useParams<{ id: string }>();

  const [workflow, setWorkflow] = useState<WorkflowDetail | null>(null);
  const [instances, setInstances] = useState<WorkflowInstanceDtos.WorkflowInstanceView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);

  const [form, setForm] = useState<InstanceFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(async () => {
    if (!workflowId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    try {
      const [detail, instanceList] = await Promise.all([
        workflowService.get(workflowId),
        workflowInstanceService.list(workflowId),
      ]);
      setWorkflow(detail);
      setInstances(instanceList);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, [workflowId]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setFormError(null);
    setForm({ originType: 'MANUAL', originId: '' });
  };

  const handleSubmit = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    if (!form || !workflowId) return;

    setFormError(null);
    setIsSaving(true);
    try {
      await workflowInstanceService.create(workflowId, {
        originType: form.originType,
        originId: form.originType === 'MANUAL' ? null : form.originId.trim(),
      });
      showToast({ title: 'Instância de workflow iniciada', variant: 'success' });
      setForm(null);
      await load();
    } catch (cause) {
      setFormError(cause);
    } finally {
      setIsSaving(false);
    }
  };

  const columns: DataTableColumn<WorkflowInstanceDtos.WorkflowInstanceView>[] = [
    {
      key: 'startedAt',
      header: 'Iniciada em',
      render: (row) => formatDateTime(row.startedAt),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge variant={statusVariant(row.status)}>{row.status}</StatusBadge>
      ),
    },
    { key: 'originType', header: 'Origem', render: (row) => row.originType },
    { key: 'originId', header: 'ID da origem', render: (row) => row.originId ?? '—' },
    {
      key: 'currentStageId',
      header: 'Etapa atual',
      render: (row) => row.currentStageId,
    },
    {
      key: 'completedAt',
      header: 'Concluída em',
      render: (row) => (row.completedAt ? formatDateTime(row.completedAt) : '—'),
    },
  ];

  if (isLoading && instances.length === 0) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Execução"
          title="Instâncias de workflow"
          description="Carregando instâncias da organização..."
        />
        <Card>
          <LoadingState message="Carregando instâncias..." />
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Execução"
        title={workflow ? `Instâncias — ${workflow.definition.name}` : 'Instâncias de workflow'}
        description="Execuções vinculadas à versão publicada do workflow. A origem é opcional e não cria dependência entre módulos."
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar as instâncias"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      {!workflowId ? (
        <Card>
          <EmptyState
            title="Workflow não informado"
            description="Abra as instâncias a partir de um workflow da organização."
          />
        </Card>
      ) : (
        <Card
          title="Execuções"
          description="Cada instância preserva a versão exata do workflow usada no início da execução."
        >
          <DataTable
            columns={columns}
            rows={instances}
            getRowId={(row) => row.id}
            caption="Instâncias de workflow da organização"
            isLoading={isLoading}
            emptyMessage="Nenhuma instância iniciada para este workflow."
          />
          <div className="inline-actions" style={{ marginTop: '1rem', justifyContent: 'flex-end' }}>
            <Button onClick={openCreate}>Nova instância</Button>
          </div>
        </Card>
      )}

      <Modal
        open={form !== null}
        title="Iniciar workflow"
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button
              onClick={() => void handleSubmit()}
              isLoading={isSaving}
              disabled={form?.originType !== 'MANUAL' && !form?.originId.trim()}
            >
              Iniciar workflow
            </Button>
          </>
        }
      >
        {form ? (
          <form onSubmit={handleSubmit} className="form-grid">
            {formError ? (
              <ErrorAlert title="Não foi possível iniciar o workflow" error={formError} />
            ) : null}

            <FormField
              label="Origem da execução"
              hint="A origem registra o contexto, mas não cria dependência obrigatória."
              required
            >
              <Select
                options={ORIGIN_OPTIONS}
                value={form.originType}
                onChange={(event) =>
                  setForm({ ...form, originType: event.target.value, originId: '' })
                }
              />
            </FormField>

            {form.originType !== 'MANUAL' ? (
              <FormField
                label="Identificador da origem"
                hint="ID do chamado, tarefa ou solicitação que originou a execução."
                required
              >
                <TextInput
                  value={form.originId}
                  onChange={(event) => setForm({ ...form, originId: event.target.value })}
                  maxLength={64}
                  required
                />
              </FormField>
            ) : null}
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
