import { useAuth } from '@/features/authentication/AuthContext';
import { useDocumentTitle } from '@/shared/hooks';
import { useState, useEffect } from 'react';
import { Card, EmptyState, LinkButton, PageHeader, StatusBadge, LoadingState } from '@/shared/components';

export function OnboardingPage() {
  useDocumentTitle('Onboarding');

  const { session } = useAuth();
  const [hasHelpdesk, setHasHelpdesk] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkHelpdesk = async () => {
    setIsLoading(true);
    try {
      // Tenta listar operational systems da organização
      const data = await fetch('/api/v1/operational-systems', {
        headers: {
          'Authorization': `Bearer ${session?.user?.email}`
        }
      });
      const result = await data.json();
      setHasHelpdesk(result?.length > 0);
    } catch (error) {
      setHasHelpdesk(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkHelpdesk();
  }, []);

  if (isLoading) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Carregando"
          title="Onboarding"
          description="Verificando configurações da organização..."
        />
        <Card>
          <h2>Onboarding</h2>
          <p>Verificando seu ambiente...</p>
          <LoadingState compact />
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configuração"
        title="Bem-vindo ao OpIntel"
        description="Sua organização foi criada com sucesso. Agora configure seu ambiente operacional."
      />

      <Card>
        {hasHelpdesk === null ? (
          <EmptyState
            title="Verificando seu ambiente"
            description="Carregando informações da sua organização..."
            action={<LinkButton to="" onClick={checkHelpdesk}>Verificar</LinkButton>}
          >
            <p>Analisando seus cadastros...</p>
          </EmptyState>
        ) : hasHelpdesk === false ? (
          <EmptyState
            title="Seu ambiente está pronto"
            description="Não existe nenhum sistema Helpdesk cadastrado. Crie seu primeiro Helpdesk para começar a organizar suas solicitações e processos."
            action={<LinkButton to="/helpdesks/new" variant="primary">Criar meu primeiro Helpdesk</LinkButton>}
          >
            <p>Seu ambiente está pronto. Crie seu primeiro Helpdesk para começar a organizar suas solicitações e processos.</p>
          </EmptyState>
        ) : (
          <div>
            <StatusBadge variant="success">Helpdesk(s) cadastrado(s)</StatusBadge>
            <LinkButton to="/helpdesks" variant="secondary">
              Gerenciar Helpdesks
            </LinkButton>
          </div>
        )}
      </Card>
    </div>
  );
}