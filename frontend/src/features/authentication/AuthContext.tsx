import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { http, toApiError } from '@/shared/services/httpClient';
import type {
  AuthenticatedUser,
  AuthContextValue,
  AuthSession,
  LoginCredentials,
  LoginResponse,
  RegisterCredentials,
} from './types';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Estado de sessão da aplicação.
 *
 * <p>A sessão real é um cookie HttpOnly mantido pelo backend. O provider
 * restaura o usuário via {@code GET /auth/me} ao carregar a página e nunca
 * confia em dados do cliente para autorização. O backend continua sendo a
 * autoridade final; esconder uma ação na interface é apenas experiência de
 * uso.</p>
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();

    async function restore() {
      try {
        const user = await http.get<AuthenticatedUser>('/auth/me', {
          signal: controller.signal,
        });
        if (mounted.current) {
          setSession({ user });
        }
      } catch {
        // Sem sessão válida: permanece anônimo, sem exibir erro global.
        if (mounted.current) {
          setSession(null);
        }
      } finally {
        if (mounted.current) {
          setIsRestoring(false);
        }
      }
    }

    void restore();
    return () => {
      mounted.current = false;
      controller.abort();
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsSubmitting(true);
    try {
      const response = await http.post<LoginResponse>('/auth/login', credentials);
      setSession({ user: response.user, expiresAt: response.expiresAt });
    } catch (cause) {
      throw toApiError(cause);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const register = useCallback(async (credentials: RegisterCredentials) => {
    setIsSubmitting(true);
    try {
      const response = await http.post<LoginResponse>('/auth/register', credentials);
      setSession({ user: response.user, expiresAt: response.expiresAt });
    } catch (cause) {
      throw toApiError(cause);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await http.post<void>('/auth/logout');
    } catch {
      // O estado local precisa ser limpo mesmo se o servidor já expirou.
    } finally {
      setSession(null);
    }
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
      isRestoring,
      isSubmitting,
      login,
      register,
      logout,
      hasPermission,
    }),
    [session, isRestoring, isSubmitting, login, register, logout, hasPermission],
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
