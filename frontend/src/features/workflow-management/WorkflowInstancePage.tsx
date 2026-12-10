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
  PageHeader,
  Select,
  StatusBadge,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { workflowService, workflowInstanceService } from '@/shared/services/accessService';
import type { WorkflowSummary } from '@/shared/types';
import { WorkflowInstanceDtos } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface InstanceFormState {
  workflowDefinitionId: string;
  originType: string;
  originId: string;
}

const originTypeOptions = [
  { value: 'CASE', label: 'A partir de um Caso (Ticket)' },
  { value: 'MANUAL', label: 'Manual (sem caso)' },
  { value: 'TASK', label: 'A partir de uma Tarefa' },
  { value: 'REQUEST', label: 'A partir de uma Solicitação' },
];

const statusOptions = [
  { value: 'Aberto', label: 'Aberto', variant: 'info' as const },
  { value: 'Em andamento', label: 'Em andamento', variant: 'warning' as const },
  { value: 'Aprovado', label: 'Aprovado', variant: 'success' as const },
];

const columns: DataTableColumn<WorkFlowInstanceDtos.WorkflowInstanceView>[] = [
  { key: 'startedAt', header: 'Iniciado em', render: (row) => formatDateTime(row.startedAt) },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge variant="info">{row.status}</StatusBadge> },
  { key: 'originType', header: 'Origem', render: (row) => row.originType },
  { key: 'originId', header: 'ID Origem', render: (row) => row.originId ?? '—' },
  { key: 'currentStageId', header: 'Etapa Atual', render: (row) => row.currentStageId ?? '—' },
];

function WorkflowInstancePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { id: workflowId } = useParams<{ id: string }>();
  const [instances, setInstances] = useState<WorkFlowInstanceDtos.WorkflowInstanceView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [form, setForm] = useState<InstanceFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const list = await workflowInstanceService.listByOrganization();
      setInstances(list);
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
      await workflowInstanceService.create(
        form!.workflowDefinitionId,
        form!.originType,
        form!.originId
      );
      showToast({ title: 'Instância de workflow iniciada', variant: 'success' });
      setForm(null);
      await load();
    } catch (cause) {
      setFormError(cause);
    } finally {
      setIsSaving(false);
    }
  };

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

  const hasInstances = instances.length > 0;

  return (
    <div className="page">
      <PageHeader
        eyebrow="Execução"
        title="Instâncias de workflow"
        description="Instâncias em execução da organização. Selecione um workflow para iniciar uma nova instância."
      />

      {loadError ? (
        <ErrorAlert title="Falha ao carregar as instâncias" error={loadError} />
      ) : null}

      {!hasInstances ? (
        <Card>
          <EmptyState
            title="Nenhuma instância ativa"
            description="Crie uma nova instância de workflow para começar a executar os processos da organização."
            action={
              <LinkButton to={`/workflows/${workflowId}/instances/new`} variant="primary">
                Nova instância
              </LinkButton>
            }
          />
        </Card>
      ) : (
        <Card>
          <DataTable
            columns={columns}
            rows={instances}
            getRowId={(row) => row.id}
            caption="Instâncias de workflow da organização"
            isLoading={false}
            emptyMessage="Nenhuma instância ativa nesta organização."
          />
          <div className="inline-actions" style={{ marginTop: '1rem', justifyContent: 'flex-end' }}>
            <LinkButton to={`/workflows/${workflowId}/instances/new}` variant="primary">
              Nova instância
            </LinkButton>
          </div>
        </Card>
      )}

      {/* Formulário de criação de instância */}
      {form ? (
        <ConfirmDialog
          title={form.originType === 'MANUAL' ? 'Iniciar workflow manual' : 'Iniciar workflow'}
          confirmationLabel={form.originType === 'MANUAL' ? 'Iniciar workflow manual' : 'Iniciar workflow'}
          cancelLabel='Cancelar'
          onConfirm={handleSubmit}
          onCancel={() => setForm(null)}
        >
          <form onSubmit={(e) => e.preventDefault()} className="form-grid">
            <FormField
              label="Tipo de origem"
              required>
              <Select
                options={originTypeOptions}
                value={form.originType}
                onChange={(event) => setForm({ ...form, originType: event.target.value })}
              />
            </FormField>

            {form.originType !== 'MANUAL' && (
              <FormField
                label="ID da origem"
                hint="ID do caso, tarefa ou solicitação que originou esta instância"
              >
                <TextInput
                  value={form.originId}
                  onChange={(event) => setForm({ ...form, originId: event.target.value })}
                  placeholder="ID do caso/tarefa"
                />
              </FormField>
            )}

            <FormField
              label="Definição do workflow"
              hint="Workflow onde esta instância será executada"
            >
              <Select
                options={[
                  { value: '', label: 'Selecione um workflow' },
                ]}
                disabled
              />
              <span>{form.workflowDefinitionId ? 'Workflow selecionado' : 'Nenhum workflow selecionado'}</span>
            </FormField>
          </form>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}

export { WorkflowInstancePage };