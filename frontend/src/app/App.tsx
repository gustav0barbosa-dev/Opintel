import { useEffect, useState } from 'react';

type HealthStatus = 'checking' | 'up' | 'down';

interface HealthResponse {
  status: string;
  application: string;
}

const modules = [
  'Autenticação e organizações',
  'Gestão de workflows versionados',
  'Execução de casos e tarefas',
  'Aprovações e dependências externas',
  'Auditoria e eventos de domínio',
  'Dashboards gerenciais',
];

export default function App() {
  const [health, setHealth] = useState<HealthStatus>('checking');

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/v1/health', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.json() as Promise<HealthResponse>;
      })
      .then((data) => setHealth(data.status === 'UP' ? 'up' : 'down'))
      .catch(() => setHealth('down'));

    return () => controller.abort();
  }, []);

  return (
    <main className="app-shell">
      <header className="hero">
        <span className="eyebrow">Plataforma de gestão e inteligência operacional</span>
        <h1>OpIntel</h1>
        <p>
          Núcleo operacional unificado para atendimento, workflows versionados e
          acompanhamento de SLA.
        </p>
        <span className={`status status--${health}`}>
          API: {health === 'checking' ? 'verificando…' : health === 'up' ? 'online' : 'offline'}
        </span>
      </header>

      <section className="card-grid" aria-label="Módulos da plataforma">
        {modules.map((module) => (
          <article className="card" key={module}>
            <h2>{module}</h2>
          </article>
        ))}
      </section>

      <footer className="footer">
        <span>OpIntel V4 · arquitetura modular monólita</span>
        <span>1 segundo real = 1 minuto simulado</span>
      </footer>
    </main>
  );
}
