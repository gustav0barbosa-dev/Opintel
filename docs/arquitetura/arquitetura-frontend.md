# Arquitetura do Frontend

## Stack

- React 18
- TypeScript 5
- Vite 5
- CSS puro (sem framework de UI no bootstrap)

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
    ├── features/
    │   ├── authentication/
    │   ├── organization/
    │   ├── team-management/
    │   ├── workflow-management/
    │   ├── workflow-execution/
    │   ├── cases/
    │   ├── tasks/
    │   ├── approvals/
    │   ├── notifications/
    │   ├── audit/
    │   └── manager-dashboard/
    ├── assets/
    ├── styles/
    └── types/
```

## Organização por feature

Cada feature deve concentrar seus componentes, hooks e serviços:

```
features/<feature>/
├── components/
├── hooks/
├── services/
└── types.ts
```

O diretório `shared/` recebe apenas o que é realmente reutilizado entre features.

## Integração com a API

- O proxy do Vite encaminha `/api` para `http://localhost:8080`.
- Serviços HTTP ficam em `src/shared/services/`.
- Contratos de tipos ficam em `src/shared/types/` ou na própria feature.
- A URL base pode ser configurada por `VITE_API_BASE_URL`.

## Comandos

```bash
cd frontend
npm install
npm run dev
npm run build
```
