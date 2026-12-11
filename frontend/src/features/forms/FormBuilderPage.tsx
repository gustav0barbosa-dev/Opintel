import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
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
import { formService } from '@/shared/services/formService';
import type {
  FormDetail,
  FormFieldOption,
  FormFieldRequest,
  FormFieldView,
  FormRuleRequest,
  FormRuleView,
  FormVersionSummary,
  FormVersionView,
  SaveFormDraftRequest,
} from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface EditableField {
  key: string;
  id?: string;
  fieldKey: string;
  label: string;
  description: string;
  type: string;
  required: boolean;
  defaultValue: string;
  placeholder: string;
  optionsText: string;
  validation: string;
  mask: string;
  visible: boolean;
  editable: boolean;
  listVisible: boolean;
  filterable: boolean;
}

interface EditableRule {
  key: string;
  id?: string;
  sourceFieldKey: string;
  operator: string;
  value: string;
  action: string;
  targetFieldKey: string;
}

interface MetadataForm {
  name: string;
  code: string;
  description: string;
}

interface PreviewField {
  key: string;
  label: string;
  type: string;
  required: boolean;
  description: string | null;
  placeholder: string | null;
  defaultValue: string | null;
  options: FormFieldOption[];
  visible: boolean;
  editable: boolean;
}

interface PreviewRule {
  sourceFieldKey: string;
  operator: string;
  value: string;
  action: string;
  targetFieldKey: string;
}

const fieldTypes = [
  { value: 'TEXT', label: 'Texto curto' },
  { value: 'TEXTAREA', label: 'Texto longo' },
  { value: 'NUMBER', label: 'Número' },
  { value: 'DATE', label: 'Data' },
  { value: 'DATETIME', label: 'Data e hora' },
  { value: 'SELECT', label: 'Seleção única' },
  { value: 'MULTISELECT', label: 'Seleção múltipla' },
  { value: 'CHECKBOX', label: 'Checkbox (sim/não)' },
  { value: 'EMAIL', label: 'E-mail' },
  { value: 'PHONE', label: 'Telefone' },
  { value: 'CPF_CNPJ', label: 'CPF/CNPJ' },
  { value: 'FILE', label: 'Anexo' },
  { value: 'USER', label: 'Usuário' },
  { value: 'TEAM', label: 'Equipe' },
  { value: 'REFERENCE', label: 'Campo de referência' },
];

const operators = [
  { value: 'EQUALS', label: 'Igual a' },
  { value: 'NOT_EQUALS', label: 'Diferente de' },
  { value: 'FILLED', label: 'Está preenchido' },
  { value: 'EMPTY', label: 'Está vazio' },
  { value: 'CONTAINS', label: 'Contém opção' },
];

const actions = [
  { value: 'SHOW', label: 'Exibir campo' },
  { value: 'HIDE', label: 'Ocultar campo' },
  { value: 'REQUIRED', label: 'Tornar obrigatório' },
  { value: 'OPTIONAL', label: 'Tornar opcional' },
  { value: 'SET_DEFAULT', label: 'Definir valor padrão' },
];

function localKey(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function parseOptions(value: string): FormFieldOption[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [rawValue, ...rest] = line.split('|');
      const optionValue = rawValue.trim();
      const label = rest.join('|').trim();
      return { value: optionValue, label: label || optionValue };
    })
    .filter((option) => option.value !== '');
}

function formatOptions(options: FormFieldOption[] | undefined): string {
  if (!options) return '';
  return options.map((option) => `${option.value}|${option.label}`).join('\n');
}

function isOptionField(type: string): boolean {
  return type === 'SELECT' || type === 'MULTISELECT';
}

function toEditableFields(version: FormVersionView): EditableField[] {
  return version.fields.map((field: FormFieldView) => ({
    key: field.id,
    id: field.id,
    fieldKey: field.key,
    label: field.label,
    description: field.description ?? '',
    type: field.type,
    required: field.required,
    defaultValue: field.defaultValue ?? '',
    placeholder: field.placeholder ?? '',
    optionsText: formatOptions(field.options),
    validation: field.validation ?? '',
    mask: field.mask ?? '',
    visible: field.visible,
    editable: field.editable,
    listVisible: field.listVisible,
    filterable: field.filterable,
  }));
}

