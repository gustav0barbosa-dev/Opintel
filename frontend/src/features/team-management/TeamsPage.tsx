import {
  Card,
  DataTable,
  EmptyState,
  LinkButton,
  PageHeader,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { useState } from 'react';
import { teamService } from '@/shared/services/accessService';
import type { TeamView } from '@/shared/types/access';

export function TeamsPage() {
  useDocumentTitle('Equipes');

  const [teams, setTeams] = useState<TeamView[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    const data = await teamService.list();
    setTeams(data);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Carregando"
          title="Equipes"
          description="Sincronizando dados da API..."
        />
        <Card>
          <h2>Equipes</h2>
          <p>Carregando equipes...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title="Equipes"
        description="Equipes da organização ativa."
      />

      <Card>
        <EmptyState
          title="Nenhuma equipe cadastrada"
          description="Nenhuma equipe foi cadastrada na organização ativa."
          action={<LinkButton to="" onClick={load} variant="secondary">Atualizar</LinkButton>}
        >
          <p>Nenhuma equipe foi encontrada.</p>
        </EmptyState>

        <div className="card-grid">
          {teams.length === 0 ? (
            <p>Nenhuma equipe cadastrada.</p>
          ) : (
            <DataTable
              columns={[
                { key: 'name', header: 'Nome', render: (row: {name: string}) => <span>{row.name}</span> },
                { key: 'description', header: 'Descrição', render: (row: {description: string | null}) => <span>{row.description || '-'}</span> },
                { key: 'status', header: 'Status', render: (row: {status: string}) => <span>{row.status}</span> },
                { key: 'members', header: 'Membros', render: (row: {members: any[]}) => <span>{row.members?.length || 0} membros</span> },
              ]}
              rows={teams}
              getRowId={(row: {id: string}) => row.id}
              caption="Equipes"
            />
          )}
        </div>
      </Card>
    </div>
  );
}
