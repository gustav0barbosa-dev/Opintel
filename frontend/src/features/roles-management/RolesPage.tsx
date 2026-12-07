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
import { roleService } from '@/shared/services/accessService';
import type { RoleView } from '@/shared/types/access';

export function RolesPage() {
  useDocumentTitle('Papéis e permissões');

  const { session, hasPermission } = useAuth();

  const [roles, setRoles] = useState<RoleView[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    const data = await roleService.list();
    setRoles(data);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Carregando"
          title="Papéis e permissões"
          description="Sincronizando dados da API..."
        />
        <Card>
          <h2>Papéis</h2>
          <p>Carregando papéis...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title="Papéis e permissões"
        description="Papéis da organização com suas permissões nomeadas. Requer {@code roles:read} para leitura."
      >
        {session && hasPermission('roles:read') ? (
          <div className="page-header__actions">
            <LinkButton onClick={load} variant="secondary">
              Atualizar
            </LinkButton>
          </div>
        ) : null}
      </PageHeader>

      <Card>
        <EmptyState
          title="Nenhum papel encontrado"
          description="Nenhum papel cadastrado na organização ativa."
          action={<LinkButton onClick={load} variant="secondary">Atualizar</LinkButton>}
        >
          <p>Nenhum papel foi encontrado.</p>
        </EmptyState>

        <TableRow
          columns={[
            { key: 'code', header: 'Código', render: (row: RoleView) => <span>{row.code}</span> },
            { key: 'name', header: 'Nome', render: (row: RoleView) => <span>{row.name}</span> },
            { key: 'permissions', header: 'Permissões', render: (row: RoleView) =>
              <span>{row.permissions.map(p => p.code).join(', ')}</span> },
            { key: 'systemRole', header: 'Sistema', render: (row: RoleView) =>
              <span>{row.systemRole ? 'Sim' : 'Não'}</span> },
          ]}
          rows={roles}
          getRowId={(row: RoleView) => row.id}
          caption="Papéis"
        />
      </Card>

      <Card
        title="Criar novo papel"
        description="Papéis de sistema não podem ser alterados."
      >
        <p className="muted-text">
          <strong>Atenção:</strong> papéis com código ADMIN, MANAGER, ANALYST são reservados
          para o sistema e não podem ser editados nem excluídos.
        </p>
      </Card>
    </div>
  );
}
