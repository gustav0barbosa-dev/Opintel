import {
  Card,
  EmptyState,
  LinkButton,
  PageHeader,
  StatusBadge,
  TableRow,
} from '@/shared/components';
import { useAuth } from '@/features/authentication/AuthContext';
import { useDocumentTitle } from '@/shared/hooks';
import { useAsyncAction } from '@/shared/hooks/useAsyncAction';
import { useState } from 'react';
import { userService } from '@/shared/services/accessService';
import type { UserView } from '@/shared/types/access';

export function UsersPage() {
  useDocumentTitle('Usuários da organização');

  const { session, hasPermission } = useAuth();

  const [users, setUsers] = useState<UserView[]>([]);
  const [columns, setColumns] = useState<Array<{key: string; header: string; render: (row: UserView) => JSX.Element}>>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    const data = await userService.list();
    setUsers(data);
    setColumns([
      { key: 'name', header: 'Nome', render: (row) => <span>{row.name}</span> },
      { key: 'email', header: 'E-mail', render: (row) => <span>{row.email}</span> },
      { key: 'status', header: 'Status', render: (row) => <span>{row.status}</span> },
      { key: 'roles', header: 'Papéis', render: (row) => <span>{row.roles.map(r => r.name).join(', ')}</span> },
    ]);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Carregando"
          title="Usuários da organização"
          description="Sincronizando dados da API..."
        />
        <Card>
          <h2>Usuários</h2>
          <p>Carregando usuários...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title="Usuários da organização"
        description="Cadastro de usuários com papéis e permissões. Requer {@code users:write} para edição."
      >
        {session && hasPermission('users:write') ? (
          <div className="page-header__actions">
            <LinkButton onClick={load} variant="secondary">
              Atualizar
            </LinkButton>
            <LinkButton
              to="/users/create"
              variant="primary"
              disabled={!hasPermission('users:write')}
            >
              Novo usuário
            </LinkButton>
          </div>
        ) : null}
      </PageHeader>

      <Card>
        <EmptyState
          title="Nenhum usuário encontrado"
          description="Nenhum usuário cadastrado na organização ativa."
          action={<LinkButton to="/users/create" variant="primary" />}
        >
          <p>Nenhum usuário foi encontrado.</p>
        </EmptyState>

        <TableRow
          columns={columns}
          rows={users}
          getRowId={(row: UserView) => row.id}
          caption="Usuários"
        />
      </Card>
    </div>
  );
}
