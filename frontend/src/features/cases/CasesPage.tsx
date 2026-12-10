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
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { caseService, operationalSystemService } from '@/shared/services/accessService';
import { catalogService } from '@/shared/services/catalogService';
import { ticketTypeService } from '@/shared/services/ticketTypeService';
import { workflowService } from '@/shared/services/workflowService';
import { formService } from '@/shared/services/formService';
import type {
  CaseRequest,
  CaseView,
  CategoryView,
  OperationalSystemView,
  PriorityView,
  TicketTypeView,
  WorkflowSummary,
} from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface FormFieldDef {
  key: string;
  label?: string;
  description?: string;
  type: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

function DynamicForm({
  fields,
  fieldKeys,
  initialValues,
  onValuesChange,
}: {
  fields: FormFieldDef[];
  fieldKeys: string[];
  initialValues: Record<string, string>;
  onValuesChange: (values: Record<string, string>) => void;
}) {
  const handleChange = (
    key: string,
    event: React.ChangeEvent,
    fieldType: string,
  ) => {
    let value = '';
    if (event.target.type === 'checkbox') {
      value = event.target.checked ? 'true' : 'false';
    } else {
      value = event.target.value;
    }
    // Find the field definition to get its type
    const field = fields.find((f) => f.key === key);
    const type = field ? field.type : 'TEXT';
    onValuesChange({ ...initialValues, [key]: value });
  };

  return (
    <div className="dynamic-form">
      {fieldKeys.map((key) => {
        const field = fields.find((f) => f.key === key);
        if (!field) return null;
        const isSelect = field.type === 'SELECT' || field.type === 'MULTISELECT';
        return (
          <FormField
            key={key}
            label={field.label || key}
            hint={field.description}
            required={field.required !== false}
          >
            {isSelect ? (
              <Select
                options={field.options?.map((opt) => ({ value: opt.value, label: opt.label }))}
                value={initialValues[key]}
                onChange={(e) => handleChange(key, e, field.type)}
              />
            ) : (
              <TextInput
                value={initialValues[key]}
                onChange={(e) => handleChange(key, e, field.type)}
                placeholder={field.placeholder}
                maxLength={field.maxLength ?? 255}
              />
            )}
          </FormField>
        );
      })}
    </div>
  );
}

const columns: DataTableColumn<CaseView>[] = [
  { key: 'solicitante', header: 'Solicitante', render: (row) => row.solicitante },
  { key: 'descricao', header: 'Descrição', render: (row) => row.descricao ?? '—' },
  {
    key: 'categoria',
    header: 'Categoria',
    render: (row) => row.categoria ?? '—',
  },
  {
    key: 'processo',
    header: 'Processo',
    render: (row) =>
      row.workflowVersionId ? (
        <StatusBadge variant="success">Com workflow</StatusBadge>
      ) : (
        <StatusBadge variant="neutral">Sem workflow</StatusBadge>
      ),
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
  const [ticketTypes, setTicketTypes] = useState<TicketTypeView[]>([]);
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
  const [ticketTypeId, setTicketTypeId] = useState('');
  const [helpdeskId, setHelpdeskId] = useState('');
  const [workflowId, setWorkflowId] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [createdMessage, setCreatedMessage] = useState<string | null>(null);

  // Dynamic form state
  const [publishedForm, setPublishedForm] = useState<FormVersionView | null>(null);
  const [formFieldKeys, setFormFieldKeys] = useState<string[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [isFormLoading, setIsFormLoading] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [caseList, helpdeskList, ticketTypeList, workflowList, categoryList, priorityList] =
        await Promise.all([
          caseService.list(),
          operationalSystemService.list(),
          ticketTypeService.list(),
          workflowService.list(),
          catalogService.listCategories(),
          catalogService.listPriorities(),
        ]);
      setCases(caseList);
      setHelpdesks(helpdeskList);
      setTicketTypes(ticketTypeList);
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

  // Fetch published form when ticket type changes
  useEffect(() => {
    if (!ticketTypeId) {
      setPublishedForm(null);
      setFormFieldKeys([]);
      setFormValues({});
      setIsFormLoading(false);
      return;
    }
    setIsFormLoading(true);
    // Step 1: Get ticket type detail to find formDefinitionId
    ticketTypeService
      .get(ticketTypeId)
      .then((ticketType) => {
        if (!ticketType.formDefinitionId) {
          setPublishedForm(null);
          setFormFieldKeys([]);
          setFormValues({});
          setIsFormLoading(false);
          return;
        }
        // Step 2: List versions of the form to find the published one
        return formService.listVersions(ticketType.formDefinitionId);
      })
      .then((versions) => {
        const publishedVersion = versions.find((v) => v.status === 'Publicado');
        if (!publishedVersion) {
          setPublishedForm(null);
          setFormFieldKeys([]);
          setFormValues({});
          setIsFormLoading(false);
          return;
        }
        // Step 3: Get the published version with fields and rules
        return formService.getVersion(ticketType.formDefinitionId, publishedVersion.id);
      })
      .then((versionView) => {
        setPublishedForm(versionView);
        // Extract field keys from fields for value tracking
        const fieldKeys = versionView.fields?.map((f: any) => f.key) || [];
        setFormFieldKeys(fieldKeys);
        // Initialize form values from default values
        const initialValues: Record<string, string> = {};
        fieldKeys.forEach((key) => {
          const field = versionView.fields?.find((f: any) => f.key === key);
          initialValues[key] = field?.defaultValue ?? '';
        });
        setFormValues(initialValues);
        setIsFormLoading(false);
      })
      .catch((cause) => {
        console.error('Error loading form:', cause);
        setPublishedForm(null);
        setFormFieldKeys([]);
        setFormValues({});
        setIsFormLoading(false);
      });
  }, [ticketTypeId]);

  const activeTicketTypes = useMemo(
    () => ticketTypes.filter((item) => item.active),
    [ticketTypes],
  );

  const selectedTicketType = useMemo(
    () => activeTicketTypes.find((item) => item.id === ticketTypeId) ?? null,
    [activeTicketTypes, ticketTypeId],
  );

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
    if (!ticketTypeId && !helpdeskId && helpdesks.length > 0) {
      setHelpdeskId(helpdesks[0].id);
    }
  }, [helpdesks, helpdeskId, ticketTypeId]);

  useEffect(() => {
    if (ticketTypeId) {
      return;
    }
    if (!availableWorkflows.some((workflow) => workflow.id === workflowId)) {
      setWorkflowId('');
    }
  }, [availableWorkflows, workflowId, ticketTypeId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError(null);
    setCreatedMessage(null);
    setIsSaving(true);

    try {
      // Build form answers from dynamic form fields
      const formAnswers: Record<string, string> = {};
      formFieldKeys.forEach((key) => {
        formAnswers[key] = formValues[key] ?? '';
      });

      const payload: CaseRequest = {
        solicitante: solicitante.trim(),
        equipamento: equipamento.trim(),
        descricao: descricao.trim(),
        ...(ticketTypeId && { ticketTypeId }),
        ...(Object.keys(formAnswers).length > 0 && { formAnswersJson: JSON.stringify(formAnswers) }),
      };

      if (ticketTypeId) {
        // No need to set operationalSystemId here - ticketType resolves it
      } else {
        payload.operationalSystemId = helpdeskId;
        if (workflowId) {
          payload.workflowDefinitionId = workflowId;
        }
      }
      if (categoria) {
        payload.categoria = categoria;
      }
      if (prioridade) {
        payload.prioridade = prioridade;
      }

      const created = await caseService.create(payload);
      setCreatedMessage(
        created.workflowVersionId
          ? `Ticket de "${created.solicitante}" aberto com a versão publicada do workflow.`
          : `Ticket de "${created.solicitante}" aberto sem workflow.`,
      );
      setSolicitante('');
      setEquipamento('');
      setDescricao('');
      setCategoria('');
      setPrioridade('');
      setFormValues({});
      setFormFieldKeys([]);
      setPublishedForm(null);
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

  const hasOpeningOptions = helpdesks.length > 0 || activeTicketTypes.length > 0;
  const selectedHelpdesk = helpdesks.find(
    (helpdesk) => helpdesk.id === (selectedTicketType?.operationalSystemId ?? helpdeskId),
  );
  const selectedWorkflow = workflows.find(
    (workflow) => workflow.id === selectedTicketType?.workflowDefinitionId,
  );

  return (
    <div className="page">
      <PageHeader
        eyebrow="Operação"
        title="Casos e tarefas"
        description="Abra tickets por tipo de chamado ou diretamente em um Helpdesk. O workflow é opcional."
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar os tickets"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      {!hasOpeningOptions ? (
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
          description="Escolha um tipo de chamado configurado ou monte o atendimento manualmente."
        >
          {saveError ? (
            <ErrorAlert title="Não foi possível abrir o ticket" error={saveError} />
          ) : null}

          {createdMessage ? (
            <div className="alert alert--success" role="status">
              {createdMessage}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="form-grid">
            <FormField
              label="Tipo de chamado"
              hint="Quando escolhido, o tipo resolve Helpdesk, workflow e padrões."
            >
              <Select
                options={[
                  { value: '', label: 'Sem tipo (configurar manualmente)' },
                  ...activeTicketTypes.map((item) => ({
                    value: item.id,
                    label: `${item.name} (${item.code})`,
                  })),
                ]}
                value={ticketTypeId}
                onChange={(event) => setTicketTypeId(event.target.value)}
              />
            </FormField>

            {selectedTicketType ? (
              <div className="callout">
                <StatusBadge variant="info">Tipo configurado</StatusBadge>
                <h2>{selectedTicketType.name}</h2>
                <p>
                  Helpdesk: {selectedHelpdesk?.name ?? 'definido pelo tipo'} · Processo:{' '}
                  {selectedTicketType.workflowDefinitionId
                    ? selectedWorkflow?.name ?? 'workflow configurado'
                    : 'sem workflow'}
                </p>
                {publishedForm && formFieldKeys.length > 0 ? (
                  <FormField
                    label="Respostas do formulário"
                    hint="Respostas serão validadas e persistidas no ticket"
                  >
                    <DynamicForm
                      fields={publishedForm.fields}
                      fieldKeys={formFieldKeys}
                      initialValues={formValues}
                      onValuesChange={setFormValues}
                    />
                  </FormField>
                ) : null}
              </div>
            ) : (
              <>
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
                  hint="Opcional. Sem workflow o ticket opera apenas no Helpdesk."
                >
                  <Select
                    options={[
                      { value: '', label: 'Sem workflow (Helpdesk puro)' },
                      ...availableWorkflows.map((workflow) => ({
                        value: workflow.id,
                        label: `${workflow.name} — v${workflow.publishedVersionNumber}`,
                      })),
                    ]}
                    value={workflowId}
                    onChange={(event) => setWorkflowId(event.target.value)}
                  />
                </FormField>
              </>
            )}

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
              hint="Opcional. Sobrepõe a categoria padrão do tipo de chamado."
            >
              <Select
                options={[
                  { value: '', label: 'Padrão do tipo/backend' },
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
              hint="Opcional. Sobrepõe a prioridade padrão do tipo de chamado."
            >
              <Select
                options={[
                  { value: '', label: 'Padrão do tipo/backend' },
                  ...priorities
                    .filter((item) => item.status === 'Ativo')
                    .map((item) => ({ value: item.name, label: `${item.name} (N${item.level})` })),
                ]}
                value={prioridade}
                onChange={(event) => setPrioridade(event.target.value)}
              />
            </FormField>

            <div className="form-actions">
              <Button type="submit" isLoading={isSaving}>
                Abrir ticket
              </Button>
            </div>
          </form>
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
