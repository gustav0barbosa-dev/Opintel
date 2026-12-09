import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  ErrorAlert,
  FormField,
  LinkButton,
  LoadingState,
  PageHeader,
  Select,
  StatusBadge,
  TextArea,
  TextInput,
  useToast,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { operationalSystemService } from '@/shared/services/accessService';
import { workflowService } from '@/shared/services/workflowService';
import type {
  OperationalSystemView,
  SaveDraftRequest,
  StageRequest,
  TransitionRequest,
  TransitionView,
  VersionView,
  WorkflowDetail,
} from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface EditableStage {
  key: string;
  name: string;
  description: string;
  team: string;
  sla: string;
  approval: boolean;
  evidence: boolean;
  checklistText: string;
  type: string;
}

interface EditableTransition {
  key: string;
  sourceStageKey: string;
  targetStageKey: string;
  conditionType: string;
  conditionField: string;
  conditionOperator: string;
  conditionValue: string;
  requiredEvidence: boolean;
  requiredApprovalsText: string;
  requiredDependenciesText: string;
  mandatoryChecklistText: string;
}

interface MetadataForm {
  name: string;
  category: string;
  description: string;
  owner: string;
  sla: string;
  operationalSystemId: string;
}

const conditionTypes = [
  { value: 'FIELD_EQUALS', label: 'Campo igual a' },
  { value: 'FIELD_NOT_EQUALS', label: 'Campo diferente de' },
  { value: 'FIELD_GREATER_THAN', label: 'Campo maior que' },
  { value: 'FIELD_LESS_THAN', label: 'Campo menor que' },
  { value: 'CUSTOM', label: 'Condição personalizada' },
];

