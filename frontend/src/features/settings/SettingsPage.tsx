import { Card, PageHeader, StatusBadge } from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { env } from '@/shared/utils/env';

export function SettingsPage() {
  useDocumentTitle('Configurações');

  return (
    <div className="page">
      <PageHeader
        eyebrow="Ambiente"
        title="Configurações"
        description="Parâmetros do frontend e pontos de integração. Valores sensíveis ficam apenas no backend."
      />

      <Card title="Frontend" description="Lidos de variáveis Vite em tempo de build.">
        <dl className="definition-list">
          <div>
            <dt>Nome da aplicação</dt>
            <dd>{env.appName}</dd>
          </div>
          <div>
            <dt>Modo</dt>
            <dd>
              <StatusBadge variant={env.mode === 'production' ? 'info' : 'neutral'}>
                {env.mode}
              </StatusBadge>
            </dd>
          </div>
          <div>
            <dt>URL base da API</dt>
            <dd>
              <code>{env.apiBaseUrl}</code>
            </dd>
          </div>
          <div>
            <dt>Documentação da API</dt>
            <dd>
              <a href={env.apiDocsUrl} target="_blank" rel="noreferrer">
                Abrir Swagger UI
              </a>
            </dd>
          </div>
        </dl>
      </Card>

      <Card
        title="Regras que valem em todos os ambientes"
        description="Definidas na fundação e verificadas nos testes."
      >
        <ul className="check-list">
          <li>Flyway evolui o esquema; Hibernate apenas valida o mapeamento.</li>
          <li>Perfis separados: <code>dev</code>, <code>test</code> e <code>prod</code>.</li>
          <li>Produção não tem valores padrão para credenciais de banco.</li>
          <li>Health e documentação são públicos; o restante exige autenticação.</li>
          <li>Erros seguem um contrato único e não expõem stack trace.</li>
        </ul>
      </Card>

      <Card title="Ainda não configurável pela interface" description="Depende das fases seguintes.">
        <ul className="check-list check-list--muted">
          <li>Organização ativa, usuários e papéis.</li>
          <li>Permissões por recurso e por etapa.</li>
          <li>Equipes, categorias e prioridades.</li>
          <li>Política de SLA, notificações e integrações.</li>
        </ul>
      </Card>
    </div>
  );
}
