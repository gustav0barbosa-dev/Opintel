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
  TextInput,
  useToast,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { roleService, userService } from '@/shared/services/accessService';
import type { RoleView, UserView } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

interface UserFormState {
  id?: string;
  name: string;
  email: string;
  status: string;
  password: string;
  roleIds: string[];
}

const emptyForm: UserFormState = {
  name: '',
  email: '',
  status: 'Ativo',
  password: '',
  roleIds: [],
};

function statusVariant(status: string) {
  if (status === 'Ativo') return 'success' as const;
  if (status === 'Inativo') return 'neutral' as const;
  return 'warning' as const;
}

export function UsersPage() {
  useDocumentTitle('Usuários da organização');
  const { showToast } = useToast();

  const [users, setUsers] = useState<UserView[] | null>(null);
  const [roles, setRoles] = useState<RoleView[]>([]);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [form, setForm] = useState<UserFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserView | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [userList, roleList] = await Promise.all([
        userService.list(),
        roleService.list(),
      ]);
      setUsers(userList);
      setRoles(roleList);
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
    const list = users ?? [];
    return {
      total: list.length,
      active: list.filter((user) => user.status === 'Ativo').length,
      inactive: list.filter((user) => user.status !== 'Ativo').length,
    };
  }, [users]);

  const columns = useMemo<DataTableColumn<UserView>[]>(
    () => [
      {
        key: 'name',
        header: 'Usuário',
        render: (row) => (
          <div>
            <strong>{row.name}</strong>
            <div className="muted-text">{row.email}</div>
          </div>
        ),
      },
      {
        key: 'roles',
        header: 'Papéis',
        render: (row) =>
          row.roles.length === 0 ? (
            <span className="muted-text">Sem papel</span>
          ) : (
            <span>{row.roles.map((role) => role.name).join(', ')}</span>
          ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => <StatusBadge variant={statusVariant(row.status)}>{row.status}</StatusBadge>,
      },
      {
        key: 'lastLoginAt',
        header: 'Último acesso',
        render: (row) =>
          row.lastLoginAt ? formatDateTime(row.lastLoginAt) : <span className="muted-text">Nunca</span>,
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
                  email: row.email,
                  status: row.status,
                  password: '',
                  roleIds: row.roles.map((role) => role.id),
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
    [],
  );

  function toggleRole(roleId: string) {
    setForm((current) => {
      if (!current) return current;
      const hasRole = current.roleIds.includes(roleId);
      return {
        ...current,
        roleIds: hasRole
          ? current.roleIds.filter((id) => id !== roleId)
          : [...current.roleIds, roleId],
      };
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    setFormError(null);
    setIsSaving(true);
    try {
      if (form.id) {
        await userService.update(form.id, {
          name: form.name.trim(),
          email: form.email.trim(),
          status: form.status,
          roleIds: form.roleIds,
          password: form.password.trim() ? form.password : undefined,
        });
        showToast({ title: 'Usuário atualizado', variant: 'success' });
      } else {
        await userService.create({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          roleIds: form.roleIds,
        });
        showToast({ title: 'Usuário criado', variant: 'success' });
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
      await userService.remove(deleteTarget.id);
      showToast({ title: 'Usuário excluído', variant: 'success' });
      setDeleteTarget(null);
      await load();
    } catch (cause) {
      showToast({
        title: 'Não foi possível excluir o usuário',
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
        title="Usuários da organização"
        description="Cadastro de usuários e vínculo com papéis da organização ativa. O backend continua sendo a autoridade de autorização."
        actions={
          <Button
            onClick={() => {
              setFormError(null);
              setForm({ ...emptyForm, roleIds: [] });
            }}
          >
            Novo usuário
          </Button>
        }
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar os usuários"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      <div className="kpi-grid">
        <div className="kpi">
          <span className="kpi__label">Usuários</span>
          <strong className="kpi__value">{counts.total}</strong>
          <span className="kpi__foot">Total na organização</span>
        </div>
        <div className="kpi">
          <span className="kpi__label">Ativos</span>
          <strong className="kpi__value">{counts.active}</strong>
          <span className="kpi__foot">Podem autenticar</span>
        </div>
        <div className="kpi">
          <span className="kpi__label">Inativos</span>
          <strong className="kpi__value">{counts.inactive}</strong>
          <span className="kpi__foot">Acesso suspenso</span>
        </div>
        <div className="kpi">
          <span className="kpi__label">Papéis</span>
          <strong className="kpi__value">{roles.length}</strong>
          <span className="kpi__foot">Disponíveis para vínculo</span>
        </div>
      </div>

      <Card>
        {users === null ? (
          <LoadingState message="Carregando usuários..." />
        ) : users.length === 0 ? (
          <EmptyState
            title="Nenhum usuário cadastrado"
            description="Cadastre o primeiro usuário da organização e atribua ao menos um papel."
            action={
              <Button
                onClick={() => {
                  setFormError(null);
                  setForm({ ...emptyForm, roleIds: [] });
                }}
              >
                Criar usuário
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={users}
            getRowId={(row) => row.id}
            caption="Usuários da organização"
            isLoading={isLoading}
          />
        )}
      </Card>

      <Modal
        open={form !== null}
        title={form?.id ? 'Editar usuário' : 'Novo usuário'}
        description={
          form?.id
            ? 'Altere os dados, o status ou os papéis. A senha só é trocada quando preenchida.'
            : 'O usuário é criado como Ativo. Todos os campos marcados são obrigatórios pelo contrato.'
        }
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" form="user-form" isLoading={isSaving}>
              Salvar
            </Button>
          </>
        }
      >
        {formError ? <ErrorAlert title="Não foi possível salvar o usuário" error={formError} /> : null}
        {form ? (
          <form id="user-form" className="form-grid" onSubmit={handleSubmit}>
            <FormField label="Nome" required className="span-2">
              <TextInput
                value={form.name}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, name: event.target.value } : current,
                  )
                }
                maxLength={255}
                required
              />
            </FormField>
            <FormField label="E-mail" required className="span-2">
              <TextInput
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, email: event.target.value } : current,
                  )
                }
                maxLength={255}
                required
              />
            </FormField>
            {form.id ? (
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
            ) : null}
            <FormField
              label={form.id ? 'Nova senha' : 'Senha'}
              hint={form.id ? 'Opcional. Entre 8 e 72 caracteres.' : 'Entre 8 e 72 caracteres.'}
              required={!form.id}
            >
              <TextInput
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, password: event.target.value } : current,
                  )
                }
                minLength={form.id ? undefined : 8}
                maxLength={72}
                required={!form.id}
                autoComplete="new-password"
              />
            </FormField>

            <fieldset className="fieldset">
              <legend>Papéis</legend>
              <p className="fieldset__hint">Selecione ao menos um papel retornado pela API.</p>
              {roles.length === 0 ? (
                <p className="muted-text">Nenhum papel disponível nesta organização.</p>
              ) : (
                <div className="checkbox-grid">
                  {roles.map((role) => (
                    <Checkbox
                      key={role.id}
                      label={role.name}
                      description={`${role.code}${role.systemRole ? ' · papel de sistema' : ''}`}
                      checked={form.roleIds.includes(role.id)}
                      onChange={() => toggleRole(role.id)}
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
        title="Excluir usuário"
        description={
          deleteTarget
            ? `Confirma a exclusão de "${deleteTarget.name}" (${deleteTarget.email})? O acesso será removido conforme as regras do backend.`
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