function toEditableRules(version: FormVersionView): EditableRule[] {
  return version.rules.map((rule: FormRuleView) => ({
    key: rule.id,
    id: rule.id,
    sourceFieldKey: rule.sourceFieldKey,
    operator: rule.operator,
    value: rule.value ?? '',
    action: rule.action,
    targetFieldKey: rule.targetFieldKey,
  }));
}

function toPreviewFields(fields: EditableField[]): PreviewField[] {
  return fields.map((field) => ({
    key: field.fieldKey.trim().toLowerCase(),
    label: field.label,
    type: field.type,
    required: field.required,
    description: field.description || null,
    placeholder: field.placeholder || null,
    defaultValue: field.defaultValue || null,
    options: parseOptions(field.optionsText),
    visible: field.visible,
    editable: field.editable,
  }));
}

function versionPreviewFields(fields: FormFieldView[]): PreviewField[] {
  return fields.map((field) => ({
    key: field.key,
    label: field.label,
    type: field.type,
    required: field.required,
    description: field.description ?? '',
    placeholder: field.placeholder ?? '',
    defaultValue: field.defaultValue ?? '',
    options: field.options ?? [],
    visible: field.visible,
    editable: field.editable,
  }));
}

function toPreviewRules(rules: EditableRule[]): PreviewRule[] {
  return rules.map((rule) => ({
    sourceFieldKey: rule.sourceFieldKey,
    operator: rule.operator,
    value: rule.value,
    action: rule.action,
    targetFieldKey: rule.targetFieldKey,
  }));
}

function versionPreviewRules(rules: FormRuleView[]): PreviewRule[] {
  return rules.map((rule) => ({
    sourceFieldKey: rule.sourceFieldKey,
    operator: rule.operator,
    value: rule.value ?? '',
    action: rule.action,
    targetFieldKey: rule.targetFieldKey,
  }));
}

function matchesCondition(operator: string, current: string, expected: string): boolean {
  switch (operator) {
    case 'EQUALS':
      return current === expected;
    case 'NOT_EQUALS':
      return current !== expected;
    case 'FILLED':
      return current.trim() !== '';
    case 'EMPTY':
      return current.trim() === '';
    case 'CONTAINS':
      return current
        .split(',')
        .map((item) => item.trim())
        .includes(expected);
    default:
      return false;
  }
}

interface EffectiveField {
  visible: boolean;
  required: boolean;
  value: string;
}

function computeEffective(
  fields: PreviewField[],
  rules: PreviewRule[],
  values: Record<string, string>,
): Map<string, EffectiveField> {
  const state = new Map<string, EffectiveField>();
  fields.forEach((field) => {
    state.set(field.key, {
      visible: field.visible,
      required: field.required,
      value: values[field.key] ?? field.defaultValue ?? '',
    });
  });

  for (const rule of rules) {
    const source = state.get(rule.sourceFieldKey);
    const target = state.get(rule.targetFieldKey);
    if (!source || !target) continue;
    if (!matchesCondition(rule.operator, source.value, rule.value)) continue;
    if (rule.action === 'SET_DEFAULT' && target.value.trim() === '') {
      target.value = rule.value;
    }
  }

  for (const rule of rules) {
    const source = state.get(rule.sourceFieldKey);
    const target = state.get(rule.targetFieldKey);
    if (!source || !target) continue;
    if (!matchesCondition(rule.operator, source.value, rule.value)) continue;
    if (rule.action === 'SHOW') target.visible = true;
    if (rule.action === 'HIDE') target.visible = false;
    if (rule.action === 'REQUIRED') target.required = true;
    if (rule.action === 'OPTIONAL') target.required = false;
  }

  return state;
}

