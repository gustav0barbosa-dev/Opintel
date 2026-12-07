import {
  Card,
  EmptyState,
  LinkButton,
  PageHeader,
  StatusBadge,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';

/**
 * Listagem de workflows.
 *
 * <p>A API de workflows será criada na Fase 1. A tela existe para fixar a rota,
 * o layout e o padrão de listagem — sem dados fictícios apresentados como se
 * fossem reais.</p>
 */
export function WorkflowsPage() {
  useDocumentTitle('Workflows');

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configuração"
        title="Workflows"
        description="Definições versionadas com rascunho editável e versão publicada imutável."
        actions={<StatusBadge variant="warning">Fase 1</StatusBadge>}
      />

      <Card>
        <EmptyState
          title="A API de workflows ainda não existe"
          description="O modelo, as migrações e o seed de demonstração já estão no banco. O CRUD versionado e a publicação de versões entram na Fase 1."
          action={
            <LinkButton to="/" variant="secondary">
              Voltar para visão geral
            </LinkButton>
          }
        />
      </Card>

      <div className="card-grid">
        <Card title="Rascunho" description="Editável até a publicação.">
          <p className="muted-text">
            Cada alteração estrutural gera uma nova versão; nada é sobrescrito
            silenciosamente.
          </p>
        </Card>
        <Card title="Versão publicada" description="Imutável por definição.">
          <p className="muted-text">
            Casos em andamento fixam a versão usada na abertura e não mudam
            quando o fluxo evolui.
          </p>
        </Card>
        <Card title="Etapas e transições" description="Fluxo executável e auditável.">
          <p className="muted-text">
            Etapas têm SLA, checklist, evidência e aprovação; transições usam
            condições declarativas validadas no backend.
          </p>
        </Card>
      </div>
    </div>
  );
}
