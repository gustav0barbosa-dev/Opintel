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
import { teamService } from '@/shared/services/accessService';
import type { TeamView } from '@/shared/types/access';

export function TeamsPage() {
  useDocumentTitle('Equipes');

  const { session, hasPermission } = useAuth();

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
        description="Equipes da organização com seus membros. Requer {@code teams:read} para leitura."
      >
        {session && hasPermission('teams:read') ? (
          <div className="page-header__actions">
            <LinkButton onClick={load} variant="secondary">
              Atualizar
            </LinkButton>
          </div>
        ) : null}
      </PageHeader>

      <Card>
        <EmptyState
          title="Nenhuma equipe encontrada"
          description="Nenhuma equipe cadastrada na organização ativa."
          action={<LinkButton onClick={load} variant="secondary">Atualizar</LinkButton>}
        >
          <p>Nenhuma equipe foi encontrada.</p>
        </EmptyState>

        <TableRow
          columns={[
            { key: 'name', header: 'Nome', render: (row: TeamView) => <span>{row.name}</span> },
            { key: 'description', header: 'Descrição', render: (row: TeamView) => <span>{row.description || '-'}</span> },
            { key: 'status', header: 'Status', render: (row: TeamView) => <span>{row.status}</span> },
            { key: 'members', header: 'Membros', render: (row: TeamView) =>
              <span>{row.members.map(m => m.name).join(', ') || '—'}</span> },
          ]}
          rows={teams}
          getRowId={(row: TeamView) => row.id}
          caption="Equipes"
        />
      </Card>

      <Card
        title="Criar nova equipe"
        description="Equipes são usadas para atribuir etapas nos workflows."
      >
        <p className="muted-text">
          <strong>Atenção:</strong> cada equipe pertence a uma organização. Usuários
          podem ser membros de várias equipes ao mesmo tempo.
        </p>
      </Card>
    </div>
  );
}