function FormPreview({
  fields,
  rules,
  emptyMessage,
}: {
  fields: PreviewField[];
  rules: PreviewRule[];
  emptyMessage: string;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const effective = computeEffective(fields, rules, values);

  function setValue(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  const visibleFields = fields.filter((field) => effective.get(field.key)?.visible);

  if (fields.length === 0) {
    return <p className="muted-text">{emptyMessage}</p>;
  }

  return (
    <div className="form-preview">
      {visibleFields.length === 0 ? (
        <p className="muted-text">
          Todas as regras ocultaram os campos para os valores atuais. Ajuste os valores ou as regras.
        </p>
      ) : (
        visibleFields.map((field) => {
          const state = effective.get(field.key);
          const required = state?.required ?? field.required;
          const value = state?.value ?? '';
          return (
            <FormField
              key={field.key}
              label={field.label || '(sem rótulo)'}
              hint={field.description ?? undefined}
              required={required}
            >
              <PreviewControl
                field={field}
                value={value}
                onChange={(next) => setValue(field.key, next)}
              />
            </FormField>
          );
        })
      )}
      <div className="inline-actions" style={{ justifyContent: 'flex-start' }}>
        <Button variant="ghost" size="small" onClick={() => setValues({})}>
          Limpar valores
        </Button>
      </div>
    </div>
  );
}

function PreviewControl({
  field,
  value,
  onChange,
}: {
  field: PreviewField;
  value: string;
  onChange: (value: string) => void;
}) {
  const disabled = !field.editable;
  switch (field.type) {
    case 'TEXTAREA':
      return (
        <TextArea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder ?? undefined}
          rows={3}
          disabled={disabled}
        />
      );
    case 'SELECT':
      return (
        <Select
          options={field.options.map((option) => ({ value: option.value, label: option.label }))}
          placeholder={field.placeholder ?? 'Selecione'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
        />
      );
    case 'MULTISELECT': {
      const selected = value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      return (
        <div className="checkbox-list">
          {field.options.map((option) => (
            <Checkbox
              key={option.value}
              label={option.label}
              checked={selected.includes(option.value)}
              disabled={disabled}
              onChange={(event) => {
                const next = event.target.checked
                  ? [...selected, option.value]
                  : selected.filter((item) => item !== option.value);
                onChange(next.join(','));
              }}
            />
          ))}
        </div>
      );
    }
    case 'CHECKBOX':
      return (
        <Checkbox
          label={field.placeholder || 'Sim'}
          checked={value === 'true'}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked ? 'true' : 'false')}
        />
      );
    case 'FILE':
      return <input className="text-input" type="file" disabled={disabled} />;
    case 'DATE':
    case 'DATETIME':
    case 'NUMBER':
    case 'EMAIL':
    case 'PHONE':
      return (
        <TextInput
          type={
            field.type === 'DATETIME'
              ? 'datetime-local'
              : field.type === 'DATE'
                ? 'date'
                : field.type === 'NUMBER'
                  ? 'number'
                  : field.type === 'EMAIL'
                    ? 'email'
                    : 'tel'
          }
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder ?? undefined}
          disabled={disabled}
        />
      );
    default:
      return (
        <TextInput
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder ?? undefined}
          disabled={disabled}
        />
      );
  }
}

