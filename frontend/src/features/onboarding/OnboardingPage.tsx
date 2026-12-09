import { useCallback, useEffect, useState } from 'react';
import {
  Card,
  EmptyState,
  ErrorAlert,
  LinkButton,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { operationalSystemService } from '@/shared/services/accessService';
import type { OperationalSystemView } from '@/shared/types';

export function OnboardingPage() {
  useDocumentTitle('Onboarding');

  const [helpdesks, setHelpdesks] = useState<OperationalSystemView[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  const load = useCallback(async () => {
    setError(null);
    setHelpdesks(null);
    try {
      setHelpdesks(await operationalSystemService.list());
    } catch (cause) {
      setError(cause);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Configuração"
          title="Onboarding"
          description="Não foi possível verificar os Helpdesks da organização."
        />
        <ErrorAlert
          title="Falha ao carregar o ambiente"
          error={error}
          onRetry={() => void load()}
        />
      </div>
    );
  }

  if (helpdesks === null) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Carregando"
          title="Onboarding"
          description="Verificando as configurações da organização..."
        />
        <Card>
          <LoadingState message="Carregando Helpdesks..." />
        </Card>
      </div>
    );
  }

  const hasHelpdesk = helpdesks.length > 0;

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configuração"
        title="Bem-vindo ao OpIntel"
        description="Sua organização foi criada. Agora configure o sistema operacional do seu atendimento."
      />

      <Card>
        {hasHelpdesk ? (
          <div className="callout">
            <StatusBadge variant="success">
              {helpdesks.length} Helpdesk(s) configurado(s)
            </StatusBadge>
            <h2>Seu ambiente já tem um Helpdesk</h2>
            <p>
              Continue a configuração dos catálogos, do workflow publicado e da
              operação de tickets dentro do Helpdesk da organização.
            </p>
            <div className="callout__actions">
              <LinkButton to="/helpdesks" variant="primary">
                Gerenciar Helpdesks
              </LinkButton>
              <LinkButton to="/helpdesks/new" variant="secondary">
                Criar outro Helpdesk
              </LinkButton>
            </div>
          </div>
        ) : (
          <EmptyState
            title="Seu ambiente começa vazio"
            description="A organização foi criada sem Helpdesk, sem categorias e sem workflows pré-configurados. Crie o primeiro Helpdesk para começar."
            action={
              <LinkButton to="/helpdesks/new" variant="primary">
                Criar meu primeiro Helpdesk
              </LinkButton>
            }
          />
        )}
      </Card>
    </div>
  );
}