function linesToArray(value: string): string[] {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

function arrayToLines(value: string[] | null | undefined): string {
  return (value ?? []).join('\n');
}

function localKey(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function toEditableStages(version: VersionView): EditableStage[] {
  return version.stages.map((stage) => ({
    key: stage.id,
    name: stage.name,
    description: stage.description ?? '',
    team: stage.team ?? '',
    sla: stage.sla === null ? '' : String(stage.sla),
    approval: stage.approval,
    evidence: stage.evidence,
    checklistText: arrayToLines(stage.checklist),
    type: stage.type,
  }));
}

function toEditableTransitions(version: VersionView): EditableTransition[] {
  return version.transitions.map((transition) => ({
    key: transition.id,
    sourceStageKey: transition.sourceStageId,
    targetStageKey: transition.targetStageId,
    conditionType: transition.conditionType,
    conditionField: transition.conditionField ?? '',
    conditionOperator: transition.conditionOperator ?? '',
    conditionValue: transition.conditionValue ?? '',
    requiredEvidence: transition.requiredEvidence,
    requiredApprovalsText: arrayToLines(transition.requiredApprovals),
    requiredDependenciesText: arrayToLines(transition.requiredDependencies),
    mandatoryChecklistText: arrayToLines(transition.mandatoryChecklist),
  }));
}

function toMetadata(detail: WorkflowDetail): MetadataForm {
  const definition = detail.definition;
  return {
    name: definition.name,
    category: definition.category ?? '',
    description: definition.description ?? '',
    owner: definition.owner ?? '',
    sla: definition.sla === null ? '' : String(definition.sla),
    operationalSystemId: definition.operationalSystemId ?? '',
  };
}

export function WorkflowEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [detail, setDetail] = useState<WorkflowDetail | null>(null);
  const [helpdesks, setHelpdesks] = useState<OperationalSystemView[]>([]);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [metadata, setMetadata] = useState<MetadataForm | null>(null);
  const [stages, setStages] = useState<EditableStage[]>([]);
  const [transitions, setTransitions] = useState<EditableTransition[]>([]);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [isCreatingDraft, setIsCreatingDraft] = useState(false);
  const [preview, setPreview] = useState<VersionView | null>(null);
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);

  useDocumentTitle(detail ? `Workflow · ${detail.definition.name}` : 'Editor de workflow');

  const applyDetail = useCallback((data: WorkflowDetail) => {
    setDetail(data);
    setMetadata(toMetadata(data));
    setStages(toEditableStages(data.version));
    setTransitions(toEditableTransitions(data.version));
    setPreview(null);
  }, []);

  const load = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      const [workflow, helpdeskList] = await Promise.all([
        workflowService.get(id),
        operationalSystemService.list(),
      ]);
      applyDetail(workflow);
      setHelpdesks(helpdeskList);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, [id, applyDetail]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!id) {
    return null;
  }

  if (isLoading && detail === null) {
    return (
      <div className="page">
        <PageHeader eyebrow="Workflow" title="Editor de workflow" description="Carregando definição..." />
        <Card>
          <LoadingState message="Carregando workflow..." />
        </Card>
      </div>
    );
  }

  if (loadError || !detail || !metadata) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Workflow"
          title="Editor de workflow"
          description="Não foi possível carregar a definição."
          actions={
            <LinkButton to="/workflows" variant="secondary">
              Voltar
            </LinkButton>
          }
        />
        <ErrorAlert
          title="Falha ao carregar o workflow"
          error={loadError}
          onRetry={() => void load()}
        />
      </div>
    );
  }

  const draftEditable = preview === null && detail.version.editable;
  const displayedVersion = preview ?? detail.version;

  function addStage() {
    setStages((current) => [
      ...current,
      {
        key: localKey('stg'),
        name: '',
        description: '',
        team: '',
        sla: '',
        approval: false,
        evidence: false,
        checklistText: '',
        type: 'Atendimento',
      },
    ]);
  }

  function updateStage(key: string, patch: Partial<EditableStage>) {
    setStages((current) =>
      current.map((stage) => (stage.key === key ? { ...stage, ...patch } : stage)),
    );
  }

  function removeStage(key: string) {
    setStages((current) => current.filter((stage) => stage.key !== key));
    setTransitions((current) =>
      current.filter(
        (transition) => transition.sourceStageKey !== key && transition.targetStageKey !== key,
      ),
    );
  }

  function moveStage(index: number, direction: -1 | 1) {
    setStages((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function addTransition() {
    if (stages.length < 2) return;
    setTransitions((current) => [
      ...current,
      {
        key: localKey('trn'),
        sourceStageKey: stages[0].key,
        targetStageKey: stages[1].key,
        conditionType: 'FIELD_EQUALS',
        conditionField: '',
        conditionOperator: '',
        conditionValue: '',
        requiredEvidence: false,
        requiredApprovalsText: '',
        requiredDependenciesText: '',
        mandatoryChecklistText: '',
      },
    ]);
  }

  function updateTransition(key: string, patch: Partial<EditableTransition>) {
    setTransitions((current) =>
      current.map((transition) =>
        transition.key === key ? { ...transition, ...patch } : transition,
      ),
    );
  }

  function removeTransition(key: string) {
    setTransitions((current) => current.filter((transition) => transition.key !== key));
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detail || !metadata) return;
    setSaveError(null);
    setIsSaving(true);
    try {
      const stageRequests: StageRequest[] = stages.map((stage) => ({
        id: stage.key,
        name: stage.name.trim(),
        description: stage.description.trim(),
        team: stage.team.trim(),
        sla: stage.sla.trim() === '' ? null : Number(stage.sla),
        approval: stage.approval,
        evidence: stage.evidence,
        checklist: linesToArray(stage.checklistText),
        type: stage.type.trim(),
      }));

      const transitionRequests: TransitionRequest[] = transitions.map((transition) => ({
        id: transition.key,
        sourceStageId: transition.sourceStageKey,
        targetStageId: transition.targetStageKey,
        conditionType: transition.conditionType,
        conditionField: transition.conditionField.trim(),
        conditionOperator: transition.conditionOperator.trim(),
        conditionValue: transition.conditionValue.trim(),
        requiredEvidence: transition.requiredEvidence,
        requiredApprovals: linesToArray(transition.requiredApprovalsText),
        requiredDependencies: linesToArray(transition.requiredDependenciesText),
        mandatoryChecklist: linesToArray(transition.mandatoryChecklistText),
      }));

      const request: SaveDraftRequest = {
        name: metadata.name.trim(),
        category: metadata.category.trim(),
        description: metadata.description.trim(),
        owner: metadata.owner.trim(),
        sla: metadata.sla.trim() === '' ? null : Number(metadata.sla),
        stages: stageRequests,
        transitions: transitionRequests,
      };

      // O Helpdesk não faz parte de SaveDraftRequest; por isso é atualizado
      // separadamente antes de salvar etapas e transições do rascunho.
      await workflowService.update(detail.definition.id, {
        name: request.name,
        category: request.category,
        description: request.description,
        owner: request.owner,
        sla: request.sla,
        operationalSystemId: metadata.operationalSystemId || null,
      });
      const saved = await workflowService.saveDraft(detail.definition.id, request);
      applyDetail(saved);
      showToast({ title: 'Rascunho salvo', variant: 'success' });
      if (id) {
        navigate(`/workflows/${id}`, { replace: true });
      }
    } catch (cause) {
      setSaveError(cause);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePublish() {
    if (!detail) return;
    setIsPublishing(true);
    try {
      await workflowService.publish(detail.definition.id);
      setPublishConfirmOpen(false);
      showToast({
        title: 'Workflow publicado',
        description: 'A versão foi congelada e passa a ser imutável.',
        variant: 'success',
      });
      await load();
    } catch (cause) {
      setPublishConfirmOpen(false);
      showToast({
        title: 'Não foi possível publicar',
        description: cause instanceof Error ? cause.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsPublishing(false);
    }
  }

  async function handleCreateDraft() {
    if (!detail) return;
    setIsCreatingDraft(true);
    try {
      const created = await workflowService.createDraft(detail.definition.id);
      applyDetail(created);
      showToast({
        title: 'Novo rascunho criado',
        description: 'A versão publicada foi copiada para edição.',
        variant: 'success',
      });
    } catch (cause) {
      showToast({
        title: 'Não foi possível criar o rascunho',
        description: cause instanceof Error ? cause.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsCreatingDraft(false);
    }
  }

  async function handlePreviewVersion(versionId: string) {
    if (!detail) return;
    if (versionId === detail.version.id) {
      setPreview(null);
      return;
    }
    setPreviewLoadingId(versionId);
    try {
      const version = await workflowService.getVersion(detail.definition.id, versionId);
      setPreview(version);
    } catch (cause) {
      showToast({
        title: 'Não foi possível abrir a versão',
        description: cause instanceof Error ? cause.message : undefined,
        variant: 'error',
      });
    } finally {
      setPreviewLoadingId(null);
    }
  }

  const draftBadge = detail.definition.hasDraft ? (
    <StatusBadge variant="warning">
      Rascunho v{detail.definition.draftVersionNumber}
    </StatusBadge>
  ) : null;
  const publishedBadge =
    detail.definition.publishedVersionNumber !== null ? (
      <StatusBadge variant="success">
        Publicado v{detail.definition.publishedVersionNumber}
      </StatusBadge>
    ) : null;

  return (
    <div className="page">
      <PageHeader
        eyebrow="Workflow"
        title={detail.definition.name}
        description="Rascunho editável e versões publicadas imutáveis. O editor nunca altera uma versão congelada."
        actions={
          <div className="inline-actions">
            <LinkButton to="/workflows" variant="secondary">
              Voltar
            </LinkButton>
            {draftEditable ? (
              <>
                <Button
                  variant="secondary"
                  type="submit"
                  form="workflow-editor-form"
                  isLoading={isSaving}
                >
                  Salvar rascunho
                </Button>
                <Button onClick={() => setPublishConfirmOpen(true)}>Publicar</Button>
              </>
            ) : null}
          </div>
        }
      />

      <div className="inline-actions" style={{ justifyContent: 'flex-start', marginBottom: 4 }}>
        {draftBadge}
        {publishedBadge}
        <StatusBadge variant={displayedVersion.editable ? 'info' : 'neutral'}>
          {displayedVersion.editable ? 'Editável' : 'Imutável'}
        </StatusBadge>
        {preview ? (
          <StatusBadge variant="warning">Visualizando versão v{displayedVersion.versionNumber}</StatusBadge>
        ) : null}
      </div>

      {!draftEditable && !preview ? (
        <div className="alert alert--success" role="status">
          <div className="alert__content">
            <strong>Esta definição não possui rascunho editável</strong>
            <p>
              A versão publicada é imutável. Crie um novo rascunho a partir dela para evoluir o
              fluxo sem alterar o histórico.
            </p>
          </div>
          <Button onClick={() => void handleCreateDraft()} isLoading={isCreatingDraft}>
            Criar novo rascunho
          </Button>
        </div>
      ) : null}

      {preview ? (
        <div className="alert alert--success" role="status">
          <div className="alert__content">
            <strong>Visualizando a versão v{preview.versionNumber}</strong>
            <p>Versões publicadas são somente leitura.</p>
          </div>
          <Button variant="secondary" onClick={() => setPreview(null)}>
            Voltar ao rascunho
          </Button>
        </div>
      ) : null}

      {draftEditable ? (
        <form id="workflow-editor-form" onSubmit={handleSave}>
          <div className="stack">
            {saveError ? (
              <ErrorAlert title="Não foi possível salvar o rascunho" error={saveError} />
            ) : null}

            <Card title="Metadados" description="Dados gerais do workflow e vínculo com o Helpdesk.">
              <div className="form-grid">
                <FormField label="Nome" required className="span-2">
                  <TextInput
                    value={metadata.name}
                    onChange={(event) =>
                      setMetadata((current) =>
                        current ? { ...current, name: event.target.value } : current,
                      )
                    }
                    maxLength={255}
                    required
                  />
                </FormField>
                <FormField label="Categoria">
                  <TextInput
                    value={metadata.category}
                    onChange={(event) =>
                      setMetadata((current) =>
                        current ? { ...current, category: event.target.value } : current,
                      )
                    }
                    maxLength={120}
                  />
                </FormField>
                <FormField label="Responsável">
                  <TextInput
                    value={metadata.owner}
                    onChange={(event) =>
                      setMetadata((current) =>
                        current ? { ...current, owner: event.target.value } : current,
                      )
                    }
                    maxLength={120}
                  />
                </FormField>
                <FormField label="SLA (horas)" hint="Opcional. Deve ser positivo.">
                  <TextInput
                    type="number"
                    min={1}
                    value={metadata.sla}
                    onChange={(event) =>
                      setMetadata((current) =>
                        current ? { ...current, sla: event.target.value } : current,
                      )
                    }
                  />
                </FormField>
                <FormField label="Helpdesk">
                  <Select
                    options={[
                      { value: '', label: 'Sem Helpdesk' },
                      ...helpdesks.map((helpdesk) => ({
                        value: helpdesk.id,
                        label: `${helpdesk.name} (${helpdesk.status})`,
                      })),
                    ]}
                    value={metadata.operationalSystemId}
                    onChange={(event) =>
                      setMetadata((current) =>
                        current ? { ...current, operationalSystemId: event.target.value } : current,
                      )
                    }
                  />
                </FormField>
                <FormField label="Descrição" className="span-2">
                  <TextArea
                    value={metadata.description}
                    onChange={(event) =>
                      setMetadata((current) =>
                        current ? { ...current, description: event.target.value } : current,
                      )
                    }
                    maxLength={2000}
                  />
                </FormField>
              </div>
            </Card>

            <Card
              title="Etapas"
              description="A ordem define o orderIndex. O identificador local liga as transições ao salvar."
              actions={
                <Button variant="secondary" size="small" onClick={addStage}>
                  Adicionar etapa
                </Button>
              }
            >
              {stages.length === 0 ? (
                <p className="muted-text">
                  O workflow precisa de ao menos uma etapa para ser salvo ou publicado.
                </p>
              ) : (
                <div className="stack">
                  {stages.map((stage, index) => (
                    <div key={stage.key} className="item-card">
                      <div className="item-card__header">
                        <h3 className="item-card__title">
                          Etapa {index + 1}
                          <span className="muted-text text-mono"> · {stage.key}</span>
                        </h3>
                        <div className="inline-actions">
                          <Button
                            variant="ghost"
                            size="small"
                            onClick={() => moveStage(index, -1)}
                            disabled={index === 0}
                          >
                            ↑
                          </Button>
                          <Button
                            variant="ghost"
                            size="small"
                            onClick={() => moveStage(index, 1)}
                            disabled={index === stages.length - 1}
                          >
                            ↓
                          </Button>
                          <Button
                            variant="ghost"
                            size="small"
                            onClick={() => removeStage(stage.key)}
                            disabled={stages.length === 1}
                          >
                            Remover
                          </Button>
                        </div>
                      </div>
                      <div className="form-grid">
                        <FormField label="Nome" required>
                          <TextInput
                            value={stage.name}
                            onChange={(event) => updateStage(stage.key, { name: event.target.value })}
                            maxLength={255}
                            required
                          />
                        </FormField>
                        <FormField label="Tipo" hint="Campo livre do contrato StageRequest." required>
                          <TextInput
                            value={stage.type}
                            onChange={(event) => updateStage(stage.key, { type: event.target.value })}
                            maxLength={48}
                            required
                          />
                        </FormField>
                        <FormField label="Equipe">
                          <TextInput
                            value={stage.team}
                            onChange={(event) => updateStage(stage.key, { team: event.target.value })}
                            maxLength={120}
                          />
                        </FormField>
                        <FormField label="SLA da etapa (horas)">
                          <TextInput
                            type="number"
                            min={1}
                            value={stage.sla}
                            onChange={(event) => updateStage(stage.key, { sla: event.target.value })}
                          />
                        </FormField>
                        <FormField label="Descrição" className="span-2">
                          <TextArea
                            value={stage.description}
                            onChange={(event) =>
                              updateStage(stage.key, { description: event.target.value })
                            }
                            maxLength={2000}
                          />
                        </FormField>
                        <FormField
                          label="Checklist"
                          hint="Um item por linha."
                          className="span-2"
                        >
                          <TextArea
                            value={stage.checklistText}
                            onChange={(event) =>
                              updateStage(stage.key, { checklistText: event.target.value })
                            }
                            rows={2}
                          />
                        </FormField>
                        <div className="span-2">
                          <div className="checkbox-list">
                            <Checkbox
                              label="Exige aprovação"
                              checked={stage.approval}
                              onChange={(event) =>
                                updateStage(stage.key, { approval: event.target.checked })
                              }
                            />
                            <Checkbox
                              label="Exige evidência"
                              checked={stage.evidence}
                              onChange={(event) =>
                                updateStage(stage.key, { evidence: event.target.checked })
                              }
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card
              title="Transições"
              description="Ligações entre etapas. As referências usam os identificadores locais das etapas acima."
              actions={
                <Button
                  variant="secondary"
                  size="small"
                  onClick={addTransition}
                  disabled={stages.length < 2}
                >
                  Adicionar transição
                </Button>
              }
            >
              {transitions.length === 0 ? (
                <p className="muted-text">
                  Nenhuma transição definida. Opcional no rascunho; revise antes de publicar.
                </p>
              ) : (
                <div className="stack">
                  {transitions.map((transition, index) => (
                    <div key={transition.key} className="item-card">
                      <div className="item-card__header">
                        <h3 className="item-card__title">Transição {index + 1}</h3>
                        <Button
                          variant="ghost"
                          size="small"
                          onClick={() => removeTransition(transition.key)}
                        >
                          Remover
                        </Button>
                      </div>
                      <div className="form-grid">
                        <FormField label="Etapa de origem" required>
                          <Select
                            options={stages.map((stage) => ({
                              value: stage.key,
                              label: stage.name || '(sem nome)',
                            }))}
                            value={transition.sourceStageKey}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                sourceStageKey: event.target.value,
                              })
                            }
                            required
                          />
                        </FormField>
                        <FormField label="Etapa de destino" required>
                          <Select
                            options={stages.map((stage) => ({
                              value: stage.key,
                              label: stage.name || '(sem nome)',
                            }))}
                            value={transition.targetStageKey}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                targetStageKey: event.target.value,
                              })
                            }
                            required
                          />
                        </FormField>
                        <FormField label="Tipo de condição" required>
                          <Select
                            options={conditionTypes}
                            value={transition.conditionType}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                conditionType: event.target.value,
                              })
                            }
                            required
                          />
                        </FormField>
                        <FormField label="Campo da condição">
                          <TextInput
                            value={transition.conditionField}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                conditionField: event.target.value,
                              })
                            }
                            maxLength={120}
                          />
                        </FormField>
                        <FormField label="Operador">
                          <TextInput
                            value={transition.conditionOperator}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                conditionOperator: event.target.value,
                              })
                            }
                            maxLength={32}
                          />
                        </FormField>
                        <FormField label="Valor">
                          <TextInput
                            value={transition.conditionValue}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                conditionValue: event.target.value,
                              })
                            }
                            maxLength={255}
                          />
                        </FormField>
                        <FormField
                          label="Aprovações exigidas"
                          hint="Uma por linha."
                        >
                          <TextArea
                            value={transition.requiredApprovalsText}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                requiredApprovalsText: event.target.value,
                              })
                            }
                            rows={2}
                          />
                        </FormField>
                        <FormField label="Dependências" hint="Uma por linha.">
                          <TextArea
                            value={transition.requiredDependenciesText}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                requiredDependenciesText: event.target.value,
                              })
                            }
                            rows={2}
                          />
                        </FormField>
                        <FormField
                          label="Checklist obrigatório"
                          hint="Um item por linha."
                          className="span-2"
                        >
                          <TextArea
                            value={transition.mandatoryChecklistText}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                mandatoryChecklistText: event.target.value,
                              })
                            }
                            rows={2}
                          />
                        </FormField>
                        <div className="span-2">
                          <Checkbox
                            label="Exige evidência"
                            checked={transition.requiredEvidence}
                            onChange={(event) =>
                              updateTransition(transition.key, {
                                requiredEvidence: event.target.checked,
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </form>
      ) : (
        <VersionReadOnly version={displayedVersion} />
      )}

      <Card
        title="Versões"
        description="Clique em uma versão para visualizá-la. Apenas rascunhos podem ser editados."
      >
        <div className="version-list">
          {detail.versions.map((version) => {
            const isActive = displayedVersion.id === version.id;
            return (
              <div
                key={version.id}
                className={`version-list__item${isActive ? ' version-list__item--active' : ''}`}
              >
                <div>
                  <strong>v{version.versionNumber}</strong>{' '}
                  <StatusBadge variant={version.status === 'Publicado' ? 'success' : 'warning'}>
                    {version.status}
                  </StatusBadge>
                  <div className="muted-text">
                    {version.publishedAt
                      ? `Publicada em ${formatDateTime(version.publishedAt)}`
                      : `Criada em ${formatDateTime(version.createdAt)}`}
                    {version.editable ? ' · editável' : ' · imutável'}
                  </div>
                </div>
                <Button
                  variant={isActive ? 'secondary' : 'ghost'}
                  size="small"
                  isLoading={previewLoadingId === version.id}
                  onClick={() => void handlePreviewVersion(version.id)}
                >
                  {isActive ? 'Em exibição' : 'Visualizar'}
                </Button>
              </div>
            );
          })}
        </div>
      </Card>

      <ConfirmDialog
        open={publishConfirmOpen}
        title="Publicar workflow"
        description="A versão atual do rascunho será validada e congelada como versão publicada imutável. Depois disso, novas alterações exigem um novo rascunho."
        confirmLabel="Publicar"
        variant="primary"
        isLoading={isPublishing}
        onConfirm={() => void handlePublish()}
        onClose={() => setPublishConfirmOpen(false)}
      />
    </div>
  );
}

