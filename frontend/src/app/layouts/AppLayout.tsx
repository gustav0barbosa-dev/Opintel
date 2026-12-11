import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/authentication/AuthContext';
import {
  OrganizationAccessProvider,
  useOrganizationAccess,
} from '@/features/organization-access/OrganizationAccessContext';
import { classNames } from '@/shared/utils/classNames';

interface NavigationItem {
  to: string;
  label: string;
  end?: boolean;
  permission?: string;
  module?: string;
}

interface NavigationGroup {
  label: string;
  items: NavigationItem[];
}

const navigation: NavigationGroup[] = [
  {
    label: 'Operação',
    items: [
      { to: '/', label: 'Visão geral', end: true },
      { to: '/onboarding', label: 'Onboarding' },
      { to: '/casos', label: 'Casos', module: 'CASES', permission: 'cases:read' },
      { to: '/tasks', label: 'Tarefas', permission: 'tasks:read' },
    ],
  },
  {
    label: 'Configuração',
    items: [
      { to: '/formularios', label: 'Formulários', module: 'FORMS', permission: 'forms:read' },
      { to: '/tipos-de-ticket', label: 'Tipos de ticket', module: 'TICKET_TYPES', permission: 'ticket-types:read' },
      { to: '/workflows', label: 'Workflows', module: 'WORKFLOW', permission: 'workflows:read' },
      { to: '/helpdesks', label: 'Helpdesks', module: 'HELPDESK', permission: 'helpdesks:read' },
      { to: '/catalog', label: 'Catálogo', module: 'CATALOG', permission: 'catalogs:read' },
    ],
  },
  {
    label: 'Administração',
    items: [
      { to: '/organizacao', label: 'Organização', permission: 'organization:read' },
      { to: '/areas', label: 'Áreas', permission: 'areas:read' },
      { to: '/users', label: 'Usuários', permission: 'users:read' },
      { to: '/teams', label: 'Equipes', permission: 'teams:read' },
      { to: '/roles', label: 'Papéis e permissões', permission: 'roles:read' },
      { to: '/modulos', label: 'Módulos', permission: 'modules:read' },
    ],
  },
  {
    label: 'Sistema',
    items: [{ to: '/configuracoes', label: 'Configurações' }],
  },
];

/**
 * Estrutura visual autenticada.
 *
 * <p>O provider de módulos envolve a navegação e o conteúdo para que tanto o
 * menu quanto as rotas usem a mesma lista de módulos habilitados.</p>
 */
export function AppLayout() {
  return (
    <OrganizationAccessProvider>
      <AppShell />
    </OrganizationAccessProvider>
  );
}

function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { session, logout, hasPermission } = useAuth();
  const { isModuleEnabled } = useOrganizationAccess();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const visibleNavigation = useMemo(
    () =>
      navigation
        .map((group) => ({
          ...group,
          items: group.items.filter(
            (item) =>
              (!item.permission || hasPermission(item.permission)) &&
              (!item.module || isModuleEnabled(item.module)),
          ),
        }))
        .filter((group) => group.items.length > 0),
    [hasPermission, isModuleEnabled],
  );

  return (
    <div className="app-shell">
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>

      <header className="app-header">
        <button
          type="button"
          className="icon-button menu-button"
          aria-expanded={menuOpen}
          aria-controls="navegacao-principal"
          onClick={() => setMenuOpen((current) => !current)}
        >
          <span className="icon-button__bars" aria-hidden="true" />
          <span className="sr-only">{menuOpen ? 'Fechar menu' : 'Abrir menu'}</span>
        </button>

        <Link className="brand" to="/">
          <span className="brand__mark" aria-hidden="true">
            Oi
          </span>
          <span>
            <strong>OpIntel</strong>
            <small>Inteligência operacional</small>
          </span>
        </Link>

        <div className="app-header__actions">
          <span className="environment-pill" title="Ambiente de execução do frontend">
            {import.meta.env.MODE}
          </span>
          {session ? (
            <div className="session-summary">
              <span className="session-summary__name">{session.user.name}</span>
              <span className="session-summary__org">{session.user.organizationName}</span>
              <button type="button" className="button button--ghost button--small" onClick={() => void logout()}>
                Sair
              </button>
            </div>
          ) : (
            <Link className="button button--secondary button--small" to="/login">
              Entrar
            </Link>
          )}
        </div>
      </header>

      <div className="app-body">
        <aside
          id="navegacao-principal"
          className={classNames('app-sidebar', menuOpen && 'app-sidebar--open')}
          aria-label="Navegação principal"
        >
          <nav>
            {visibleNavigation.map((group) => (
              <div key={group.label} className="nav-group">
                <span className="nav-group__title">{group.label}</span>
                <ul className="nav-list">
                  {group.items.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                          classNames('nav-link', isActive && 'nav-link--active')
                        }
                      >
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="sidebar-note">
            <strong>Plataforma configurável</strong>
            <p>
              Organize áreas, equipes, módulos e parâmetros da sua organização. O isolamento
              entre organizações é garantido pelo backend.
            </p>
          </div>
        </aside>

        {menuOpen ? (
          <button
            type="button"
            className="sidebar-backdrop"
            aria-label="Fechar menu de navegação"
            onClick={() => setMenuOpen(false)}
          />
        ) : null}

        <main id="conteudo" className="app-content" tabIndex={-1}>
          <Outlet />
        </main>
      </div>

      <footer className="app-footer">
        <span>OpIntel V4 · arquitetura modular monólita</span>
        <span>1 segundo real = 1 minuto simulado</span>
      </footer>
    </div>
  );
}
