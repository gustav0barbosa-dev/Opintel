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
  StatusBadge,
  TextArea,
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { roleService } from '@/shared/services/accessService';
import type { PermissionView, RoleView } from '@/shared/types';

interface RoleFormState {
  id?: string;
  code: string;
  name: string;
  description: string;
  permissions: string[];
  systemRole: boolean;
}

const emptyForm: RoleFormState = {
  code: '',
  name: '',
  description: '',
  permissions: [],
  systemRole: false,
};

function groupPermissions(permissions: PermissionView[]) {
  const groups = new Map<string, PermissionView[]>();
  for (const permission of permissions) {
    const key = permission.group || 'Geral';
    const list = groups.get(key) ?? [];
    list.push(permission);
    groups.set(key, list);
  }
  return [...groups.entries()].sort(([left], [right]) => left.localeCompare(right));
}

export function RolesPage() {
  useDocumentTitle('Papéis e permissões');
  const { showToast } = useToast();

  const [roles, setRoles] = useState<RoleView[] | null>(null);
  const [permissions, setPermissions] = useState<PermissionView[]>([]);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [form, setForm] = useState<RoleFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RoleView | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [roleList, permissionList] = await Promise.all([
        roleService.list(),
        roleService.listPermissions(),
      ]);
      setRoles(roleList);
      setPermissions(permissionList);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const permissionGroups = useMemo(() => groupPermissions(permissions), [permissions]);

  const columns = useMemo<DataTableColumn<RoleView>[]>(
    () => [
      { key: 'code', header: 'Código', render: (row) => <code>{row.code}</code> },
      {
        key: 'name',
        header: 'Papel',
        render: (row) => (
          <div>
            <strong>{row.name}</strong>
            <div className="muted-text">{row.description ?? 'Sem descrição'}</div>
          </div>
        ),
      },
      {
        key: 'systemRole',
        header: 'Origem',
        render: (row) =>
          row.systemRole ? (
            <StatusBadge variant="info">Sistema</StatusBadge>
          ) : (
            <StatusBadge variant="neutral">Personalizado</StatusBadge>
          ),
      },
      {
        key: 'permissions',
        header: 'Permissões',
        align: 'center',
        render: (row) => row.permissions.length,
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
                  code: row.code,
                  name: row.name,
                  description: row.description ?? '',
                  permissions: row.permissions.map((permission) => permission.code),
                  systemRole: row.systemRole,
                });
              }}
            >
              {row.systemRole ? 'Visualizar' : 'Editar'}
            </Button>
            {!row.systemRole ? (
              <Button variant="ghost" size="small" onClick={() => setDeleteTarget(row)}>
                Excluir
              </Button>
            ) : null}
          </div>
        ),
      },
    ],
    [],
  );

  function togglePermission(code: string) {
    setForm((current) => {
      if (!current) return current;
      const hasPermission = current.permissions.includes(code);
      return {
        ...current,
        permissions: hasPermission
          ? current.permissions.filter((item) => item !== code)
          : [...current.permissions, code],
      };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    if (form.systemRole) {
      setForm(null);
      return;
    }
    setFormError(null);
    setIsSaving(true);
    try {
      const request = {
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        description: form.description.trim(),
        permissions: form.permissions,
      };
      if (form.id) {
        await roleService.update(form.id, request);
        showToast({ title: 'Papel atualizado', variant: 'success' });
      } else {
        await roleService.create(request);
        showToast({ title: 'Papel criado', variant: 'success' });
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
      await roleService.remove(deleteTarget.id);
      showToast({ title: 'Papel excluído', variant: 'success' });
      setDeleteTarget(null);
      await load();
    } catch (cause) {
      showToast({
        title: 'Não foi possível excluir o papel',
        description: cause instanceof Error ? cause.message : undefined,
        variant: 'error',
      });
    } finally {
      setIsDeleting(false);
    }
  }

  const readOnly = form?.systemRole ?? false;

  return (
    <div className="page">
      <PageHeader
        eyebrow="Administração"
        title="Papéis e permissões"
        description="Perfis de acesso e permissões retornadas pela API. Papéis de sistema são somente leitura."
        actions={
          <Button
            onClick={() => {
              setFormError(null);
              setForm({ ...emptyForm, permissions: [] });
            }}
          >
            Novo papel
          </Button>
        }
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar papéis e permissões"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      <Card
        title="Papéis da organização"
        description="Papéis de sistema não podem ser editados nem excluídos; papéis em uso também não podem ser excluídos."
      >
        {roles === null ? (
          <LoadingState message="Carregando papéis..." />
        ) : roles.length === 0 ? (
          <EmptyState
            title="Nenhum papel cadastrado"
            description="Crie um papel personalizado e selecione as permissões retornadas pela API."
            action={
              <Button
                onClick={() => {
                  setFormError(null);
                  setForm({ ...emptyForm, permissions: [] });
                }}
              >
                Criar papel
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={roles}
            getRowId={(row) => row.id}
            caption="Papéis e permissões da organização"
            isLoading={isLoading}
          />
        )}
      </Card>

      <Modal
        open={form !== null}
        title={
          form?.systemRole
            ? 'Papel de sistema'
            : form?.id
              ? 'Editar papel'
              : 'Novo papel'
        }
        description={
          readOnly
            ? 'Este papel pertence ao sistema e não pode ser alterado.'
            : 'O código usa letras maiúsculas, números e sublinhado.'
        }
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={isSaving}>
              {readOnly ? 'Fechar' : 'Cancelar'}
            </Button>
            {!readOnly ? (
              <Button type="submit" form="role-form" isLoading={isSaving}>
                Salvar
              </Button>
            ) : null}
          </>
        }
      >
        {formError ? <ErrorAlert title="Não foi possível salvar o papel" error={formError} /> : null}
        {form ? (
          <form id="role-form" className="form-grid" onSubmit={handleSubmit}>
            <FormField label="Código" required>
              <TextInput
                value={form.code}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, code: event.target.value.toUpperCase() } : current,
                  )
                }
                pattern="^[A-Z][A-Z0-9_]*$"
                maxLength={64}
                required
                disabled={readOnly}
              />
            </FormField>
            <FormField label="Nome" required>
              <TextInput
                value={form.name}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, name: event.target.value } : current,
                  )
                }
                maxLength={120}
                required
                disabled={readOnly}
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
                disabled={readOnly}
              />
            </FormField>

            <fieldset className="fieldset">
              <legend>Permissões</legend>
              <p className="fieldset__hint">
                {form.permissions.length} de {permissions.length} permissões selecionadas. A lista vem de
                GET /roles/permissions.
              </p>
              {permissionGroups.length === 0 ? (
                <p className="muted-text">Nenhuma permissão disponível.</p>
              ) : (
                permissionGroups.map(([group, groupPermissionsList]) => (
                  <div key={group} className="permission-group">
                    <h3 className="permission-group__title">{group}</h3>
                    <div className="checkbox-grid">
                      {groupPermissionsList.map((permission) => (
                        <Checkbox
                          key={permission.code}
                          label={permission.description}
                          description={permission.code}
                          checked={form.permissions.includes(permission.code)}
                          onChange={() => togglePermission(permission.code)}
                          disabled={readOnly}
                        />
                      ))}
                    </div>
                  </div>
                ))
              )}
            </fieldset>
          </form>
        ) : null}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Excluir papel"
        description={
          deleteTarget
            ? `Confirma a exclusão do papel "${deleteTarget.name}" (${deleteTarget.code})? Papéis em uso pelo backend não podem ser excluídos.`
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
