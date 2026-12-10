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
import { areaService, teamService, userService } from '@/shared/services/accessService';
import type { AreaView, TeamView, UserView } from '@/shared/types';

interface TeamFormState {
  id?: string;
  name: string;
  description: string;
  status: string;
  areaId: string;
  memberIds: string[];
}

const emptyForm: TeamFormState = {
  name: '',
  description: '',
  status: 'Ativo',
  areaId: '',
  memberIds: [],
};

export function TeamsPage() {
  useDocumentTitle('Equipes');
  const { showToast } = useToast();

  const [teams, setTeams] = useState<TeamView[] | null>(null);
  const [users, setUsers] = useState<UserView[]>([]);
  const [areas, setAreas] = useState<AreaView[]>([]);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [form, setForm] = useState<TeamFormState | null>(null);
  const [formError, setFormError] = useState<unknown>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TeamView | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [teamList, userList, areaList] = await Promise.all([
        teamService.list(),
        userService.list(),
        areaService.list(),
      ]);
      setTeams(teamList);
      setUsers(userList);
      setAreas(areaList);
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const columns = useMemo<DataTableColumn<TeamView>[]>(
    () => [
      {
        key: 'name',
        header: 'Equipe',
        render: (row) => (
          <div>
            <strong>{row.name}</strong>
            <div className="muted-text">{row.description ?? 'Sem descrição'}</div>
          </div>
        ),
      },
      {
        key: 'area',
        header: 'Área',
        render: (row) =>
          row.areaName ? row.areaName : <span className="muted-text">Sem área</span>,
      },
      {
        key: 'members',
        header: 'Membros',
        render: (row) =>
          row.members.length === 0 ? (
            <span className="muted-text">Sem membros</span>
          ) : (
            <div>
              <strong>{row.members.length}</strong>
              <div className="muted-text">
                {row.members.slice(0, 3).map((member) => member.name).join(', ')}
                {row.members.length > 3 ? ` +${row.members.length - 3}` : ''}
              </div>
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
                  areaId: row.areaId ?? '',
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
    [],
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
        areaId: form.areaId || null,
        memberIds: form.memberIds,
      };
      if (form.id) {
        await teamService.update(form.id, request);
        showToast({ title: 'Equipe atualizada', variant: 'success' });
      } else {
        await teamService.create(request);
        showToast({ title: 'Equipe criada', variant: 'success' });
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
      await teamService.remove(deleteTarget.id);
      showToast({ title: 'Equipe excluída', variant: 'success' });
      setDeleteTarget(null);
      await load();
    } catch (cause) {
      showToast({
        title: 'Não foi possível excluir a equipe',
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
        eyebrow="Gestão"
        title="Equipes"
        description="Equipes da organização e seus membros. A associação é feita pelo contrato TeamRequest."
        actions={
          <Button
            onClick={() => {
              setFormError(null);
              setForm({ ...emptyForm, memberIds: [] });
            }}
          >
            Nova equipe
          </Button>
        }
      />

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar as equipes"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      <Card>
        {teams === null ? (
          <LoadingState message="Carregando equipes..." />
        ) : teams.length === 0 ? (
          <EmptyState
            title="Nenhuma equipe cadastrada"
            description="Crie a primeira equipe para organizar os usuários da organização."
            action={
              <Button
                onClick={() => {
                  setFormError(null);
                  setForm({ ...emptyForm, memberIds: [] });
                }}
              >
                Criar equipe
              </Button>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={teams}
            getRowId={(row) => row.id}
            caption="Equipes da organização"
            isLoading={isLoading}
          />
        )}
      </Card>

      <Modal
        open={form !== null}
        title={form?.id ? 'Editar equipe' : 'Nova equipe'}
        description="Vincule membros já cadastrados na organização."
        onClose={() => setForm(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setForm(null)} disabled={isSaving}>
              Cancelar
            </Button>
            <Button type="submit" form="team-form" isLoading={isSaving}>
              Salvar
            </Button>
          </>
        }
      >
        {formError ? <ErrorAlert title="Não foi possível salvar a equipe" error={formError} /> : null}
        {form ? (
          <form id="team-form" className="form-grid" onSubmit={handleSubmit}>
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
              label="Área"
              hint={
                areas.length === 0
                  ? 'Cadastre uma área para vincular esta equipe.'
                  : 'A área organiza a equipe dentro da empresa.'
              }
            >
              <Select
                options={[
                  { value: '', label: 'Sem área' },
                  ...areas.map((area) => ({ value: area.id, label: area.name })),
                ]}
                value={form.areaId}
                onChange={(event) =>
                  setForm((current) =>
                    current ? { ...current, areaId: event.target.value } : current,
                  )
                }
              />
            </FormField>

            <fieldset className="fieldset">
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
        title="Excluir equipe"
        description={
          deleteTarget
            ? `Confirma a exclusão da equipe "${deleteTarget.name}"? Os vínculos de membros deixam de existir conforme as regras do backend.`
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