export function FormBuilderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [detail, setDetail] = useState<FormDetail | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [metadata, setMetadata] = useState<MetadataForm | null>(null);
  const [fields, setFields] = useState<EditableField[]>([]);
  const [rules, setRules] = useState<EditableRule[]>([]);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false);
  const [isCreatingDraft, setIsCreatingDraft] = useState(false);
  const [previewVersion, setPreviewVersion] = useState<FormVersionView | null>(null);
  const [previewLoadingId, setPreviewLoadingId] = useState<string | null>(null);

  useDocumentTitle(detail ? `Formulário · ${detail.definition.name}` : 'Construtor de formulário');

  const applyDetail = useCallback((data: FormDetail) => {
    setDetail(data);
    setMetadata({
      name: data.definition.name,
      code: data.definition.code,
      description: data.definition.description ?? '',
    });
    setFields(toEditableFields(data.version));
    setRules(toEditableRules(data.version));
    setPreviewVersion(null);
  }, []);

  const load = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setLoadError(null);
    try {
      applyDetail(await formService.get(id));
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, [id, applyDetail]);

  useEffect(() => {
    void load();
  }, [load]);

  const previewFields = useMemo(() => toPreviewFields(fields), [fields]);
  const previewRules = useMemo(() => toPreviewRules(rules), [rules]);

  if (!id) {
    return null;
  }

  if (isLoading && detail === null) {
    return (
      <div className="page">
        <PageHeader eyebrow="Formulário" title="Construtor de formulário" description="Carregando..." />
        <Card>
          <LoadingState message="Carregando formulário..." />
        </Card>
      </div>
    );
  }

  if (loadError || !detail || !metadata) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Formulário"
          title="Construtor de formulário"
          description="Não foi possível carregar a definição."
          actions={
            <LinkButton to="/formularios" variant="secondary">
              Voltar
            </LinkButton>
          }
        />
        <ErrorAlert
          title="Falha ao carregar o formulário"
          error={loadError}
          onRetry={() => void load()}
        />
      </div>
    );
  }

  const draftEditable = previewVersion === null && detail.version.editable;
  const displayedVersion = previewVersion ?? detail.version;
  const canAddRule = fields.length >= 2;

  function addField() {
    setFields((current) => [
      ...current,
      {
        key: localKey('fld'),
        fieldKey: '',
        label: '',
        description: '',
        type: 'TEXT',
        required: false,
        defaultValue: '',
        placeholder: '',
        optionsText: '',
        validation: '',
        mask: '',
        visible: true,
        editable: true,
        listVisible: false,
        filterable: false,
      },
    ]);
  }

  function updateField(key: string, patch: Partial<EditableField>) {
    setFields((current) =>
      current.map((field) => (field.key === key ? { ...field, ...patch } : field)),
    );
  }

  function removeField(key: string) {
    const removed = fields.find((field) => field.key === key);
    setFields((current) => current.filter((field) => field.key !== key));
    if (removed) {
      const removedKey = removed.fieldKey.trim().toLowerCase();
      setRules((current) =>
        current.filter(
          (rule) =>
            rule.sourceFieldKey !== removedKey && rule.targetFieldKey !== removedKey,
        ),
      );
    }
  }

  function moveField(index: number, direction: -1 | 1) {
    setFields((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function addRule() {
    if (!canAddRule) return;
    setRules((current) => [
      ...current,
      {
        key: localKey('rul'),
        sourceFieldKey: fields[0].fieldKey.trim().toLowerCase(),
        operator: 'EQUALS',
        value: '',
        action: 'SHOW',
        targetFieldKey: fields[1].fieldKey.trim().toLowerCase(),
      },
    ]);
  }

  function updateRule(key: string, patch: Partial<EditableRule>) {
    setRules((current) =>
      current.map((rule) => (rule.key === key ? { ...rule, ...patch } : rule)),
    );
  }

  function removeRule(key: string) {
    setRules((current) => current.filter((rule) => rule.key !== key));
  }

  function buildFieldRequests(): FormFieldRequest[] {
    return fields.map((field) => ({
      id: field.id,
      key: field.fieldKey.trim().toLowerCase(),
      label: field.label.trim(),
      description: field.description.trim(),
      type: field.type,
      required: field.required,
      defaultValue: field.defaultValue.trim(),
      placeholder: field.placeholder.trim(),
      options: isOptionField(field.type) ? parseOptions(field.optionsText) : [],
      validation: field.validation.trim(),
      mask: field.mask.trim(),
      visible: field.visible,
      editable: field.editable,
      listVisible: field.listVisible,
      filterable: field.filterable,
    }));
  }

  function buildRuleRequests(): FormRuleRequest[] {
    return rules.map((rule) => ({
      id: rule.id,
      sourceFieldKey: rule.sourceFieldKey.trim().toLowerCase(),
      operator: rule.operator,
      value: rule.value.trim(),
      action: rule.action,
      targetFieldKey: rule.targetFieldKey.trim().toLowerCase(),
    }));
  }

  function validateLocally(): string | null {
    if (metadata === null) return 'Metadados ausentes.';
    if (metadata.name.trim() === '') return 'Informe o nome do formulário.';
    if (!/^[a-z0-9][a-z0-9-]*$/.test(metadata.code.trim())) {
      return 'O código deve usar letras minúsculas, números e hífen.';
    }
    if (fields.length === 0) return 'O formulário precisa de ao menos um campo.';
    const seen = new Set<string>();
    for (const [index, field] of fields.entries()) {
      const key = field.fieldKey.trim().toLowerCase();
      if (!/^[a-z][a-z0-9_]*$/.test(key)) {
        return `A chave interna do campo ${index + 1} deve usar letras minúsculas, números e sublinhado.`;
      }
      if (seen.has(key)) return `Há campos com a chave "${key}".`;
      seen.add(key);
      if (field.label.trim() === '') return `Informe o rótulo do campo ${index + 1}.`;
      if (isOptionField(field.type) && parseOptions(field.optionsText).length === 0) {
        return `O campo "${field.label.trim()}" precisa de ao menos uma opção.`;
      }
    }
    for (const [index, rule] of rules.entries()) {
      if (!seen.has(rule.sourceFieldKey.trim().toLowerCase())) {
        return `A regra ${index + 1} referencia um campo de origem inexistente.`;
      }
      if (!seen.has(rule.targetFieldKey.trim().toLowerCase())) {
        return `A regra ${index + 1} referencia um campo de destino inexistente.`;
      }
      if (rule.sourceFieldKey.trim().toLowerCase() === rule.targetFieldKey.trim().toLowerCase()) {
        return `A regra ${index + 1} não pode ter origem e destino iguais.`;
      }
    }
    return null;
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detail || !metadata) return;
    const validation = validateLocally();
    if (validation) {
      setSaveError(new Error(validation));
      return;
    }
    setSaveError(null);
    setIsSaving(true);
    try {
      const request: SaveFormDraftRequest = {
        name: metadata.name.trim(),
        code: metadata.code.trim(),
        description: metadata.description.trim(),
        fields: buildFieldRequests(),
        rules: buildRuleRequests(),
      };
      const saved = await formService.saveDraft(detail.definition.id, request);
      applyDetail(saved);
      showToast({ title: 'Rascunho salvo', variant: 'success' });
      navigate(`/formularios/${detail.definition.id}`, { replace: true });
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
      await formService.publish(detail.definition.id);
      setPublishConfirmOpen(false);
      showToast({
        title: 'Formulário publicado',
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
      const created = await formService.createDraft(detail.definition.id);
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
      setPreviewVersion(null);
      return;
    }
    setPreviewLoadingId(versionId);
    try {
      setPreviewVersion(await formService.getVersion(detail.definition.id, versionId));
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
        eyebrow="Formulário"
        title={detail.definition.name}
        description="Construa campos e regras condicionais. O rascunho é editável; a versão publicada é imutável."
        actions={
          <div className="inline-actions">
            <LinkButton to="/formularios" variant="secondary">
              Voltar
            </LinkButton>
            {draftEditable ? (
              <>
                <Button
                  variant="secondary"
                  type="submit"
                  form="form-builder-form"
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
        {previewVersion ? (
          <StatusBadge variant="warning">
            Visualizando versão v{displayedVersion.versionNumber}
          </StatusBadge>
        ) : null}
      </div>

      {!draftEditable && !previewVersion ? (
        <div className="alert alert--success" role="status">
          <div className="alert__content">
            <strong>Esta definição não possui rascunho editável</strong>
            <p>
              A versão publicada é imutável. Crie um novo rascunho a partir dela para evoluir o
              formulário sem alterar o histórico.
            </p>
          </div>
          <Button onClick={() => void handleCreateDraft()} isLoading={isCreatingDraft}>
            Criar novo rascunho
          </Button>
        </div>
      ) : null}

      {previewVersion ? (
        <div className="alert alert--success" role="status">
          <div className="alert__content">
            <strong>Visualizando a versão v{previewVersion.versionNumber}</strong>
            <p>Versões publicadas são somente leitura.</p>
          </div>
          <Button variant="secondary" onClick={() => setPreviewVersion(null)}>
            Voltar ao rascunho
          </Button>
        </div>
      ) : null}

      {previewVersion ? (
        <Card
          title={`Versão v${previewVersion.versionNumber}`}
          description="Conteúdo congelado. A pré-visualização aplica as regras condicionais sobre os valores informados."
        >
          <FormPreview
            key={previewVersion.id}
            fields={versionPreviewFields(previewVersion.fields)}
            rules={versionPreviewRules(previewVersion.rules)}
            emptyMessage="Esta versão não possui campos."
          />
        </Card>
      ) : draftEditable ? (
        <form id="form-builder-form" onSubmit={handleSave}>
          <div className="stack">
            {saveError ? (
              <ErrorAlert title="Não foi possível salvar o rascunho" error={saveError} />
            ) : null}

            <div className="form-builder-layout">
              <div className="stack">
                <Card
                  title="Metadados"
                  description="Nome, código e descrição são estáveis entre versões."
                >
                  <div className="form-grid">
                    <FormField label="Nome" required className="span-2">
                      <TextInput
                        value={metadata.name}
                        onChange={(event) =>
                          setMetadata((current) =>
                            current ? { ...current, name: event.target.value } : current,
                          )
                        }
                        maxLength={160}
                        required
                      />
                    </FormField>
                    <FormField
                      label="Código"
                      hint="Letras minúsculas, números e hífen."
                      required
                    >
                      <TextInput
                        value={metadata.code}
                        onChange={(event) =>
                          setMetadata((current) =>
                            current ? { ...current, code: event.target.value } : current,
                          )
                        }
                        maxLength={64}
                        pattern="[a-z0-9][a-z0-9-]*"
                        required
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
                        maxLength={1000}
                      />
                    </FormField>
                  </div>
                </Card>

                <Card
                  title="Campos do formulário"
                  description="A ordem define a exibição. A chave interna é usada nas regras e nas integrações."
                  actions={
                    <Button variant="secondary" size="small" onClick={addField}>
                      Adicionar campo
                    </Button>
                  }
                >
                  {fields.length === 0 ? (
                    <p className="muted-text">
                      O formulário precisa de ao menos um campo para ser salvo ou publicado.
                    </p>
                  ) : (
                    <div className="stack">
                      {fields.map((field, index) => (
                        <div key={field.key} className="item-card">
                          <div className="item-card__header">
                            <h3 className="item-card__title">
                              Campo {index + 1}
                              <span className="muted-text text-mono"> · {field.fieldKey || 'sem chave'}</span>
                            </h3>
                            <div className="inline-actions">
                              <Button
                                variant="ghost"
                                size="small"
                                onClick={() => moveField(index, -1)}
                                disabled={index === 0}
                              >
                                ↑
                              </Button>
                              <Button
                                variant="ghost"
                                size="small"
                                onClick={() => moveField(index, 1)}
                                disabled={index === fields.length - 1}
                              >
                                ↓
                              </Button>
                              <Button
                                variant="ghost"
                                size="small"
                                onClick={() => removeField(field.key)}
                              >
                                Remover
                              </Button>
                            </div>
                          </div>
                          <div className="form-grid">
                            <FormField label="Rótulo" required>
                              <TextInput
                                value={field.label}
                                onChange={(event) =>
                                  updateField(field.key, { label: event.target.value })
                                }
                                maxLength={160}
                                required
                              />
                            </FormField>
                            <FormField
                              label="Chave interna"
                              hint="Minúsculas, números e sublinhado."
                              required
                            >
                              <TextInput
                                value={field.fieldKey}
                                onChange={(event) =>
                                  updateField(field.key, {
                                    fieldKey: event.target.value
                                      .toLowerCase()
                                      .replace(/[^a-z0-9_]/g, '_'),
                                  })
                                }
                                maxLength={64}
                                pattern="[a-z][a-z0-9_]*"
                                required
                              />
                            </FormField>
                            <FormField label="Tipo" required>
                              <Select
                                options={fieldTypes}
                                value={field.type}
                                onChange={(event) =>
                                  updateField(field.key, { type: event.target.value })
                                }
                                required
                              />
                            </FormField>
                            <FormField label="Placeholder">
                              <TextInput
                                value={field.placeholder}
                                onChange={(event) =>
                                  updateField(field.key, { placeholder: event.target.value })
                                }
                                maxLength={160}
                              />
                            </FormField>
                            <FormField label="Valor padrão">
                              <TextInput
                                value={field.defaultValue}
                                onChange={(event) =>
                                  updateField(field.key, { defaultValue: event.target.value })
                                }
                                maxLength={500}
                              />
                            </FormField>
                            <FormField label="Máscara" hint="Ex.: 000.000.000-00">
                              <TextInput
                                value={field.mask}
                                onChange={(event) =>
                                  updateField(field.key, { mask: event.target.value })
                                }
                                maxLength={64}
                              />
                            </FormField>
                            <FormField label="Ajuda" className="span-2">
                              <TextInput
                                value={field.description}
                                onChange={(event) =>
                                  updateField(field.key, { description: event.target.value })
                                }
                                maxLength={500}
                              />
                            </FormField>
                            <FormField
                              label="Validação"
                              hint="Expressão ou rótulo de validação interpretado pela aplicação."
                              className="span-2"
                            >
                              <TextInput
                                value={field.validation}
                                onChange={(event) =>
                                  updateField(field.key, { validation: event.target.value })
                                }
                                maxLength={1000}
                              />
                            </FormField>
                            {isOptionField(field.type) ? (
                              <FormField
                                label="Opções"
                                hint="Uma por linha, no formato valor|Rótulo."
                                className="span-2"
                                required
                              >
                                <TextArea
                                  value={field.optionsText}
                                  onChange={(event) =>
                                    updateField(field.key, { optionsText: event.target.value })
                                  }
                                  rows={3}
                                  placeholder={'acesso|Acesso\ndocumento|Documento'}
                                />
                              </FormField>
                            ) : null}
                            <div className="span-2">
                              <div className="checkbox-list">
                                <Checkbox
                                  label="Obrigatório"
                                  checked={field.required}
                                  onChange={(event) =>
                                    updateField(field.key, { required: event.target.checked })
                                  }
                                />
                                <Checkbox
                                  label="Visível"
                                  checked={field.visible}
                                  onChange={(event) =>
                                    updateField(field.key, { visible: event.target.checked })
                                  }
                                />
                                <Checkbox
                                  label="Editável"
                                  checked={field.editable}
                                  onChange={(event) =>
                                    updateField(field.key, { editable: event.target.checked })
                                  }
                                />
                                <Checkbox
                                  label="Exibir na listagem"
                                  checked={field.listVisible}
                                  onChange={(event) =>
                                    updateField(field.key, { listVisible: event.target.checked })
                                  }
                                />
                                <Checkbox
                                  label="Filtrável"
                                  checked={field.filterable}
                                  onChange={(event) =>
                                    updateField(field.key, { filterable: event.target.checked })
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
                  title="Regras condicionais"
                  description="Quando a condição for verdadeira, a ação é aplicada ao campo de destino."
                  actions={
                    <Button
                      variant="secondary"
                      size="small"
                      onClick={addRule}
                      disabled={!canAddRule}
                    >
                      Adicionar regra
                    </Button>
                  }
                >
                  {!canAddRule ? (
                    <p className="muted-text">
                      Adicione ao menos dois campos para criar regras condicionais.
                    </p>
                  ) : rules.length === 0 ? (
                    <p className="muted-text">
                      Nenhuma regra definida. Os campos permanecem com as propriedades configuradas.
                    </p>
                  ) : (
                    <div className="stack">
                      {rules.map((rule, index) => {
                        const valueDisabled =
                          rule.operator === 'FILLED' || rule.operator === 'EMPTY';
                        return (
                          <div key={rule.key} className="item-card">
                            <div className="item-card__header">
                              <h3 className="item-card__title">Regra {index + 1}</h3>
                              <Button
                                variant="ghost"
                                size="small"
                                onClick={() => removeRule(rule.key)}
                              >
                                Remover
                              </Button>
                            </div>
                            <div className="form-grid">
                              <FormField label="Quando o campo" required>
                                <Select
                                  options={fields.map((field) => ({
                                    value: field.fieldKey.trim().toLowerCase(),
                                    label: field.label || field.fieldKey || '(sem nome)',
                                  }))}
                                  value={rule.sourceFieldKey}
                                  onChange={(event) =>
                                    updateRule(rule.key, { sourceFieldKey: event.target.value })
                                  }
                                  required
                                />
                              </FormField>
                              <FormField label="Operador" required>
                                <Select
                                  options={operators}
                                  value={rule.operator}
                                  onChange={(event) =>
                                    updateRule(rule.key, {
                                      operator: event.target.value,
                                      value:
                                        event.target.value === 'FILLED' ||
                                        event.target.value === 'EMPTY'
                                          ? ''
                                          : rule.value,
                                    })
                                  }
                                  required
                                />
                              </FormField>
                              <FormField
                                label="Valor"
                                hint={valueDisabled ? 'Não se aplica a este operador.' : undefined}
                              >
                                <TextInput
                                  value={rule.value}
                                  onChange={(event) =>
                                    updateRule(rule.key, { value: event.target.value })
                                  }
                                  maxLength={255}
                                  disabled={valueDisabled}
                                />
                              </FormField>
                              <FormField label="Então" required>
                                <Select
                                  options={actions}
                                  value={rule.action}
                                  onChange={(event) =>
                                    updateRule(rule.key, { action: event.target.value })
                                  }
                                  required
                                />
                              </FormField>
                              <FormField label="Campo de destino" required className="span-2">
                                <Select
                                  options={fields.map((field) => ({
                                    value: field.fieldKey.trim().toLowerCase(),
                                    label: field.label || field.fieldKey || '(sem nome)',
                                  }))}
                                  value={rule.targetFieldKey}
                                  onChange={(event) =>
                                    updateRule(rule.key, { targetFieldKey: event.target.value })
                                  }
                                  required
                                />
                              </FormField>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </div>

              <Card
                title="Pré-visualização"
                description="Reflete o rascunho atual e aplica as regras sobre os valores informados."
                className="form-builder-preview"
              >
                <FormPreview
                  fields={previewFields}
                  rules={previewRules}
                  emptyMessage="Adicione campos para visualizar o formulário."
                />
              </Card>
            </div>
          </div>
        </form>
      ) : (
        <Card
          title={`Versão v${displayedVersion.versionNumber}`}
          description="Conteúdo congelado. A pré-visualização aplica as regras condicionais sobre os valores informados."
        >
          <FormPreview
            key={displayedVersion.id}
            fields={versionPreviewFields(displayedVersion.fields)}
            rules={versionPreviewRules(displayedVersion.rules)}
            emptyMessage="Esta versão não possui campos."
          />
        </Card>
      )}

      <Card
        title="Versões"
        description="Clique em uma versão para visualizá-la. Apenas rascunhos podem ser editados."
      >
        <div className="version-list">
          {detail.versions.map((version: FormVersionSummary) => {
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
        title="Publicar formulário"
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
