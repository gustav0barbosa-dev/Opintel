import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  Checkbox,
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
import { areaService, userService } from '@/shared/services/accessService';
import type { AreaView, UserView } from '@/shared/types';

interface AreaFormState {
  id?: string;
  name: string;
  description: string;
  status: string;
  parentAreaId: string;
  allowChildren: boolean;
  memberIds: string[];
}

const emptyForm: AreaFormState = {
  name: '',
  description: '',
  status: 'Ativo',
  parentAreaId: '',
  allowChildren: false,
  memberIds: [],
};

export function AreasPage() {
  useDocumentTitle('Áreas');
  const { showToast } = useToast();

  const [areas, setAreas] = useState<AreaView[] | null>(null);
  const [users, setUsers] = useState<UserView[]>([]);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [form, setForm] = useState<AreaFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AreaView | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [areaList, userList] = await Promise.all([
        areaService.list(),
        userService.list(),
      ]);
      setAreas(areaList);
      setUsers(userList);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const areaNames = useMemo(() => {
    const map = new Map<string, string>();
    for (const area of areas ?? []) {
      map.set(area.id, area.name);
    }
    return map;
  }, [areas]);

  const parentOptions = useMemo(() => {
    const options = (areas ?? [])
      .filter((area) => area.allowChildren && area.id !== form?.id)
      .map((area) => ({ value: area.id, label: area.name }));
    return [{ value: '', label: 'Sem área pai' }, ...options];
  }, [areas, form?.id]);

  const columns = useMemo<DataTableColumn<AreaView>[]>(
    () => [
      {
        key: 'name',
        header: 'Área',
        render: (row) => (
          <div>
            <strong>{row.name}</strong>
            <div className="muted-text">{row.description ?? 'Sem descrição'}</div>
          </div>
        ),
      },
      {
        key: 'parent',
        header: 'Área pai',
        render: (row) =>
          row.parentAreaId ? (
            areaNames.get(row.parentAreaId) ?? row.parentAreaId
          ) : (
            <span className="muted-text">Raiz</span>
          ),
      },
      {
        key: 'links',
        header: 'Vínculos',
        render: (row) => (
          <div>
            <strong>{row.members.length}</strong> membros
            <div className="muted-text">{row.teamIds.length} equipes</div>
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => (
          <StatusBadge variant={row.status === 'Ativo' ? 'success' : 'neutral'}>
            {row.status}
          </StatusBadge>
        ),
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
                setForm({
                  id: row.id,
                  name: row.name,
                  description: row.description ?? '',
                  status: row.status,
                  parentAreaId: row.parentAreaId ?? '',
                  allowChildren: row.allowChildren,
                  memberIds: row.members.map((member) => member.id),
                });
              }}
            >
              Editar
            </Button>
            <Button variant="ghost" size="small" onClick={() => setDeleteTarget(row)}>
              Excluir
            </Button>
          </div>
        ),
      },
    ],
    [areaNames],
  );

  function toggleMember(userId: string) {
    setForm((current) => {
      if (!current) return current;
      const hasMember = current.memberIds.includes(userId);
      return {
        ...current,
        memberIds: hasMember
          ? current.memberIds.filter((id) => id !== userId)
          : [...current.memberIds, userId],
      };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const request = {
        name: form.name.trim(),
        description: form.description.trim(),
        status: form.status,
        parentAreaId: form.parentAreaId || null,
        allowChildren: form.allowChildren,
        memberIds: form.memberIds,
      };
      if (form.id) {
        await areaService.update(form.id, request);
        showToast({ title: 'Área atualizada', variant: 'success' });
      } else {
        await areaService.create(request);
        showToast({ title: 'Área criada', variant: 'success' });
      }
      setForm(null);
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
      await areaService.remove(deleteTarget.id);
      showToast({ title: 'Área excluída', variant: 'success' });
      setDeleteTarget(null);
      await load();
    } catch (cause) {
      showToast({
        title: 'Não foi possível excluir a área',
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
        eyebrow="Administração"
        title="Áreas"
        description="Departamentos da organização, sua hierarquia, membros e equipes vinculadas."
        actions={
          <Button
            onClick={() => {
              setFormError(null);
              setForm({ ...emptyForm, memberIds: [] });
            }}
          >
            Nova área
          </Button>
        }
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar as áreas"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      <Card>
        {areas === null ? (
          <LoadingState message="Carregando áreas..." />
        ) : areas.length === 0 ? (
          <EmptyState
            title="Nenhuma área cadastrada"
            description="Crie a primeira área para organizar equipes e usuários."
            action={
              <Button
                onClick={() => {
                  setFormError(null);
                  setForm({ ...emptyForm, memberIds: [] });
                }}
              >
                Criar área
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={areas}
            getRowId={(row) => row.id}
            caption="Áreas da organização"
            isLoading={isLoading}
          />
        )}
      </Card>

      <Modal
        open={form !== null}
        title={form?.id ? 'Editar área' : 'Nova área'}
        description="Defina a hierarquia, os membros e se a área aceita sub-áreas."
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" form="area-form" isLoading={isSaving}>
              Salvar
            </Button>
          </>
        }
      >
        {formError ? <ErrorAlert title="Não foi possível salvar a área" error={formError} /> : null}
        {form ? (
          <form id="area-form" className="form-grid" onSubmit={handleSubmit}>
            <FormField label="Nome" required className="span-2">
              <TextInput
                value={form.name}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, name: event.target.value } : current,
                  )
                }
                maxLength={120}
                required
              />
            </FormField>
            <FormField label="Descrição" className="span-2">
              <TextArea
                value={form.description}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, description: event.target.value } : current,
                  )
                }
                maxLength={500}
              />
            </FormField>
            <FormField label="Status" required>
              <Select
                options={[
                  { value: 'Ativo', label: 'Ativo' },
                  { value: 'Inativo', label: 'Inativo' },
                ]}
                value={form.status}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, status: event.target.value } : current,
                  )
                }
                required
              />
            </FormField>
            <FormField
              label="Área pai"
              hint="Somente áreas que permitem sub-áreas aparecem aqui."
            >
              <Select
                options={parentOptions}
                value={form.parentAreaId}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, parentAreaId: event.target.value } : current,
                  )
                }
              />
            </FormField>
            <FormField label="Sub-áreas" className="span-2">
              <Checkbox
                label="Permitir sub-áreas"
                description="Habilita esta área como pai de outras áreas."
                checked={form.allowChildren}
                onChange={() =>
                  setForm((current) =>
                    current ? { ...current, allowChildren: !current.allowChildren } : current,
                  )
                }
              />
            </FormField>

            <fieldset className="fieldset span-2">
              <legend>Membros</legend>
              <p className="fieldset__hint">
                Usuários cadastrados na organização. A lista fica vazia se ainda não houver usuários.
              </p>
              {users.length === 0 ? (
                <p className="muted-text">Nenhum usuário disponível para vincular.</p>
              ) : (
                <div className="checkbox-grid">
                  {users.map((user) => (
                    <Checkbox
                      key={user.id}
                      label={user.name}
                      description={user.email}
                      checked={form.memberIds.includes(user.id)}
                      onChange={() => toggleMember(user.id)}
                    />
                  ))}
                </div>
              )}
            </fieldset>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Excluir área"
        description={
          deleteTarget
            ? `Confirma a exclusão da área "${deleteTarget.name}"? Áreas com sub-áreas ou equipes vinculadas não podem ser excluídas.`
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
