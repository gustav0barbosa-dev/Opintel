import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  ConfirmDialog,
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
import { catalogService } from '@/shared/services/catalogService';
import type { CategoryRequest, CategoryView, PriorityRequest, PriorityView } from '@/shared/types';

const statusOptions = [
  { value: 'Ativo', label: 'Ativo' },
  { value: 'Inativo', label: 'Inativo' },
];

function statusVariant(status: string) {
  return status === 'Ativo' ? ('success' as const) : ('neutral' as const);
}

interface CategoryFormState extends CategoryRequest {
  id?: string;
}

interface PriorityFormState extends PriorityRequest {
  id?: string;
}

const emptyCategory: CategoryFormState = {
  name: '',
  description: '',
  color: '',
  status: 'Ativo',
  sortOrder: 0,
};

const emptyPriority: PriorityFormState = {
  name: '',
  level: 3,
  color: '',
  status: 'Ativo',
  sortOrder: 0,
};

export function CatalogPage() {
  useDocumentTitle('Catálogo de categorias e prioridades');
  const { showToast } = useToast();

  const [categories, setCategories] = useState<CategoryView[] | null>(null);
  const [priorities, setPriorities] = useState<PriorityView[] | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [categoryForm, setCategoryForm] = useState<CategoryFormState | null>(null);
  const [priorityForm, setPriorityForm] = useState<PriorityFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'category'; item: CategoryView }
    | { kind: 'priority'; item: PriorityView }
    | null
  >(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [categoryList, priorityList] = await Promise.all([
        catalogService.listCategories(),
        catalogService.listPriorities(),
      ]);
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

  const categoryColumns = useMemo<DataTableColumn<CategoryView>[]>(
    () => [
      {
        key: 'name',
        header: 'Nome',
        render: (row) => (
          <span className="inline-actions" style={{ justifyContent: 'flex-start' }}>
            {row.color ? (
              <span
                aria-hidden="true"
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: row.color,
                  display: 'inline-block',
                }}
              />
            ) : null}
            <strong>{row.name}</strong>
          </span>
        ),
      },
      { key: 'description', header: 'Descrição', render: (row) => row.description ?? '—' },
      { key: 'sortOrder', header: 'Ordem', align: 'center', render: (row) => row.sortOrder },
      {
        key: 'status',
        header: 'Status',
        render: (row) => <StatusBadge variant={statusVariant(row.status)}>{row.status}</StatusBadge>,
      },
      {
        key: 'actions',
        header: 'Ações',
        align: 'right',
        render: (row) => (
          <div className="inline-actions">
            <Button
              variant="secondary"
              size="small"
              onClick={() => {
                setFormError(null);
                setCategoryForm({
                  id: row.id,
                  name: row.name,
                  description: row.description ?? '',
                  color: row.color ?? '',
                  status: row.status,
                  sortOrder: row.sortOrder,
                });
              }}
            >
              Editar
            </Button>
            <Button
              variant="ghost"
              size="small"
              onClick={() => setDeleteTarget({ kind: 'category', item: row })}
            >
              Excluir
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  const priorityColumns = useMemo<DataTableColumn<PriorityView>[]>(
    () => [
      { key: 'name', header: 'Nome', render: (row) => <strong>{row.name}</strong> },
      { key: 'level', header: 'Nível', align: 'center', render: (row) => `N${row.level}` },
      { key: 'sortOrder', header: 'Ordem', align: 'center', render: (row) => row.sortOrder },
      {
        key: 'status',
        header: 'Status',
        render: (row) => <StatusBadge variant={statusVariant(row.status)}>{row.status}</StatusBadge>,
      },
      {
        key: 'actions',
        header: 'Ações',
        align: 'right',
        render: (row) => (
          <div className="inline-actions">
            <Button
              variant="secondary"
              size="small"
              onClick={() => {
                setFormError(null);
                setPriorityForm({
                  id: row.id,
                  name: row.name,
                  level: row.level,
                  color: row.color ?? '',
                  status: row.status,
                  sortOrder: row.sortOrder,
                });
              }}
            >
              Editar
            </Button>
            <Button
              variant="ghost"
              size="small"
              onClick={() => setDeleteTarget({ kind: 'priority', item: row })}
            >
              Excluir
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  async function handleCategorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryForm) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const request: CategoryRequest = {
        name: categoryForm.name.trim(),
        description: categoryForm.description.trim(),
        color: categoryForm.color.trim(),
        status: categoryForm.status,
        sortOrder: Number(categoryForm.sortOrder),
      };
      if (categoryForm.id) {
        await catalogService.updateCategory(categoryForm.id, request);
        showToast({ title: 'Categoria atualizada', variant: 'success' });
      } else {
        await catalogService.createCategory(request);
        showToast({ title: 'Categoria criada', variant: 'success' });
      }
      setCategoryForm(null);
      await load();
    } catch (cause) {
      setFormError(cause);
    } finally {
      setIsSaving(false);
    }
  }

  async function handlePrioritySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!priorityForm) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const request: PriorityRequest = {
        name: priorityForm.name.trim(),
        level: Number(priorityForm.level),
        color: priorityForm.color.trim(),
        status: priorityForm.status,
        sortOrder: Number(priorityForm.sortOrder),
      };
      if (priorityForm.id) {
        await catalogService.updatePriority(priorityForm.id, request);
        showToast({ title: 'Prioridade atualizada', variant: 'success' });
      } else {
        await catalogService.createPriority(request);
        showToast({ title: 'Prioridade criada', variant: 'success' });
      }
      setPriorityForm(null);
      await load();
    } catch (cause) {
      setFormError(cause);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.kind === 'category') {
        await catalogService.removeCategory(deleteTarget.item.id);
        showToast({ title: 'Categoria excluída', variant: 'success' });
      } else {
        await catalogService.removePriority(deleteTarget.item.id);
        showToast({ title: 'Prioridade excluída', variant: 'success' });
      }
      setDeleteTarget(null);
      await load();
    } catch (cause) {
      showToast({
        title: 'Não foi possível excluir',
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
        title="Catálogo de categorias e prioridades"
        description="Classificações configuráveis por organização, usadas na abertura e no acompanhamento de casos."
        actions={
          <Button variant="secondary" onClick={() => void load()} isLoading={isLoading}>
            Atualizar
          </Button>
        }
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar o catálogo"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      <div className="card-grid">
        <Card
          title="Categorias"
          description="Agrupamento temático dos casos."
          actions={
            <Button
              size="small"
              onClick={() => {
                setFormError(null);
                setCategoryForm({ ...emptyCategory });
              }}
            >
              Nova categoria
            </Button>
          }
        >
          {categories === null ? (
            <LoadingState message="Carregando categorias..." />
          ) : categories.length === 0 ? (
            <EmptyState
              title="Nenhuma categoria cadastrada"
              description="Crie a primeira categoria para classificar os casos da organização."
              action={
                <Button
                  onClick={() => {
                    setFormError(null);
                    setCategoryForm({ ...emptyCategory });
                  }}
                >
                  Criar categoria
                </Button>
              }
            />
          ) : (
            <DataTable
              columns={categoryColumns}
              rows={categories}
              getRowId={(row) => row.id}
              caption="Categorias da organização"
              isLoading={isLoading}
            />
          )}
        </Card>

        <Card
          title="Prioridades"
          description="Níveis de urgência aplicados aos casos."
          actions={
            <Button
              size="small"
              onClick={() => {
                setFormError(null);
                setPriorityForm({ ...emptyPriority });
              }}
            >
              Nova prioridade
            </Button>
          }
        >
          {priorities === null ? (
            <LoadingState message="Carregando prioridades..." />
          ) : priorities.length === 0 ? (
            <EmptyState
              title="Nenhuma prioridade cadastrada"
              description="Crie a primeira prioridade para ordenar a fila de atendimento."
              action={
                <Button
                  onClick={() => {
                    setFormError(null);
                    setPriorityForm({ ...emptyPriority });
                  }}
                >
                  Criar prioridade
                </Button>
              }
            />
          ) : (
            <DataTable
              columns={priorityColumns}
              rows={priorities}
              getRowId={(row) => row.id}
              caption="Prioridades da organização"
              isLoading={isLoading}
            />
          )}
        </Card>
      </div>

      <Modal
        open={categoryForm !== null}
        title={categoryForm?.id ? 'Editar categoria' : 'Nova categoria'}
        description="Campos conforme o contrato CategoryRequest."
        onClose={() => setCategoryForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCategoryForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" form="category-form" isLoading={isSaving}>
              Salvar
            </Button>
          </>
        }
      >
        {formError ? <ErrorAlert title="Não foi possível salvar a categoria" error={formError} /> : null}
        {categoryForm ? (
          <form id="category-form" className="form-grid" onSubmit={handleCategorySubmit}>
            <FormField label="Nome" required className="span-2">
              <TextInput
                value={categoryForm.name}
                onChange={(event) =>
                  setCategoryForm((current) =>
                    current ? { ...current, name: event.target.value } : current,
                  )
                }
                maxLength={120}
                required
              />
            </FormField>
            <FormField label="Descrição" className="span-2">
              <TextArea
                value={categoryForm.description}
                onChange={(event) =>
                  setCategoryForm((current) =>
                    current ? { ...current, description: event.target.value } : current,
                  )
                }
                maxLength={500}
              />
            </FormField>
            <FormField label="Cor" hint="Opcional. Ex.: #1466b8.">
              <TextInput
                value={categoryForm.color}
                onChange={(event) =>
                  setCategoryForm((current) =>
                    current ? { ...current, color: event.target.value } : current,
                  )
                }
                maxLength={24}
                placeholder="#1466b8"
              />
            </FormField>
            <FormField label="Ordem" hint="Valor inteiro a partir de zero." required>
              <TextInput
                type="number"
                min={0}
                value={categoryForm.sortOrder}
                onChange={(event) =>
                  setCategoryForm((current) =>
                    current ? { ...current, sortOrder: Number(event.target.value) } : current,
                  )
                }
                required
              />
            </FormField>
            <FormField label="Status" required>
              <Select
                options={statusOptions}
                value={categoryForm.status}
                onChange={(event) =>
                  setCategoryForm((current) =>
                    current ? { ...current, status: event.target.value } : current,
                  )
                }
                required
              />
            </FormField>
          </form>
        ) : null}
      </Modal>

      <Modal
        open={priorityForm !== null}
        title={priorityForm?.id ? 'Editar prioridade' : 'Nova prioridade'}
        description="Campos conforme o contrato PriorityRequest."
        onClose={() => setPriorityForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setPriorityForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" form="priority-form" isLoading={isSaving}>
              Salvar
            </Button>
          </>
        }
      >
        {formError ? <ErrorAlert title="Não foi possível salvar a prioridade" error={formError} /> : null}
        {priorityForm ? (
          <form id="priority-form" className="form-grid" onSubmit={handlePrioritySubmit}>
            <FormField label="Nome" required className="span-2">
              <TextInput
                value={priorityForm.name}
                onChange={(event) =>
                  setPriorityForm((current) =>
                    current ? { ...current, name: event.target.value } : current,
                  )
                }
                maxLength={60}
                required
              />
            </FormField>
            <FormField label="Nível" hint="De 1 (mais alta) a 9." required>
              <TextInput
                type="number"
                min={1}
                max={9}
                value={priorityForm.level}
                onChange={(event) =>
                  setPriorityForm((current) =>
                    current ? { ...current, level: Number(event.target.value) } : current,
                  )
                }
                required
              />
            </FormField>
            <FormField label="Ordem" hint="Valor inteiro a partir de zero." required>
              <TextInput
                type="number"
                min={0}
                value={priorityForm.sortOrder}
                onChange={(event) =>
                  setPriorityForm((current) =>
                    current ? { ...current, sortOrder: Number(event.target.value) } : current,
                  )
                }
                required
              />
            </FormField>
            <FormField label="Cor" hint="Opcional. Ex.: #b03030.">
              <TextInput
                value={priorityForm.color}
                onChange={(event) =>
                  setPriorityForm((current) =>
                    current ? { ...current, color: event.target.value } : current,
                  )
                }
                maxLength={24}
                placeholder="#b03030"
              />
            </FormField>
            <FormField label="Status" required>
              <Select
                options={statusOptions}
                value={priorityForm.status}
                onChange={(event) =>
                  setPriorityForm((current) =>
                    current ? { ...current, status: event.target.value } : current,
                  )
                }
                required
              />
            </FormField>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title={
          deleteTarget?.kind === 'category' ? 'Excluir categoria' : 'Excluir prioridade'
        }
        description={
          deleteTarget
            ? `Confirma a exclusão de "${deleteTarget.item.name}"? A ação remove o registro da organização ativa.`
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
