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

  return (
    <div className="page">
      <PageHeader
        eyebrow="Fase 0 · fundação"
        title="Visão geral"
        description="Base técnica do OpIntel: backend, banco, frontend, segurança e qualidade alinhados antes das funcionalidades de negócio."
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
            <LoadingState compact message="Verificando…" />
          ) : health.status === 'ready' && health.data.status === 'UP' ? (
            <>
              <strong className="summary-card__value">Disponível</strong>
              <StatusBadge variant="success">{health.data.application} · {health.data.version}</StatusBadge>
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
          <StatusBadge variant="info">migrações V1–V3</StatusBadge>
        </Card>

        <Card className="summary-card">
          <span className="summary-card__label">Segurança</span>
          <strong className="summary-card__value">Protegida</strong>
          <StatusBadge variant="success">401/403 padronizados</StatusBadge>
        </Card>

        <Card className="summary-card">
          <span className="summary-card__label">Escala temporal</span>
          <strong className="summary-card__value">1s = 1min</strong>
          <StatusBadge variant="neutral">TIME_SCALE=60</StatusBadge>
        </Card>
      </div>

      {health.status === 'error' ? (
        <ErrorAlert
          title="A API não respondeu"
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
        description="A Fase 0 entrega a fundação, não o CRUD de negócio."
      >
        <ul className="check-list">
          <li>Spring Boot com perfis dev, test e prod e configuração por ambiente.</li>
          <li>PostgreSQL como banco alvo, Flyway como fonte do esquema e Hibernate apenas validando.</li>
          <li>Erros globais, validação, logs com identificador de requisição e OpenAPI.</li>
          <li>Segurança base com rotas públicas restritas e contrato de erro 401/403.</li>
          <li>Frontend com roteamento, layout, componentes compartilhados e cliente HTTP único.</li>
        </ul>
        <div className="link-row">
          <LinkButton to="/configuracoes" variant="secondary">
            Ver configurações
          </LinkButton>
          <LinkButton to="/workflows" variant="ghost">
            Conhecer workflows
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
