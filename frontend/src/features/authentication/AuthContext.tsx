import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { http, toApiError } from '@/shared/services/httpClient';
import type {
  AuthContextValue,
  AuthSession,
  LoginCredentials,
  LoginResponse,
} from './types';

const STORAGE_KEY = 'opintel.session';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readStoredSession(): AuthSession | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.user || !parsed.expiresAt) return null;
    if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function storeSession(session: AuthSession | null): void {
  if (!session) {
    window.sessionStorage.removeItem(STORAGE_KEY);
    return;
  }
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

/**
 * Estado de sessão da aplicação.
 *
 * <p>A Fase 0 não implementa autenticação: o provider já sabe receber, guardar,
 * expirar e limpar uma sessão, mas o endpoint {@code POST /auth/login} só será
 * criado na Fase 1. O backend é a autoridade final; esconder um botão no
 * frontend nunca substitui a autorização do servidor.</p>
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(() => readStoredSession());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsSubmitting(true);
    try {
      const response = await http.post<LoginResponse>('/auth/login', credentials);
      const nextSession: AuthSession = {
        user: response.user,
        expiresAt: response.expiresAt,
      };
      storeSession(nextSession);
      setSession(nextSession);
    } catch (cause) {
      throw toApiError(cause);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const logout = useCallback(() => {
    storeSession(null);
    setSession(null);
  }, []);

  const hasPermission = useCallback(
    (permission: string) =>
      Boolean(session?.user.permissions?.includes(permission)),
    [session],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session),
      isSubmitting,
      login,
      logout,
      hasPermission,
    }),
    [session, isSubmitting, login, logout, hasPermission],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return context;
}
