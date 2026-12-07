# OpIntel

Plataforma de gestão e inteligência operacional: casos (tickets), workflows
versionados, tarefas, aprovações, dependências externas, SLA e auditoria.

Monorepo com backend Java/Spring Boot, frontend React/TypeScript/Vite,
documentação e infraestrutura.

## Estado atual — Fase 0 concluída

A fundação técnica está pronta e verificada:

- Backend Spring Boot 4.2 com perfis `dev`, `test` e `prod`.
- PostgreSQL como banco alvo; Flyway é a fonte do esquema e o Hibernate apenas
  valida o mapeamento (`ddl-auto=validate`).
- Migrações V1 (esquema), V2 (constraints, índices, auditoria e exclusão lógica)
  e V3 (seed `org-demo` + workflow SPPREV de demonstração).
- Contrato único de erros, Bean Validation, logs com `X-Request-Id` e OpenAPI.
- Segurança base: health e documentação públicos; todo o restante exige
  autenticação e responde com 401/403 padronizados.
- Frontend com roteamento, layout responsivo, componentes compartilhados,
  cliente HTTP único e sessão/rota protegida preparadas.

**Ainda não existe:** login real, usuários, papéis, permissões, CRUD de
workflows, motor de execução ou telas de negócio com dados reais. Esses itens
pertencem à Fase 1 e seguintes — ver [roadmap](docs/desenvolvimento/roadmap.md).

## Estrutura

```text
OpIntel/
├── .github/workflows/          # CI do backend e do frontend
├── backend/                    # Spring Boot (Java 21)
│   ├── mvnw / mvnw.cmd
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/opintel/
│       │   ├── api/            # controllers, DTOs e tratamento de erro
│       │   ├── application/    # serviços e casos de uso
│       │   ├── domain/         # entidades e exceções de domínio
│       │   └── infrastructure/ # persistência e configuração
│       ├── main/resources/     # application*.yml e db/migration
│       └── test/java/com/opintel/
├── frontend/                   # React + TypeScript + Vite
│   └── src/
│       ├── app/                # App, rotas, providers e layout
│       ├── shared/             # componentes, hooks, serviços, tipos e utils
│       └── features/           # módulos de negócio
├── docs/                       # documentação oficial
├── infrastructure/             # Docker e banco
├── .env.example
├── .gitignore
└── README.md
```

> **Diretório canônico:** a raiz `OpIntel/` é a única fonte do projeto. A antiga
> pasta interna `opintel/` foi consolidada aqui e removida. Não recrie cópias de
> `backend/`, `frontend/` ou `docs/`.

## Stack

| Camada | Tecnologia |
|--------|------------|
| Backend | Java 21, Spring Boot 4.2, Spring Web MVC, Spring Data JPA, Bean Validation, Spring Security, Flyway |
| Banco | PostgreSQL 16 (H2 em modo PostgreSQL nos testes) |
| Frontend | React 18, TypeScript 7, Vite 8, React Router 7 |
| Build | Maven Wrapper, npm |
| Infra | Docker Compose, GitHub Actions |

## Como rodar

### Banco de dados

```bash
docker compose -f infrastructure/docker/docker-compose.yml up -d postgres
```

O Flyway aplica as migrações na primeira inicialização do backend.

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
Swagger UI: <http://localhost:8080/swagger-ui.html> (habilitado no perfil `dev`)

Configuração por variáveis de ambiente: veja [`.env.example`](.env.example) e
[setup local](docs/desenvolvimento/setup-local.md). O Spring Boot não lê `.env`
automaticamente; exporte as variáveis no shell ou configure a IDE.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse <http://localhost:5173>. O proxy do Vite encaminha `/api` para
`http://localhost:8080`.

## Testes e build

```bash
# Backend — 9 testes; Flyway aplica V1–V3 no H2 e o Hibernate valida
cd backend
./mvnw verify

# Frontend — checagem de tipos + build de produção
cd frontend
npm run build
```

## Segurança

- `/api/v1/health`, `/actuator/health`, `/v3/api-docs/**`, `/swagger-ui/**` são
  públicos.
- Qualquer outra rota exige autenticação e retorna o contrato `ApiError`.
- A autorização é responsabilidade do backend. Esconder um botão na interface
  não substitui a verificação no servidor.
- Todos os dados de negócio carregam `organizationId`; o isolamento por
  organização será aplicado nas consultas a partir da Fase 1.

## Conceitos canônicos

- **Organization** — tenant; isolamento multiempresa em todas as entidades de
  negócio.
- **WorkflowDefinition** — definição configurável do fluxo.
- **WorkflowVersion** — versão publicada e imutável; o caso fixa a versão na
  abertura.
- **WorkflowInstance** — execução de um fluxo para um caso; guarda estado e
  referências leves.
- **Case** — termo de domínio para o caso; "Ticket" é o nome usado na interface.
- **Task** — trabalho atribuído, persistido e consultado separadamente da
  instância.
- **Request** — solicitação gerencial (autorização, esclarecimento,
  escalonamento).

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
- [Arquitetura do backend](docs/arquitetura/arquitetura-backend.md)
- [Arquitetura do frontend](docs/arquitetura/arquitetura-frontend.md)
- [Modelo de dados V4](docs/arquitetura/modelo-de-dados-v4.md)
- [Rotas da API](docs/arquitetura/api/routes.md)
- [Configuração](docs/arquitetura/configuracao.md)
- [Caso de uso SPPREV/SIGEPREV](docs/casos-de-uso/caso-uso-spprev-sigeprev.md)
- [Requisitos](docs/requisitos/requisitos-funcionais.md)
- [Roadmap](docs/desenvolvimento/roadmap.md) e [backlog](docs/desenvolvimento/backlog.md)
- [Setup local](docs/desenvolvimento/setup-local.md)
- [Protótipo V4](docs/prototipo/OpIntel_prototipo_completo.html)