function TransitionReadOnly({
  transition,
  stageNames,
}: {
  transition: TransitionView;
  stageNames: Record<string, string>;
}) {
  const source = stageNames[transition.sourceStageId] ?? transition.sourceStageId;
  const target = stageNames[transition.targetStageId] ?? transition.targetStageId;
  return (
    <div className="item-card">
      <div className="item-card__header">
        <h3 className="item-card__title">
          {source} → {target}
        </h3>
        <StatusBadge variant="info">{transition.conditionType}</StatusBadge>
      </div>
      <dl className="detail-grid">
        <div>
          <dt>Campo</dt>
          <dd>{transition.conditionField ?? '—'}</dd>
        </div>
        <div>
          <dt>Operador</dt>
          <dd>{transition.conditionOperator ?? '—'}</dd>
        </div>
        <div>
          <dt>Valor</dt>
          <dd>{transition.conditionValue ?? '—'}</dd>
        </div>
        <div>
          <dt>Exige evidência</dt>
          <dd>{transition.requiredEvidence ? 'Sim' : 'Não'}</dd>
        </div>
        <div>
          <dt>Aprovações</dt>
          <dd>{transition.requiredApprovals.join(', ') || '—'}</dd>
        </div>
        <div>
          <dt>Dependências</dt>
          <dd>{transition.requiredDependencies.join(', ') || '—'}</dd>
        </div>
        <div>
          <dt>Checklist obrigatório</dt>
          <dd>{transition.mandatoryChecklist.join(', ') || '—'}</dd>
        </div>
      </dl>
    </div>
  );
}

