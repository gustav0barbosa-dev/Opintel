import {
  Card,
  DataTable,
  EmptyState,
  LinkButton,
  PageHeader,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { useState } from 'react';
import { roleService } from '@/shared/services/accessService';
import type { RoleView } from '@/shared/types/access';

export function RolesPage() {
  useDocumentTitle('Papéis e permissões');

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
          description="Carregando papéis e permissões da organização ativa."
        />
        <Card>
          <h2>Papéis e permissões</h2>
          <p>Sincronizando dados da API...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title="Papéis e permissões"
        description="Papel e permissões da organização ativa."
      />

      <Card>
        <EmptyState
          title="Nenhum papel cadastrado"
          description="Nenhum papel foi cadastrado na organização ativa."
          action={<LinkButton to="" onClick={load} variant="secondary">Atualizar</LinkButton>}
        >
          <p>Nenhum papel foi encontrado.</p>
        </EmptyState>

        <div className="card-grid">
          {roles.length === 0 ? (
            <p>Nenhum papel cadastrado.</p>
          ) : (
            <DataTable
              columns={[
                { key: 'code', header: 'Código', render: (row: {code: string}) => <span>{row.code}</span> },
                { key: 'name', header: 'Nome', render: (row: {name: string}) => <span>{row.name}</span> },
                { key: 'description', header: 'Descrição', render: (row: {description: string | null}) => <span>{row.description || '-'}</span> },
                { key: 'systemRole', header: 'Sistema', render: (row: {systemRole: boolean}) => <span>{row.systemRole ? 'Sim' : 'Não'}</span> },
              ]}
              rows={roles}
              getRowId={(row: {id: string}) => row.id}
              caption="Papéis"
            />
          )}
        </div>
      </Card>
    </div>
  );
}
