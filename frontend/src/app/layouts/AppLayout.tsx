import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/authentication/AuthContext';
import { classNames } from '@/shared/utils/classNames';

const navigation = [
  {
    label: 'Operação',
    items: [
      { to: '/', label: 'Visão geral', end: true },
      { to: '/onboarding', label: 'Onboarding', end: false },
      { to: '/casos', label: 'Casos e tarefas', end: false },
    ],
  },
  {
    label: 'Configuração',
    items: [
      { to: '/formularios', label: 'Formulários', end: false },
      { to: '/workflows', label: 'Workflows', end: false },
      { to: '/helpdesks', label: 'Helpdesks', end: false },
      { to: '/catalog', label: 'Catálogo', end: false },
    ],
  },
  {
    label: 'Administração',
    items: [
      { to: '/organizacao', label: 'Organização', end: false },
      { to: '/users', label: 'Usuários', end: false },
      { to: '/teams', label: 'Equipes', end: false },
      { to: '/roles', label: 'Papéis e permissões', end: false },
    ],
  },
  {
    label: 'Sistema',
    items: [{ to: '/configuracoes', label: 'Configurações', end: false }],
  },
];

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { session, logout } = useAuth();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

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
            {navigation.map((group) => (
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
              Organize Helpdesks, catálogos, equipes e workflows da sua organização. O isolamento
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
