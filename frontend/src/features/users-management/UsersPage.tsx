import {
  Card,
  DataTable,
  EmptyState,
  LinkButton,
  PageHeader,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { useState } from 'react';
import { userService } from '@/shared/services/accessService';
import type { UserView } from '@/shared/types/access';

export function UsersPage() {
  useDocumentTitle('Usuários da organização');

  const [users, setUsers] = useState<UserView[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    const data = await userService.list();
    setUsers(data);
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
          <h2>Usuários da organização</h2>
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
        description="Usuários da organização ativa."
      />

      <Card>
        <EmptyState
          title="Nenhum usuário cadastrado"
          description="Nenhum usuário foi cadastrado na organização ativa."
          action={<LinkButton to="" onClick={load} variant="secondary">Atualizar</LinkButton>}
        >
          <p>Nenhum usuário foi encontrado.</p>
        </EmptyState>

        <div className="card-grid">
          {users.length === 0 ? (
            <p>Nenhum usuário cadastrado.</p>
          ) : (
            <DataTable
              columns={[
                { key: 'name', header: 'Nome', render: (row: {name: string}) => <span>{row.name}</span> },
                { key: 'email', header: 'E-mail', render: (row: {email: string}) => <span>{row.email}</span> },
                { key: 'status', header: 'Status', render: (row: {status: string}) => <span>{row.status}</span> },
                { key: 'roleNames', header: 'Papéis', render: (row: {roles: {name: string}[]}) => <span>{row.roles.map(r => r.name).join(', ')}</span> },
              ]}
              rows={users}
              getRowId={(row: {id: string}) => row.id}
              caption="Usuários"
            />
          )}
        </div>
      </Card>
    </div>
  );
}