function VersionReadOnly({ version }: { version: VersionView }) {
  const stageNames = Object.fromEntries(
    version.stages.map((stage) => [stage.id, stage.name] as const),
  );

  return (
    <div className="stack">
      <Card
        title={`Versão v${version.versionNumber}`}
        description={`Status ${version.status}. Conteúdo congelado, sem edição direta.`}
      >
        <h3 className="permission-group__title">Etapas</h3>
        {version.stages.length === 0 ? (
          <p className="muted-text">Esta versão não possui etapas.</p>
        ) : (
          <div className="stack">
            {version.stages.map((stage, index) => (
              <div key={stage.id} className="item-card">
                <div className="item-card__header">
                  <h3 className="item-card__title">
                    {index + 1}. {stage.name}
                  </h3>
                  <StatusBadge variant="neutral">{stage.type}</StatusBadge>
                </div>
                <dl className="detail-grid">
                  <div>
                    <dt>Equipe</dt>
                    <dd>{stage.team ?? '—'}</dd>
                  </div>
                  <div>
                    <dt>SLA</dt>
                    <dd>{stage.sla === null ? '—' : `${stage.sla} h`}</dd>
                  </div>
                  <div>
                    <dt>Aprovação</dt>
                    <dd>{stage.approval ? 'Sim' : 'Não'}</dd>
                  </div>
                  <div>
                    <dt>Evidência</dt>
                    <dd>{stage.evidence ? 'Sim' : 'Não'}</dd>
                  </div>
                  <div>
                    <dt>Descrição</dt>
                    <dd>{stage.description ?? '—'}</dd>
                  </div>
                  <div>
                    <dt>Checklist</dt>
                    <dd>{stage.checklist.join(', ') || '—'}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Transições" description="Ligações congeladas nesta versão.">
        {version.transitions.length === 0 ? (
          <p className="muted-text">Esta versão não possui transições.</p>
        ) : (
          <div className="stack">
            {version.transitions.map((transition) => (
              <TransitionReadOnly key={transition.id} transition={transition} stageNames={stageNames} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
