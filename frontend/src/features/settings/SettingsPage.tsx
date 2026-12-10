import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Button,
  Card,
  ErrorAlert,
  FormField,
  LoadingState,
  PageHeader,
  Select,
  StatusBadge,
  TextInput,
  useToast,
} from '@/shared/components';
import { useDocumentTitle } from '@/shared/hooks';
import { useAuth } from '@/features/authentication/AuthContext';
import { settingService } from '@/shared/services/accessService';
import type { OrganizationSettingView } from '@/shared/types';
import { env } from '@/shared/utils/env';

export function SettingsPage() {
  useDocumentTitle('Configurações');
  const { showToast } = useToast();
  const { hasPermission } = useAuth();
  const canRead = hasPermission('settings:read');
  const canWrite = hasPermission('settings:write');

  const [settings, setSettings] = useState<OrganizationSettingView[] | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [loadError, setLoadError] = useState<unknown>(null);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(async () => {
    if (!canRead) {
      setSettings([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await settingService.list();
      setSettings(data);
      setDraft(Object.fromEntries(data.map((setting) => [setting.key, setting.value])));
    } catch (cause) {
      setLoadError(cause);
    } finally {
      setIsLoading(false);
    }
  }, [canRead]);

  useEffect(() => {
    void load();
  }, [load]);

  const groups = useMemo(() => {
    const map = new Map<string, OrganizationSettingView[]>();
    for (const setting of settings ?? []) {
      const key = setting.group || 'Geral';
      map.set(key, [...(map.get(key) ?? []), setting]);
    }
    return [...map.entries()];
  }, [settings]);

  const dirty = useMemo(
    () => (settings ?? []).some((setting) => draft[setting.key] !== setting.value),
    [settings, draft],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveError(null);
    setIsSaving(true);
    try {
      const data = await settingService.update({ settings: draft });
      setSettings(data);
      setDraft(Object.fromEntries(data.map((setting) => [setting.key, setting.value])));
      showToast({ title: 'Parâmetros atualizados', variant: 'success' });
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
        title="Configurações"
        description="Parâmetros organizacionais editáveis pelo gestor e informações do ambiente do frontend."
      />

      {!canRead ? (
        <Card title="Parâmetros organizacionais" description="Seu papel não permite consultar os parâmetros.">
          <p className="muted-text">Solicite a permissão settings:read ao gestor da organização.</p>
        </Card>
      ) : null}

      {loadError ? (
        <ErrorAlert
          title="Falha ao carregar os parâmetros"
          error={loadError}
          onRetry={() => void load()}
        />
      ) : null}

      {canRead && settings === null ? (
        <Card>
          <LoadingState message="Carregando parâmetros..." />
        </Card>
      ) : null}

      {canRead && settings !== null ? (
        <form onSubmit={handleSubmit} className="stack">
          {saveError ? (
            <ErrorAlert title="Não foi possível salvar os parâmetros" error={saveError} />
          ) : null}

          {groups.map(([group, items]) => (
            <Card
              key={group}
              title={group}
              description="Valores vazios restauram o padrão do catálogo."
            >
              <div className="form-grid">
                {items.map((setting) => (
                  <FormField
                    key={setting.key}
                    label={setting.label}
                    hint={setting.description}
                  >
                    {setting.type === 'BOOLEAN' ? (
                      <Select
                        options={[
                          { value: 'true', label: 'Sim' },
                          { value: 'false', label: 'Não' },
                        ]}
                        value={draft[setting.key] ?? setting.value}
                        onChange={(event) =>
                          setDraft((current) => ({ ...current, [setting.key]: event.target.value }))
                        }
                        disabled={!canWrite || isSaving}
                      />
                    ) : (
                      <TextInput
                        type={setting.type === 'NUMBER' ? 'number' : 'text'}
                        min={setting.type === 'NUMBER' ? 0 : undefined}
                        value={draft[setting.key] ?? setting.value}
                        onChange={(event) =>
                          setDraft((current) => ({ ...current, [setting.key]: event.target.value }))
                        }
                        maxLength={500}
                        disabled={!canWrite || isSaving}
                      />
                    )}
                  </FormField>
                ))}
              </div>
            </Card>
          ))}

          {canWrite ? (
            <div className="form-actions">
              <Button type="submit" isLoading={isSaving} disabled={!dirty}>
                Salvar parâmetros
              </Button>
              <Button
                variant="secondary"
                type="button"
                disabled={!dirty || isSaving}
                onClick={() =>
                  setDraft(
                    Object.fromEntries((settings ?? []).map((setting) => [setting.key, setting.value])),
                  )
                }
              >
                Descartar
              </Button>
              <Button
                variant="ghost"
                type="button"
                disabled={isSaving}
                onClick={() =>
                  setDraft(
                    Object.fromEntries(
                      (settings ?? []).map((setting) => [setting.key, '']),
                    ),
                  )
                }
              >
                Restaurar padrões
              </Button>
            </div>
          ) : (
            <p className="muted-text">Somente leitura: seu papel não permite alterar os parâmetros.</p>
          )}
        </form>
      ) : null}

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
        title="Configurável pela interface"
        description="Módulos conectados aos endpoints reais da organização ativa."
      >
        <ul className="check-list">
          <li>Organização: dados cadastrais, status e plano.</li>
          <li>Áreas, equipes, membros e hierarquia.</li>
          <li>Usuários, papéis, permissões e associação de membros.</li>
          <li>Módulos disponíveis e parâmetros organizacionais.</li>
          <li>Helpdesks (sistemas operacionais), categorias e prioridades.</li>
          <li>Workflows: rascunho, etapas, transições, publicação e versões.</li>
        </ul>
      </Card>

      <Card title="Regras que valem em todos os ambientes">
        <ul className="check-list">
          <li>Flyway evolui o esquema; Hibernate apenas valida o mapeamento.</li>
          <li>Perfis separados: <code>dev</code>, <code>test</code> e <code>prod</code>.</li>
          <li>Produção não tem valores padrão para credenciais de banco.</li>
          <li>Health e documentação são públicos; o restante exige autenticação.</li>
          <li>Erros seguem um contrato único e não expõem stack trace.</li>
        </ul>
      </Card>

      {isLoading ? <LoadingState message="Atualizando parâmetros..." /> : null}
    </div>
  );
}
