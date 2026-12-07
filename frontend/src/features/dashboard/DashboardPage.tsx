import { useAuth } from '@/features/authentication/AuthContext';
import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  ErrorAlert,
  LinkButton,
  LoadingState,
  PageHeader,
  StatusBadge,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { getHealth } from '@/shared/services/healthService';
import { toApiError } from '@/shared/services/httpClient';
import type { HealthResponse } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

type HealthState =
  | { status: 'loading' }
  | { status: 'ready'; data: HealthResponse }
  | { status: 'error'; error: unknown };

const modules = [
  {
    title: 'Cadastros estruturais',
    description: 'Organização, usuários, papéis, permissões e equipes.',
    phase: 'Fase 1',
    variant: 'warning' as const,
  },
  {
    title: 'Workflows versionados',
    description: 'Rascunho editável, versão publicada imutável e etapas.',
    phase: 'Fase 1–2',
    variant: 'warning' as const,
  },
  {
    title: 'Execução de casos',
    description: 'Casos, tarefas, aprovações e dependências externas.',
    phase: 'Fase 2',
    variant: 'neutral' as const,
  },
  {
    title: 'Inteligência operacional',
    description: 'Indicadores, SLA, rework e dashboards gerenciais.',
    phase: 'Fase 3+',
    variant: 'neutral' as const,
  },
];

export function DashboardPage() {
  useDocumentTitle('Visão geral');
  const [health, setHealth] = useState<HealthState>({ status: 'loading' });

  const checkHealth = useCallback(async (signal?: AbortSignal) => {
    setHealth({ status: 'loading' });
    try {
      const data = await getHealth(signal);
      setHealth({ status: 'ready', data });
    } catch (cause) {
      if (signal?.aborted) return;
      setHealth({ status: 'error', error: toApiError(cause) });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void checkHealth(controller.signal);
    return () => controller.abort();
  }, [checkHealth]);

  const session = useAuth();

  return (
    <div className="page">
      <PageHeader
        eyebrow="Fase 1 fundamentos"
        title="Visão geral"
        description="Cadastros estruturais, autenticação real, autorização multiempresa e workflows versionados"
        actions={
          <Button variant="secondary" onClick={() => void checkHealth()}>
            Verificar API
          </Button>
        }
      />

      <div className="summary-grid">
        <Card className="summary-card">
          <span className="summary-card__label">API</span>
          {health.status === 'loading' ? (
            <LoadingState compact message="Verificando." />
          ) : health.status === 'ready' && health.data.status === 'UP' ? (
            <>
              <strong className="summary-card__value">Disponível</strong>
              <StatusBadge variant="success">{health.data.application} � {health.data.version}</StatusBadge>
            </>
          ) : (
            <>
              <strong className="summary-card__value">Indisponível</strong>
              <StatusBadge variant="danger">Verifique o backend</StatusBadge>
            </>
          )}
        </Card>

        <Card className="summary-card">
          <span className="summary-card__label">Banco de dados</span>
          <strong className="summary-card__value">Flyway</strong>
          <StatusBadge variant="info">migrações V1-V4</StatusBadge>
        </Card>

        <Card className="summary-card">
          <span className="summary-card__label">Segurança</span>
          <strong className="summary-card__value">Protegida</strong>
          <StatusBadge variant="success">401/403 padronizados</StatusBadge>
        </Card>

        <Card className="summary-card">
          <span className="summary-card__label">Autenticação</span>
          <strong className="summary-card__value">Sessão real</strong>
          <StatusBadge variant="success">Cookie HttpOnly, expirável</StatusBadge>
        </Card>

        <Card className="summary-card">
          <span className="summary-card__label">Frontend</span>
          <strong className="summary-card__value">Vite 8 / TS 7</strong>
          <StatusBadge variant="info">React Router 7</StatusBadge>
        </Card>
      </div>

      {health.status === 'error' ? (
        <ErrorAlert
          title="A API nÃo respondeu"
          error={health.error}
          onRetry={() => void checkHealth()}
        />
      ) : null}

      {health.status === 'ready' && health.data.timestamp ? (
        <p className="muted-text">
          Última verificação: {formatDateTime(health.data.timestamp)}
        </p>
      ) : null}

      <Card
        title="O que já está pronto"
        description="A Fase 1 entrega cadastros completos, autenticação real e workflows versionados."
      >
        <ul className="check-list">
          <li>Migrações Flyway V1-V4 completas (organizações, usuários, papéis, permissões, equipes, categorias, prioridades, workflows).</li>
          <li>Backend: autenticação por sessão, @PreAuthorize, 401/403 padronizados, auditoria e soft delete.</li>
          <li>Frontend: login via /auth/login, /auth/me, RequireAuth, navegação por rotas protegidas.</li>
          <li>Workflows versionados: rascunho editável → snapshot congelado → versão publicada imutável.</li>
          <li>Isolamento por organização: todas as queries filtram por organização da sessão.</li>
          <li>Permissões nomeadas verificadas via @PreAuthorize, não apenas UI.</li>
        </ul>
        <div className="link-row">
          <LinkButton to="/workflows" variant="secondary">
            Conhecer workflows
          </LinkButton>
          <LinkButton to="/users" variant="secondary">
            Ver usuários
          </LinkButton>
          <LinkButton to="/roles" variant="secondary">
            Ver papéis
          </LinkButton>
          <LinkButton to="/teams" variant="secondary">
            Ver equipes
          </LinkButton>
          <LinkButton to="/catalog" variant="secondary">
            Ver catálogo
          </LinkButton>
        </div>
      </Card>

      <section aria-labelledby="modulos-titulo">
        <h2 id="modulos-titulo" className="section-title">
          Próximos módulos
        </h2>
        <div className="card-grid">
          {modules.map((module) => (
            <Card key={module.title} title={module.title} description={module.description}>
              <StatusBadge variant={module.variant}>{module.phase}</StatusBadge>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
