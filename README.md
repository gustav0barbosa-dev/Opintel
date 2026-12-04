# OpIntel

Plataforma de gestão e inteligência operacional: casos (tickets), workflows
versionados, tarefas, aprovações, dependências externas, SLA e auditoria.

Este repositório é um monorepo com backend Java/Spring Boot, frontend
React/TypeScript/Vite, documentação e infraestrutura.

## Estrutura

```
OpIntel/
├── .github/workflows/          # CI do backend e do frontend
├── backend/                    # Spring Boot (Java 21)
│   ├── .mvn/wrapper/
│   ├── mvnw / mvnw.cmd
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/opintel/
│       ├── main/resources/     # application.yml, db/migration
│       └── test/java/com/opintel/
├── frontend/                   # React + TypeScript + Vite
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── src/
│       ├── app/                # App, rotas, providers, layouts
│       ├── shared/             # componentes, hooks, serviços, tipos, utils
│       └── features/           # módulos de negócio
├── docs/                       # documentação oficial
│   ├── arquitetura/
│   ├── requisitos/
│   ├── casos-de-uso/
│   ├── desenvolvimento/
│   ├── prototipo/
│   ├── documentacao/
│   ├── referencias/
│   └── arquivo/                # material histórico (V2/V3)
├── infrastructure/
│   ├── docker/                 # docker-compose e Dockerfile
│   ├── database/postgres/
│   └── ci/github-actions/
├── .env.example
├── .editorconfig
├── .gitignore
└── README.md
```

> **Diretório canônico:** a raiz `OpIntel/` é a única fonte do projeto. A antiga
> pasta interna `opintel/` foi consolidada aqui e removida. Não recrie cópias de
> `backend/`, `frontend/` ou `docs/`.

## Stack

| Camada | Tecnologia |
|--------|------------|
| Backend | Java 21, Spring Boot 4.2, Spring Web MVC, Spring Data JPA, Validation, Flyway |
| Banco | PostgreSQL 16 |
| Frontend | React 18, TypeScript 5, Vite 5 |
| Build | Maven Wrapper, npm |
| Infra | Docker Compose, GitHub Actions |

## Como rodar

### Banco de dados

```bash
docker compose -f infrastructure/docker/docker-compose.yml up -d postgres
```

### Backend

```bash
cd backend
./mvnw spring-boot:run
```

Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Health check: <http://localhost:8080/api/v1/health>

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse <http://localhost:5173>.

## Testes e build

```bash
# Backend
cd backend
./mvnw verify

# Frontend
cd frontend
npm run build
```

## Conceitos canônicos

- **Organization** — tenant; isolamento multiempresa em todas as entidades de negócio.
- **WorkflowDefinition** — definição configurável do fluxo.
- **WorkflowVersion** — versão publicada e imutável; o caso fixa a versão na abertura.
- **WorkflowInstance** — execução de um fluxo para um caso; guarda estado e referências leves.
- **Case** — termo de domínio para o caso; "Ticket" é o nome usado na interface.
- **Task** — trabalho atribuído, persistido e consultado separadamente da instância.
- **Request** — solicitação gerencial (autorização, esclarecimento, escalonamento).

### Invariantes

1. Versão publicada não recebe alteração estrutural.
2. O caso fixa `workflowVersionId` na abertura.
3. A etapa atual é referenciada por `currentStageId` (não por índice).
4. `organizationId` é obrigatório nas entidades de negócio.
5. Transições usam condição estruturada (`FIELD_EQUALS`, etc.).
6. SLA considera apenas tempo ativo (desconta pausas).
7. Eventos de domínio e eventos de auditoria são separados.

## Documentação

- [Índice da documentação](docs/README.md)
- [Arquitetura geral](docs/arquitetura/arquitetura-geral.md)
- [Modelo de dados V4](docs/arquitetura/modelo-de-dados-v4.md)
- [Rotas da API](docs/arquitetura/api/routes.md)
- [Caso de uso SPPREV/SIGEPREV](docs/casos-de-uso/caso-uso-spprev-sigeprev.md)
- [Requisitos](docs/requisitos/requisitos-funcionais.md)
- [Roadmap](docs/desenvolvimento/roadmap.md) e [backlog](docs/desenvolvimento/backlog.md)
- [Setup local](docs/desenvolvimento/setup-local.md)
- [Protótipo V4](docs/prototipo/OpIntel_prototipo_completo.html)

## Estado atual

- Estrutura consolidada na raiz, sem duplicidade de módulos.
- Backend com entidades e repositórios do modelo V4 e health check.
- Frontend com bootstrap React/Vite e tela inicial.
- Documentação de arquitetura, requisitos, casos de uso e desenvolvimento preenchida.
- Infraestrutura Docker e pipelines de CI configurados.

Próximos passos: implementar os serviços de aplicação (workflow, tarefas,
aprovações), controllers REST e testes de integração.
