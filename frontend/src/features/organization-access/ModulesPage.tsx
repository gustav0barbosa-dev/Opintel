import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  ErrorAlert,
  LoadingState,
  PageHeader,
  StatusBadge,
  useToast,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { useAuth } from '@/features/authentication/AuthContext';
import { useOrganizationAccess } from '@/features/organization-access/OrganizationAccessContext';
import { moduleService } from '@/shared/services/accessService';
import type { OrganizationModuleView } from '@/shared/types';

export function ModulesPage() {
  useDocumentTitle('Módulos');
  const { showToast } = useToast();
  const { hasPermission } = useAuth();
  const { refresh } = useOrganizationAccess();
  const canWrite = hasPermission('modules:write');

  const [modules, setModules] = useState<OrganizationModuleView[] | null>(null);
  const [draft, setDraft] = useState<Record<string, boolean>>({});
  const [loadError, setLoadError] = useState<unknown>(null);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await moduleService.list();
      setModules(data);
      setDraft(Object.fromEntries(data.map((module) => [module.code, module.enabled])));
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const groups = useMemo(() => {
    const map = new Map<string, OrganizationModuleView[]>();
    for (const module of modules ?? []) {
      const key = module.group || 'Geral';
      map.set(key, [...(map.get(key) ?? []), module]);
    }
    return [...map.entries()];
  }, [modules]);

  const dirty = useMemo(
    () =>
      (modules ?? []).some((module) => draft[module.code] !== module.enabled),
    [modules, draft],
  );

  async function handleSave() {
    setSaveError(null);
    setIsSaving(true);
    try {
      const data = await moduleService.update({ modules: draft });
      setModules(data);
      setDraft(Object.fromEntries(data.map((module) => [module.code, module.enabled])));
      await refresh();
      showToast({ title: 'Módulos atualizados', variant: 'success' });
    } catch (cause) {
      setSaveError(cause);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="page">
      <PageHeader
        eyebrow="Administração"
        title="Módulos"
        description="Habilite apenas as funcionalidades usadas pela organização. Os módulos desabilitados saem da navegação."
        actions={
          <Button
            onClick={() => void handleSave()}
            isLoading={isSaving}
            disabled={!canWrite || !dirty || isLoading}
          >
            Salvar alterações
          </Button>
        }
      />

      {!canWrite ? (
        <Card title="Somente leitura" description="Seu papel não permite alterar os módulos.">
          <p className="muted-text">Solicite a permissão modules:write ao gestor da organização.</p>
        </Card>
      ) : null}

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar os módulos"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}
      {saveError ? <ErrorAlert title="Não foi possível salvar os módulos" error={saveError} /> : null}

      {modules === null ? (
        <Card>
          <LoadingState message="Carregando módulos..." />
        </Card>
      ) : (
        groups.map(([group, items]) => (
          <Card key={group} title={group} description="Marque os módulos disponíveis para a organização.">
            <div className="checkbox-grid">
              {items.map((module) => (
                <div key={module.code} className="stack">
                  <Checkbox
                    label={module.name}
                    description={module.description}
                    checked={draft[module.code] ?? module.enabled}
                    onChange={() =>
                      setDraft((current) => ({
                        ...current,
                        [module.code]: !(current[module.code] ?? module.enabled),
                      }))
                    }
                    disabled={!canWrite || isSaving}
                  />
                  <StatusBadge variant={draft[module.code] ?? module.enabled ? 'success' : 'neutral'}>
                    {draft[module.code] ?? module.enabled ? 'Habilitado' : 'Desabilitado'}
                  </StatusBadge>
                </div>
              ))}
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
