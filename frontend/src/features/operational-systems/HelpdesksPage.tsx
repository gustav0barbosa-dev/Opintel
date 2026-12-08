import { useDocumentTitle } from '@/shared/hooks';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, EmptyState, LinkButton, PageHeader, DataTable, LoadingState } from '@/shared/components';
import { operationalSystemService } from '@/shared/services/accessService';
import type { OperationalSystemView } from '@/shared/types/access';

export function HelpdesksPage() {
  useDocumentTitle('Helpdesks');

  const navigate = useNavigate();
  const [helpdesks, setHelpdesks] = useState<OperationalSystemView[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // O OperationalSystemService usa currentUserService.require().organizationId()
    // então não precisamos passar organizationId explicitamente
    const load = async () => {
      setIsLoading(true);
      try {
        const data = await operationalSystemService.list();
        setHelpdesks(data);
      } catch (error) {
        // Em caso de erro (ex: ainda não autenticado totalmente), redireciona
        navigate('/onboarding');
      }
    };
    load();
  }, [navigate]);

  if (isLoading) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Carregando"
          title="Helpdesks"
          description="Carregando helpdesks da organização..."
        />
        <Card>
          <h2>Helpdesks</h2>
          <p>Carregando helpdesks...</p>
          <LoadingState compact />
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title="Helpdesks da organização"
        description="Sistemas Helpdesk configurados para sua organização."
      />

      <Card>
        <EmptyState
          title="Nenhum helpdesk cadastrado"
          description="Não existe helpdesk cadastrado na organização ativa."
          action={
            <LinkButton to="/helpdesks/new" variant="primary">
              Criar primeiro helpdesk
            </LinkButton>
          }
        >
          <p>Não existe helpdesk cadastrado. Crie seu primeiro helpdesk para começar a organizar suas solicitações e processos.</p>
        </EmptyState>

        <div className="card-grid">
          {helpdesks.length === 0 ? (
            <p>Nenhum helpdesk cadastrado.</p>
          ) : (
            <DataTable
              columns={[
                { key: 'name', header: 'Nome', render: (row: { name: string }) => <span>{row.name}</span> },
                { key: 'code', header: 'Código', render: (row: { code: string }) => <span>{row.code}</span> },
                { key: 'status', header: 'Status', render: (row: { status: string }) => <span>{row.status}</span> },
                {
                  key: 'actions',
                  header: 'Ações',
                  render: (row: any) => (
                    <div>
                      <LinkButton to={`/helpdesks/${row.id}`} variant="secondary">Configurar</LinkButton>
                    </div>
                  ),
                },
              ]}
              rows={helpdesks}
              getRowId={(row: { id: string }) => row.id}
              caption="Helpdesks"
            />
          )}
        </div>
      </Card>
    </div>
  );
}