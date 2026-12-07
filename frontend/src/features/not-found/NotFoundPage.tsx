import { EmptyState, LinkButton, PageHeader } from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';

export function NotFoundPage() {
  useDocumentTitle('Página não encontrada');

  return (
    <div className="page page--narrow">
      <PageHeader eyebrow="404" title="Página não encontrada" />
      <EmptyState
        title="Este endereço não existe"
        description="O link pode estar incorreto ou a tela ainda não foi implementada."
        action={
          <LinkButton to="/">Voltar para visão geral</LinkButton>
        }
      />
    </div>
  );
}
