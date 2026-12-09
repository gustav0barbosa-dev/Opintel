import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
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
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { caseService, operationalSystemService } from '@/shared/services/accessService';
import { catalogService } from '@/shared/services/catalogService';
import { workflowService } from '@/shared/services/workflowService';
import type {
  CaseView,
  CategoryView,
  OperationalSystemView,
  PriorityView,
  WorkflowSummary,
} from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

const columns: DataTableColumn<CaseView>[] = [
  { key: 'solicitante', header: 'Solicitante', render: (row) => row.solicitante },
  { key: 'descricao', header: 'Descrição', render: (row) => row.descricao ?? '—' },
  {
    key: 'categoria',
    header: 'Categoria',
    render: (row) => row.categoria ?? '—',
  },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <StatusBadge variant="info">{row.status}</StatusBadge>,
  },
  { key: 'prioridade', header: 'Prioridade', render: (row) => row.prioridade },
  {
    key: 'criado',
    header: 'Aberto em',
    render: (row) => formatDateTime(row.dataCriacao),
  },
];

export function CasesPage() {
  useDocumentTitle('Casos e tarefas');

  const [cases, setCases] = useState<CaseView[] | null>(null);
  const [helpdesks, setHelpdesks] = useState<OperationalSystemView[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowSummary[]>([]);
  const [categories, setCategories] = useState<CategoryView[]>([]);
  const [priorities, setPriorities] = useState<PriorityView[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<unknown>(null);

  const [solicitante, setSolicitante] = useState('');
  const [equipamento, setEquipamento] = useState('');
  const [descricao, setDescricao] = useState('');
  const [categoria, setCategoria] = useState('');
  const [prioridade, setPrioridade] = useState('');
  const [helpdeskId, setHelpdeskId] = useState('');
  const [workflowId, setWorkflowId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [createdMessage, setCreatedMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [caseList, helpdeskList, workflowList, categoryList, priorityList] =
        await Promise.all([
          caseService.list(),
          operationalSystemService.list(),
          workflowService.list(),
          catalogService.listCategories(),
          catalogService.listPriorities(),
        ]);
      setCases(caseList);
      setHelpdesks(helpdeskList);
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

  const availableWorkflows = useMemo(
    () =>
      workflows.filter(
        (workflow) =>
          workflow.operationalSystemId === helpdeskId &&
          workflow.publishedVersionNumber !== null,
      ),
    [workflows, helpdeskId],
  );

  useEffect(() => {
    if (!helpdeskId && helpdesks.length > 0) {
      setHelpdeskId(helpdesks[0].id);
    }
  }, [helpdesks, helpdeskId]);

  useEffect(() => {
    if (!availableWorkflows.some((workflow) => workflow.id === workflowId)) {
      setWorkflowId(availableWorkflows[0]?.id ?? '');
    }
  }, [availableWorkflows, workflowId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError(null);
    setCreatedMessage(null);
    setIsSaving(true);

    try {
      const created = await caseService.create({
        solicitante: solicitante.trim(),
        equipamento: equipamento.trim(),
        descricao: descricao.trim(),
        operationalSystemId: helpdeskId,
        workflowDefinitionId: workflowId,
        categoria: categoria || undefined,
        prioridade: prioridade || undefined,
      });
      setCreatedMessage(`Ticket de "${created.solicitante}" aberto com a versão publicada do workflow.`);
      setSolicitante('');
      setEquipamento('');
      setDescricao('');
      setCategoria('');
      setPrioridade('');
      await load();
    } catch (cause) {
      setSaveError(cause);
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading && cases === null) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Operação"
          title="Casos e tarefas"
          description="Carregando tickets da organização..."
        />
        <Card>
          <LoadingState message="Carregando tickets..." />
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Operação"
        title="Casos e tarefas"
        description="Abra tickets dentro de um Helpdesk e acompanhe a execução da versão publicada do workflow."
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar os tickets"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      {helpdesks.length === 0 ? (
        <Card>
          <EmptyState
            title="Crie um Helpdesk antes de abrir tickets"
            description="Todo ticket nasce dentro de um Helpdesk da organização."
            action={
              <LinkButton to="/helpdesks/new" variant="primary">
                Criar Helpdesk
              </LinkButton>
            }
          />
        </Card>
      ) : (
        <Card
          title="Abrir ticket"
          description="Selecione o Helpdesk e o workflow publicado que iniciará a execução."
        >
          {saveError ? (
            <ErrorAlert title="Não foi possível abrir o ticket" error={saveError} />
          ) : null}

          {createdMessage ? (
            <div className="alert alert--success" role="status">
              {createdMessage}
            </div>
          ) : null}

          {availableWorkflows.length === 0 ? (
            <div className="callout">
              <StatusBadge variant="warning">Workflow pendente</StatusBadge>
              <h2>Nenhum workflow publicado neste Helpdesk</h2>
              <p>
                Crie um workflow vinculado ao Helpdesk, salve o rascunho e
                publique uma versão. Só então um ticket pode ser aberto.
              </p>
              <div className="callout__actions">
                <LinkButton to="/workflows" variant="secondary">
                  Ver workflows
                </LinkButton>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="form-grid">
              <FormField label="Solicitante" required>
                <TextInput
                  value={solicitante}
                  onChange={(event) => setSolicitante(event.target.value)}
                  maxLength={255}
                  required
                />
              </FormField>

              <FormField label="Equipamento">
                <TextInput
                  value={equipamento}
                  onChange={(event) => setEquipamento(event.target.value)}
                  maxLength={120}
                />
              </FormField>

              <FormField label="Descrição">
                <TextInput
                  value={descricao}
                  onChange={(event) => setDescricao(event.target.value)}
                  maxLength={500}
                />
              </FormField>

              <FormField
                label="Categoria"
                hint="Opcional. Somente categorias ativas do catálogo são ofertadas."
              >
                <Select
                  options={[
                    { value: '', label: 'Sem categoria' },
                    ...categories
                      .filter((item) => item.status === 'Ativo')
                      .map((item) => ({ value: item.name, label: item.name })),
                  ]}
                  value={categoria}
                  onChange={(event) => setCategoria(event.target.value)}
                />
              </FormField>

              <FormField
                label="Prioridade"
                hint="Opcional. O backend aplica a prioridade padrão quando vazio."
              >
                <Select
                  options={[
                    { value: '', label: 'Padrão do backend' },
                    ...priorities
                      .filter((item) => item.status === 'Ativo')
                      .map((item) => ({ value: item.name, label: `${item.name} (N${item.level})` })),
                  ]}
                  value={prioridade}
                  onChange={(event) => setPrioridade(event.target.value)}
                />
              </FormField>

              <FormField label="Helpdesk" required>
                <Select
                  options={helpdesks.map((helpdesk) => ({
                    value: helpdesk.id,
                    label: `${helpdesk.name} (${helpdesk.status})`,
                  }))}
                  value={helpdeskId}
                  onChange={(event) => setHelpdeskId(event.target.value)}
                  required
                />
              </FormField>

              <FormField
                label="Workflow publicado"
                hint="A versão escolhida fica congelada no ticket."
                required
              >
                <Select
                  options={availableWorkflows.map((workflow) => ({
                    value: workflow.id,
                    label: `${workflow.name} — v${workflow.publishedVersionNumber}`,
                  }))}
                  value={workflowId}
                  onChange={(event) => setWorkflowId(event.target.value)}
                  required
                />
              </FormField>

              <div className="form-actions">
                <Button type="submit" isLoading={isSaving}>
                  Abrir ticket
                </Button>
              </div>
            </form>
          )}
        </Card>
      )}

      <Card title="Tickets da organização">
        <DataTable
          columns={columns}
          rows={cases ?? []}
          getRowId={(row) => row.id}
          caption="Tickets da organização"
          isLoading={isLoading}
          emptyMessage="Nenhum ticket aberto nesta organização."
        />
      </Card>
    </div>
  );
}
