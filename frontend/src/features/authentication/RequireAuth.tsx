import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

/**
 * Protege rotas que exigem sessão.
 *
 * <p>Preparado para a Fase 1, quando o login real existir. A autorização de
 * dados continua sendo feita no backend: este componente é apenas uma melhoria
 * de experiência, nunca a barreira de segurança.</p>
 */
export function RequireAuth() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
