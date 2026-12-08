import {
  Card,
  DataTable,
  EmptyState,
  LinkButton,
  PageHeader,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { useState } from 'react';
import { catalogService } from '@/shared/services/catalogService';

export function CatalogPage() {
  useDocumentTitle('Catálogo de categorias e prioridades');

  const [categories, setCategories] = useState<Array<{id: string; name: string; status: string}>>([]);
  const [priorities, setPriorities] = useState<Array<{id: string; name: string; level: number; status: string}>>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    const [cats, prios] = await Promise.all([
      catalogService.listCategories(),
      catalogService.listPriorities(),
    ]);
    setCategories(cats.map(c => ({
      id: c.id,
      name: c.name,
      status: c.status,
    })));
    setPriorities(prios.map(p => ({
      id: p.id,
      name: p.name,
      level: p.level,
      status: p.status,
    })));
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="page">
        <PageHeader
          eyebrow="Carregando"
          title="Catálogo"
          description="Sincronizando dados da API..."
        />
        <Card>
          <h2>Catálogo</h2>
          <p>Carregando categorias e prioridades...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Configurações"
        title="Catálogo de categorias e prioridades"
        description="Categorias e prioridades configuráveis por organização."
      />

      <Card>
        <EmptyState
          title="Nenhum registro encontrado"
          description="Nenhuma categoria ou prioridade cadastrada na organização ativa."
          action={<LinkButton to="" onClick={load} variant="secondary">Atualizar</LinkButton>}
        >
          <p>Nenhum registro foi encontrado.</p>
        </EmptyState>

        <div className="card-grid">
          <Card title="Categorias">
            <EmptyState
              title="Nenhuma categoria"
              description="Nenhuma categoria cadastrada."
              action={<LinkButton to="" variant="primary" onClick={load}>Criar categoria</LinkButton>}
            >
              {categories.length === 0
                ? <p>Nenhuma categoria cadastrada.</p>
                : (
                    <DataTable
                      columns={[
                        { key: 'name', header: 'Nome', render: (row: {name: string}) => <span>{row.name}</span> },
                        { key: 'status', header: 'Status', render: (row: {status: string}) => <span>{row.status}</span> },
                      ]}
                      rows={categories}
                      getRowId={(row: {id: string}) => row.id}
                      caption="Categorias"
                    />
                  )}
            </EmptyState>
          </Card>

          <Card title="Prioridades">
            <EmptyState
              title="Nenhuma prioridade"
              description="Nenhuma prioridade cadastrada."
              action={<LinkButton to="" variant="primary" onClick={load}>Criar prioridade</LinkButton>}
            >
              {priorities.length === 0
                ? <p>Nenhuma prioridade cadastrada.</p>
                : (
                    <DataTable
                      columns={[
                        { key: 'name', header: 'Nome', render: (row: {name: string}) => <span>{row.name}</span> },
                        { key: 'level', header: 'Nível', render: (row: {level: number}) => <span>{row.level}°</span> },
                        { key: 'status', header: 'Status', render: (row: {status: string}) => <span>{row.status}</span> },
                      ]}
                      rows={priorities}
                      getRowId={(row: {id: string}) => row.id}
                      caption="Prioridades"
                    />
                  )}
            </EmptyState>
          </Card>
        </div>
      </Card>
    </div>
  );
}
