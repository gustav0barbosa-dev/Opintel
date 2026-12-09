import { useCallback, useEffect, useState } from 'react';
import {
  Card,
  DataTable,
  EmptyState,
  ErrorAlert,
  LinkButton,
  LoadingState,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { operationalSystemService } from '@/shared/services/accessService';
import type { OperationalSystemView } from '@/shared/types';

function statusVariant(status: string) {
  switch (status) {
    case 'Publicado':
      return 'success' as const;
    case 'Validado':
      return 'info' as const;
    case 'Desativado':
      return 'neutral' as const;
    default:
      return 'warning' as const;
  }
}

const columns: DataTableColumn<OperationalSystemView>[] = [
  { key: 'name', header: 'Nome', render: (row) => <span>{row.name}</span> },
  { key: 'code', header: 'Código', render: (row) => <code>{row.code}</code> },
  {
    key: 'status',
    header: 'Status',
    render: (row) => (
      <StatusBadge variant={statusVariant(row.status)}>{row.status}</StatusBadge>
    ),
  },
  {
    key: 'purpose',
    header: 'Finalidade',
    render: (row) => <span>{row.purpose ?? '—'}</span>,
  },
  {
    key: 'actions',
    header: 'Ações',
    align: 'right',
    render: (row) => (
      <LinkButton to={`/helpdesks/${row.id}`} variant="secondary" size="small">
        Configurar
      </LinkButton>
    ),
  },
];

export function HelpdesksPage() {
  useDocumentTitle('Helpdesks');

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

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title="Helpdesks da organização"
        description="Sistemas Helpdesk configurados para a organização ativa."
        actions={
          <LinkButton to="/helpdesks/new" variant="primary">
            Novo Helpdesk
          </LinkButton>
        }
      />

      {error ? (
        <ErrorAlert
          title="Falha ao carregar os Helpdesks"
          error={error}
          onRetry={() => void load()}
        />
      ) : null}

      <Card>
        {helpdesks === null ? (
          <LoadingState message="Carregando Helpdesks..." />
        ) : helpdesks.length === 0 ? (
          <EmptyState
            title="Nenhum Helpdesk cadastrado"
            description="A organização ainda não possui um sistema Helpdesk."
            action={
              <LinkButton to="/helpdesks/new" variant="primary">
                Criar primeiro Helpdesk
              </LinkButton>
            }
          />
        ) : (
          <DataTable
            columns={columns}
            rows={helpdesks}
            getRowId={(row) => row.id}
            caption="Helpdesks da organização"
          />
        )}
      </Card>
    </div>
  );
}
