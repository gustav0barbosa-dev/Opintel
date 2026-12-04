# Frontend - OpIntel

Aplicação React + TypeScript + Vite.

## Requisitos

- Node.js 20+
- npm 10+

## Estrutura

```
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
    │   ├── routes/
    │   ├── providers/
    │   └── layouts/
    ├── shared/
    │   ├── components/
    │   ├── hooks/
    │   ├── services/
    │   ├── types/
    │   └── utils/
    └── features/
        ├── authentication/
        ├── organization/
        ├── team-management/
        ├── workflow-management/
        ├── workflow-execution/
        ├── cases/
        ├── tasks/
        ├── approvals/
        ├── notifications/
        ├── audit/
        └── manager-dashboard/
```

## Rodar

```bash
npm install
npm run dev
```

Acesse <http://localhost:5173>. O proxy encaminha `/api` para `http://localhost:8080`.

## Build

```bash
npm run build
```

> Os diretórios em `src/features/` são placeholders da estrutura planejada
> (mantidos com `.gitkeep`). Um diretório vazio não representa um módulo
> implementado; cada feature deve receber código e testes ao ser desenvolvida.

## Convenções

- 2 espaços, aspas simples, ponto e vírgula.
- Componentes em PascalCase; hooks com prefixo `use`.
- Lógica de API em `src/shared/services/`.
