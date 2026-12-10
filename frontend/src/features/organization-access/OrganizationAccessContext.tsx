import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/features/authentication/AuthContext';
import { moduleService } from '@/shared/services/accessService';
import type { OrganizationModuleView } from '@/shared/types';

interface OrganizationAccessValue {
  modules: OrganizationModuleView[] | null;
  isLoading: boolean;
  isModuleEnabled: (code: string) => boolean;
  refresh: () => Promise<void>;
}

const OrganizationAccessContext = createContext<OrganizationAccessValue | undefined>(undefined);

/**
 * Módulos habilitados na organização ativa.
 *
 * <p>A navegação usa os módulos para esconder funcionalidades desligadas pelo
 * gestor. Enquanto a lista não chega, todos os módulos são tratados como
 * habilitados para evitar que a interface "pisque" incompleta. O backend
 * continua sendo a autoridade sobre permissões e dados.</p>
 */
export function OrganizationAccessProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [modules, setModules] = useState<OrganizationModuleView[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!session) {
      setModules(null);
      return;
    }
    setIsLoading(true);
    try {
      const data = await moduleService.list();
      setModules(data);
    } catch {
      // Falha ao carregar módulos não deve impedir o uso da aplicação.
      setModules(null);
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const isModuleEnabled = useCallback(
    (code: string) => {
      if (!modules) return true;
      const module = modules.find((item) => item.code === code);
      return module ? module.enabled : true;
    },
    [modules],
  );

  const value = useMemo<OrganizationAccessValue>(
    () => ({ modules, isLoading, isModuleEnabled, refresh }),
    [modules, isLoading, isModuleEnabled, refresh],
  );

  return (
    <OrganizationAccessContext.Provider value={value}>
      {children}
    </OrganizationAccessContext.Provider>
  );
}

export function useOrganizationAccess(): OrganizationAccessValue {
  const context = useContext(OrganizationAccessContext);
  if (!context) {
    throw new Error('useOrganizationAccess deve ser usado dentro de OrganizationAccessProvider.');
  }
  return context;
}
