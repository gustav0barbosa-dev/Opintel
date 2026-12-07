import {
  Card,
  EmptyState,
  LinkButton,
  PageHeader,
  StatusBadge,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';

export function CasesPage() {
  useDocumentTitle('Casos e tarefas');

  return (
    <div className="page">
      <PageHeader
        eyebrow="Operação"
        title="Casos e tarefas"
        description="Execução do workflow, atribuição de tarefas, aprovações e dependências externas."
        actions={<StatusBadge variant="neutral">Fase 2</StatusBadge>}
      />

      <Card>
        <EmptyState
          title="Execução de casos chega depois dos cadastros"
          description="Primeiro entram organização, usuários, papéis, permissões, equipes e workflows versionados. Só então a execução operacional é liberada."
          action={
            <LinkButton to="/workflows" variant="secondary">
              Ver workflows
            </LinkButton>
          }
        />
      </Card>

      <div className="card-grid">
        <Card title="Caso" description="Instância de um fluxo para um solicitante.">
          <p className="muted-text">
            O caso fixa a versão do workflow e evolui por etapas com histórico
            auditável.
          </p>
        </Card>
        <Card title="Tarefa" description="Trabalho atribuído em uma etapa.">
          <p className="muted-text">
            Atribuir, iniciar, concluir e devolver são operações explícitas, com
            registro de quem fez e quando.
          </p>
        </Card>
        <Card title="Aprovação e dependência" description="Bloqueios controlados.">
          <p className="muted-text">
            Aprovações e dependências externas impedem avanço indevido e mantêm
            o SLA transparente.
          </p>
        </Card>
      </div>
    </div>
  );
}
