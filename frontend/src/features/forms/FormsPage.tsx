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
  StatusBadge,
  TextArea,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { formService } from '@/shared/services/formService';
import type { FormSummary } from '@/shared/types';

interface FormState {
  id?: string;
  name: string;
  code: string;
  description: string;
}

const emptyForm: FormState = {
  name: '',
  code: '',
  description: '',
};

function versionBadges(form: FormSummary) {
  const badges = [];
  if (form.publishedVersionNumber !== null) {
    badges.push(
      <StatusBadge key="published" variant="success">
        Publicado v{form.publishedVersionNumber}
      </StatusBadge>,
    );
  }
  if (form.hasDraft) {
    badges.push(
      <StatusBadge key="draft" variant="warning">
        Rascunho v{form.draftVersionNumber}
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
  return (
    <div className="inline-actions" style={{ justifyContent: 'flex-start' }}>
      {badges}
    </div>
  );
}

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function FormsPage() {
  useDocumentTitle('Formulários');
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [forms, setForms] = useState<FormSummary[] | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [form, setForm] = useState<FormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FormSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [draftTarget, setDraftTarget] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      setForms(await formService.list());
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
    const list = forms ?? [];
    return {
      total: list.length,
      published: list.filter((item) => item.publishedVersionNumber !== null).length,
      drafts: list.filter((item) => item.hasDraft).length,
      unpublished: list.filter((item) => item.publishedVersionNumber === null).length,
    };
  }, [forms]);

  const columns = useMemo<DataTableColumn<FormSummary>[]>(
    () => [
      {
        key: 'name',
        header: 'Formulário',
        render: (row) => (
          <div>
            <strong>{row.name}</strong>
            <div className="muted-text">
              <span className="text-mono">{row.code}</span> · {row.fieldCount}{' '}
              {row.fieldCount === 1 ? 'campo' : 'campos'}
            </div>
          </div>
        ),
      },
      { key: 'version', header: 'Versões', render: (row) => versionBadges(row) },
      {
        key: 'description',
        header: 'Descrição',
        render: (row) => row.description ?? '—',
      },
      {
        key: 'actions',
        header: 'Ações',
        align: 'right',
        render: (row) => (
          <div className="inline-actions">
            <LinkButton to={`/formularios/${row.id}`} variant="primary" size="small">
              Construtor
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
                  code: row.code,
                  description: row.description ?? '',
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
    [draftTarget],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const request = {
        name: form.name.trim(),
        code: form.code.trim(),
        description: form.description.trim(),
      };
      if (form.id) {
        await formService.update(form.id, request);
        showToast({ title: 'Dados do formulário atualizados', variant: 'success' });
        setForm(null);
        await load();
      } else {
        const created = await formService.create(request);
        showToast({
          title: 'Formulário criado',
          description: 'Um rascunho v1 foi criado. Adicione os campos no construtor.',
          variant: 'success',
        });
        setForm(null);
        navigate(`/formularios/${created.definition.id}`);
      }
    } catch (cause) {
      setFormError(cause);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreateDraft(item: FormSummary) {
    setDraftTarget(item.id);
    try {
      await formService.createDraft(item.id);
      showToast({ title: 'Novo rascunho criado', variant: 'success' });
      navigate(`/formularios/${item.id}`);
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
      await formService.remove(deleteTarget.id);
      showToast({ title: 'Formulário excluído', variant: 'success' });
      setDeleteTarget(null);
      await load();
    } catch (cause) {
      showToast({
        title: 'Não foi possível excluir o formulário',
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
        title="Formulários"
        description="Formulários versionados: rascunho editável e versão publicada imutável. Recurso reutilizável para tipos de ticket e etapas de workflow."
        actions={
          <Button
            onClick={() => {
              setFormError(null);
              setForm(emptyForm);
            }}
          >
            Novo formulário
          </Button>
        }
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar os formulários"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      <div className="kpi-grid">
        <div className="kpi">
          <span className="kpi__label">Formulários</span>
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
          <span className="kpi__foot">Ainda não reutilizáveis</span>
        </div>
      </div>

      <Card>
        {forms === null ? (
          <LoadingState message="Carregando formulários..." />
        ) : forms.length === 0 ? (
          <EmptyState
            title="Você ainda não possui formulários cadastrados"
            description="Crie seu primeiro formulário para definir os campos que serão usados nos tickets e nas etapas dos workflows."
            action={
              <Button
                onClick={() => {
                  setFormError(null);
                  setForm(emptyForm);
                }}
              >
                Criar formulário
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={forms}
            getRowId={(row) => row.id}
            caption="Formulários da organização"
            isLoading={isLoading}
          />
        )}
      </Card>

      <Modal
        open={form !== null}
        title={form?.id ? 'Dados do formulário' : 'Novo formulário'}
        description="Metadados estáveis entre versões. Os campos e regras são editados no construtor."
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" form="form-metadata" isLoading={isSaving}>
              Salvar
            </Button>
          </>
        }
      >
        {formError ? <ErrorAlert title="Não foi possível salvar o formulário" error={formError} /> : null}
        {form ? (
          <form id="form-metadata" className="form-grid" onSubmit={handleSubmit}>
            <FormField label="Nome" required className="span-2">
              <TextInput
                value={form.name}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, name: event.target.value } : current,
                  )
                }
                maxLength={160}
                required
              />
            </FormField>
            <FormField
              label="Código"
              hint="Letras minúsculas, números e hífen. Identifica o formulário nas integrações."
              required
            >
              <div className="input-with-action">
                <TextInput
                  value={form.code}
                  onChange={(event) =>
                    setForm((current) =>
                      current ? { ...current, code: event.target.value } : current,
                    )
                  }
                  maxLength={64}
                  pattern="[a-z0-9][a-z0-9-]*"
                  required
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="small"
                  onClick={() =>
                    setForm((current) =>
                      current
                        ? { ...current, code: slugify(current.name) || current.code }
                        : current,
                    )
                  }
                >
                  Gerar
                </Button>
              </div>
            </FormField>
            <FormField label="Descrição" className="span-2">
              <TextArea
                value={form.description}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, description: event.target.value } : current,
                  )
                }
                maxLength={1000}
              />
            </FormField>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Excluir formulário"
        description={
          deleteTarget
            ? `Confirma a exclusão de "${deleteTarget.name}"? Formulários com versão publicada não podem ser excluídos pelo backend.`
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
