# Frontend — OpIntel

Aplicação React + TypeScript + Vite. Consome a API do backend por um cliente
HTTP único e segue o contrato de erros definido em `ApiError`.

## Requisitos

- Node.js 20.19+ (ou 22.12+)
- npm 10+

## Rodar

```bash
npm install
npm run dev
```

Acesse <http://localhost:5173>. O proxy do Vite encaminha `/api` para
`http://localhost:8080`.

Build de produção e checagem de tipos:

```bash
npm run build
```

## Estrutura

```text
frontend/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── styles.css
    ├── app/
    │   ├── App.tsx
    │   ├── layouts/          # shell, navegação e acessibilidade
    │   ├── providers/        # ErrorBoundary, toasts e sessão
    │   └── routes/           # definição das rotas
    ├── features/
    │   ├── authentication/   # AuthContext, RequireAuth e LoginPage
    │   ├── cases/            # página de casos (Fase 2)
    │   ├── dashboard/        # visão geral e health check
    │   ├── not-found/
    │   ├── settings/
    │   └── workflow-management/
    └── shared/
        ├── components/       # biblioteca de componentes
        ├── hooks/
        ├── services/         # httpClient e serviços de API
        ├── types/
        └── utils/
```

Os diretórios de features ainda vazios são planejamento. Um `.gitkeep` não
representa módulo implementado.

## Rotas

| Rota | Página | Estado |
|------|--------|--------|
| `/` | Visão geral + health check | disponível |
| `/workflows` | Listagem de workflows | placeholder da Fase 1 |
| `/casos` | Casos e tarefas | placeholder da Fase 2 |
| `/configuracoes` | Parâmetros do ambiente | disponível |
| `/login` | Login | informativo; auth real na Fase 1 |

## Sessão e autorização

- `AuthProvider` gerencia sessão em `sessionStorage`, expiração e permissões.
- `RequireAuth` está pronto para proteger rotas, mas **não há login simulado**.
- O backend é a autoridade: rotas não públicas respondem 401 até a Fase 1.
- O cliente HTTP envia `credentials: 'include'` e trata 401/403 sem esconder
  erros.

## Componentes compartilhados

`Button`, `LinkButton`, `Card`, `PageHeader`, `EmptyState`, `ErrorAlert`,
`LoadingState`, `StatusBadge`, `DataTable`, `Pagination`, `Modal`,
`FormField`, `TextInput`, `Select`, `ToastProvider` e `ErrorBoundary`.
Exportados pelo barrel `src/shared/components/index.ts`.

## Convenções

- 2 espaços, aspas simples, ponto e vírgula.
- Componentes em PascalCase; hooks com prefixo `use`.
- Lógica de API em `src/shared/services/`.
- Páginas não chamam `fetch` diretamente.
- Erros da API são exibidos com `ErrorAlert`/`useToast`, preservando `code` e
  `requestId`.
- Acessibilidade: foco visível, `aria-*`, `sr-only`, skip link e respeito a
  `prefers-reduced-motion`.
