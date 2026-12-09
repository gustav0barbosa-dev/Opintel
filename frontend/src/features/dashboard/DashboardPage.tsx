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
import {
  caseService,
  operationalSystemService,
  userService,
} from '@/shared/services/accessService';
import { getHealth } from '@/shared/services/healthService';
import { toApiError } from '@/shared/services/httpClient';
import { workflowService } from '@/shared/services/workflowService';
import type { HealthResponse } from '@/shared/types';
import { formatDateTime } from '@/shared/utils/format';

type HealthState =
  | { status: 'loading' }
  | { status: 'ready'; data: HealthResponse }
  | { status: 'error'; error: unknown };

interface CountState {
  value: number | null;
  denied: boolean;
}

const emptyCount: CountState = { value: null, denied: false };

export function DashboardPage() {
  useDocumentTitle('Visão geral');
  const [health, setHealth] = useState<HealthState>({ status: 'loading' });
  const [counts, setCounts] = useState({
    helpdesks: emptyCount,
    workflows: emptyCount,
    cases: emptyCount,
    users: emptyCount,
  });
  const [countsLoading, setCountsLoading] = useState(true);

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

  const loadCounts = useCallback(async () => {
    setCountsLoading(true);
    const [helpdesks, workflows, cases, users] = await Promise.allSettled([
      operationalSystemService.list(),
      workflowService.list(),
      caseService.list(),
      userService.list(),
    ]);

    setCounts({
      helpdesks:
        helpdesks.status === 'fulfilled'
          ? { value: helpdesks.value.length, denied: false }
          : { value: null, denied: true },
      workflows:
        workflows.status === 'fulfilled'
          ? { value: workflows.value.length, denied: false }
          : { value: null, denied: true },
      cases:
        cases.status === 'fulfilled'
          ? { value: cases.value.length, denied: false }
          : { value: null, denied: true },
      users:
        users.status === 'fulfilled'
          ? { value: users.value.length, denied: false }
          : { value: null, denied: true },
    });
    setCountsLoading(false);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void checkHealth(controller.signal);
    void loadCounts();
    return () => controller.abort();
  }, [checkHealth, loadCounts]);

  function countText(count: CountState) {
    if (countsLoading) return '…';
    if (count.denied) return 'Sem acesso';
    return count.value === null ? '—' : String(count.value);
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Operação"
        title="Visão geral"
        description="Panorama da organização ativa: disponibilidade da API, configurações e volume operacional."
        actions={
          <Button variant="secondary" onClick={() => void checkHealth()}>
            Verificar API
          </Button>
        }
      />

      {health.status === 'error' ? (
        <ErrorAlert
          title="A API não respondeu"
          error={health.error}
          onRetry={() => void checkHealth()}
        />
      ) : null}

      <div className="kpi-grid">
        <div className="kpi">
          <span className="kpi__label">API</span>
          {health.status === 'loading' ? (
            <LoadingState compact message="Verificando." />
          ) : health.status === 'ready' && health.data.status === 'UP' ? (
            <>
              <strong className="kpi__value">Disponível</strong>
              <span className="kpi__foot">
                {health.data.application} {health.data.version}
              </span>
            </>
          ) : (
            <>
              <strong className="kpi__value">Indisponível</strong>
              <span className="kpi__foot">Verifique o backend</span>
            </>
          )}
        </div>

        <div className="kpi">
          <span className="kpi__label">Helpdesks</span>
          <strong className="kpi__value">{countText(counts.helpdesks)}</strong>
          <span className="kpi__foot">Sistemas operacionais</span>
        </div>

        <div className="kpi">
          <span className="kpi__label">Workflows</span>
          <strong className="kpi__value">{countText(counts.workflows)}</strong>
          <span className="kpi__foot">Definições versionadas</span>
        </div>

        <div className="kpi">
          <span className="kpi__label">Casos</span>
          <strong className="kpi__value">{countText(counts.cases)}</strong>
          <span className="kpi__foot">Tickets abertos</span>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi">
          <span className="kpi__label">Usuários</span>
          <strong className="kpi__value">{countText(counts.users)}</strong>
          <span className="kpi__foot">Na organização</span>
        </div>
        <div className="kpi">
          <span className="kpi__label">Autenticação</span>
          <strong className="kpi__value">Sessão</strong>
          <span className="kpi__foot">Cookie HttpOnly, credenciais incluídas</span>
        </div>
        <div className="kpi">
          <span className="kpi__label">Isolamento</span>
          <strong className="kpi__value">Tenant</strong>
          <span className="kpi__foot">Organização derivada da sessão</span>
        </div>
        <div className="kpi">
          <span className="kpi__label">Workflow</span>
          <strong className="kpi__value">Versionado</strong>
          <span className="kpi__foot">Rascunho editável, publicação imutável</span>
        </div>
      </div>

      {health.status === 'ready' && health.data.timestamp ? (
        <p className="muted-text">Última verificação da API: {formatDateTime(health.data.timestamp)}</p>
      ) : null}

      <Card
        title="Atalhos de configuração"
        description="Cada módulo abaixo está conectado aos contratos reais da API."
      >
        <div className="card-grid">
          <div className="item-card">
            <div className="item-card__header">
              <h3 className="item-card__title">Onboarding</h3>
              <StatusBadge variant="info">Configuração</StatusBadge>
            </div>
            <p className="muted-text">Comece pelo Helpdesk e siga para catálogos, workflows e operação.</p>
            <div className="link-row">
              <LinkButton to="/onboarding" variant="secondary" size="small">
                Abrir onboarding
              </LinkButton>
            </div>
          </div>

          <div className="item-card">
            <div className="item-card__header">
              <h3 className="item-card__title">Helpdesks</h3>
              <StatusBadge variant="info">Sistema operacional</StatusBadge>
            </div>
            <p className="muted-text">Crie e configure os sistemas que agrupam catálogos e workflows.</p>
            <div className="link-row">
              <LinkButton to="/helpdesks" variant="secondary" size="small">
                Gerenciar Helpdesks
              </LinkButton>
            </div>
          </div>

          <div className="item-card">
            <div className="item-card__header">
              <h3 className="item-card__title">Workflows</h3>
              <StatusBadge variant="success">Versionado</StatusBadge>
            </div>
            <p className="muted-text">Edite rascunhos, publique versões imutáveis e consulte o histórico.</p>
            <div className="link-row">
              <LinkButton to="/workflows" variant="secondary" size="small">
                Abrir workflows
              </LinkButton>
            </div>
          </div>

          <div className="item-card">
            <div className="item-card__header">
              <h3 className="item-card__title">Casos e tarefas</h3>
              <StatusBadge variant="warning">Listagem e abertura</StatusBadge>
            </div>
            <p className="muted-text">
              Abra tickets com workflow publicado. Detalhamento e encaminhamento ainda dependem de
              novos endpoints.
            </p>
            <div className="link-row">
              <LinkButton to="/casos" variant="secondary" size="small">
                Ver casos
              </LinkButton>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Administração" description="Organização, acessos e estrutura de trabalho.">
        <div className="link-row">
          <LinkButton to="/organizacao" variant="secondary">
            Organização
          </LinkButton>
          <LinkButton to="/users" variant="secondary">
            Usuários
          </LinkButton>
          <LinkButton to="/teams" variant="secondary">
            Equipes
          </LinkButton>
          <LinkButton to="/roles" variant="secondary">
            Papéis e permissões
          </LinkButton>
          <LinkButton to="/catalog" variant="secondary">
            Catálogo
          </LinkButton>
        </div>
      </Card>

      <Card
        title="Limites atuais da API"
        description="Funcionalidades ainda não conectadas por ausência de contrato no backend."
      >
        <ul className="check-list check-list--muted">
          <li>Casos: apenas listagem e abertura; não há endpoints de detalhe, edição ou encaminhamento.</li>
          <li>Execução de tarefas e aprovações não possuem endpoints próprios.</li>
          <li>Áreas, SLA, formulários, regras de roteamento, ativos, notificações e auditoria não têm API nesta fase.</li>
          <li>Workflows: versões publicadas são imutáveis e não podem ser editadas diretamente.</li>
        </ul>
      </Card>
    </div>
  );
}
