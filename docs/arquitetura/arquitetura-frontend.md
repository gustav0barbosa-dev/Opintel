# Arquitetura do Frontend

## Stack

- React 18
- TypeScript 7
- Vite 8
- React Router 7
- CSS puro, com tokens e componentes próprios (sem framework de UI)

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
    ├── styles.css            # tokens, layout e componentes
    ├── app/
    │   ├── App.tsx
    │   ├── layouts/          # shell, navegação e acessibilidade
    │   ├── providers/        # ErrorBoundary, toasts e sessão
    │   └── routes/           # definição das rotas
    ├── features/
    │   ├── authentication/   # AuthContext, RequireAuth, LoginPage
    │   ├── dashboard/        # visão geral e health check
    │   ├── workflow-management/
    │   ├── cases/
    │   ├── settings/
    │   └── not-found/
    └── shared/
        ├── components/       # biblioteca compartilhada
        ├── hooks/
        ├── services/         # httpClient e serviços de API
        ├── types/
        └── utils/
```

## Organização por feature

Cada feature concentra seus componentes, hooks e serviços:

```text
features/<feature>/
├── components/
├── hooks/
├── services/
└── types.ts
```

`shared/` recebe apenas o que é realmente reutilizado entre features. Features
ainda vazias usam `.gitkeep` e não representam módulo implementado.

## Rotas

| Rota | Conteúdo |
|------|----------|
| `/` | visão geral e verificação do health check |
| `/workflows` | placeholder da configuração de workflows (Fase 1) |
| `/casos` | placeholder da execução de casos (Fase 2) |
| `/configuracoes` | parâmetros do ambiente |
| `/login` | informativo; autenticação real na Fase 1 |
| `*` | página 404 |

## Integração com a API

- `src/shared/services/httpClient.ts` é o único ponto de acesso HTTP.
- O proxy do Vite encaminha `/api` para `http://localhost:8080`.
- `VITE_API_BASE_URL` permite usar uma URL absoluta quando necessário.
- Erros são normalizados em `ApiError` com `status`, `code`, `fieldErrors` e
  `requestId`; a UI não depende do texto da mensagem.
- DTOs e contratos ficam em `src/shared/types/` ou na própria feature.

## Sessão e autorização

- `AuthProvider` mantém a sessão em `sessionStorage`, valida expiração e expõe
  `hasPermission`.
- `RequireAuth` está pronto para proteger rotas na Fase 1.
- **Não existe autenticação simulada.** O backend responde 401 até o login real
  existir.
- A autorização é aplicada no backend; a UI é conveniência.

## Componentes e acessibilidade

Biblioteca em `shared/components` (exportada pelo barrel `index.ts`): botões,
links-botão, cards, cabeçalho de página, tabela, paginação, modal, formulários,
alertas, loading, badges, toasts e error boundary.

Práticas adotadas:

- foco visível em todos os controles;
- `aria-*`, `sr-only`, skip link e navegação por teclado;
- diálogo nativo (`<dialog>`) com fechamento por teclado;
- `prefers-reduced-motion` respeitado;
- layout responsivo com menu lateral em telas pequenas.

## Comandos

```bash
cd frontend
npm install
npm run dev
npm run build
```
