import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingState } from '@/shared/components';
import { useAuth } from './AuthContext';

/**
 * Protege rotas que exigem sessão.
 *
 * <p>Enquanto a sessão é restaurada via {@code /auth/me}, a navegação espera
 * para não redirecionar um usuário autenticado para o login. A autorização de
 * dados continua sendo feita no backend: este componente é apenas uma melhoria
 * de experiência, nunca a barreira de segurança.</p>
 */
export function RequireAuth() {
  const { isAuthenticated, isRestoring } = useAuth();
  const location = useLocation();

  if (isRestoring) {
    return <LoadingState message="Verificando sessão..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
