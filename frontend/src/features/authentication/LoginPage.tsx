import { Card, LinkButton, PageHeader, StatusBadge } from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';

/**
 * Página de login provisória.
 *
 * <p>Não há autenticação simulada: o formulário real entra na Fase 1 junto com
 * usuários, papéis, permissões e emissão de sessão. A página existe para fixar
 * a rota e o fluxo de proteção.</p>
 */
export function LoginPage() {
  useDocumentTitle('Entrar');

  return (
    <div className="page page--narrow">
      <PageHeader
        eyebrow="Acesso"
        title="Entrar no OpIntel"
        description="Autenticação, sessão e permissões serão habilitadas na Fase 1."
      />

      <Card>
        <div className="callout">
          <StatusBadge variant="warning">Fase 1</StatusBadge>
          <h2>Login ainda não disponível</h2>
          <p>
            A base de segurança já está preparada no backend: rotas protegidas,
            contrato de erro 401/403, auditoria e isolamento por organização. O
            cadastro de usuários, papéis e o endpoint de login entram na próxima
            fase.
          </p>
          <p>
            Enquanto isso, a API responde <code>401</code> para qualquer recurso
            que não seja público — o que é o comportamento esperado.
          </p>
          <div className="callout__actions">
            <LinkButton to="/" variant="secondary">
              Voltar para visão geral
            </LinkButton>
            <LinkButton to="/configuracoes" variant="ghost">
              Ver configurações
            </LinkButton>
          </div>
        </div>
      </Card>
    </div>
  );
}
