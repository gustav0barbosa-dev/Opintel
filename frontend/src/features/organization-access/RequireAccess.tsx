import type { ReactNode } from 'react';
import { EmptyState, LinkButton, PageHeader } from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { useAuth } from '@/features/authentication/AuthContext';
import { useOrganizationAccess } from './OrganizationAccessContext';

interface RequireAccessProps {
  permission?: string;
  module?: string;
  children: ReactNode;
}

/**
 * Barreira de experiência para permissões e módulos.
 *
 * <p>O backend sempre valida a autorização real. Este componente evita que o
 * usuário veja uma tela que não pode usar, sem substituir a segurança do
 * servidor.</p>
 */
export function RequireAccess({ permission, module, children }: RequireAccessProps) {
  const { hasPermission } = useAuth();
  const { isModuleEnabled } = useOrganizationAccess();
  const missingPermission = Boolean(permission) && !hasPermission(permission!);
  const missingModule = Boolean(module) && !isModuleEnabled(module!);

  if (missingPermission || missingModule) {
    return <AccessDeniedPage moduleDisabled={missingModule} />;
  }

  return <>{children}</>;
}

function AccessDeniedPage({ moduleDisabled }: { moduleDisabled: boolean }) {
  useDocumentTitle('Acesso restrito');

  return (
    <div className="page page--narrow">
      <PageHeader eyebrow="Acesso restrito" title="Você não tem acesso a esta tela" />
      <EmptyState
        title={moduleDisabled ? 'Módulo desabilitado' : 'Permissão insuficiente'}
        description={
          moduleDisabled
            ? 'Este módulo foi desabilitado pelo gestor da organização.'
            : 'Solicite ao gestor da organização a permissão necessária.'
        }
        action={<LinkButton to="/">Voltar para visão geral</LinkButton>}
      />
    </div>
  );
}
