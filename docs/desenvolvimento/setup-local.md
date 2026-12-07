# Setup Local

## Pré-requisitos

- Java 21+ (o build compila com `release 21`)
- Node.js 20.19+ (ou 22.12+) e npm
- Docker Desktop (opcional, para o PostgreSQL)
- Git

## 1. Banco de dados

Com Docker:

```bash
docker compose -f infrastructure/docker/docker-compose.yml up -d postgres
```

O container usa `opintel` / `opintel` / `opintel`, que já são os padrões do
perfil `dev`. Na primeira subida do backend, o Flyway aplica V1–V3.

Sem Docker, crie um banco PostgreSQL e ajuste `DB_URL`, `DB_USER` e
`DB_PASSWORD`.

## 2. Backend

```bash
cd backend
./mvnw spring-boot:run
```

Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

O perfil `dev` é o padrão. Para outro perfil:

```powershell
$env:SPRING_PROFILES_ACTIVE = "prod"
.\mvnw.cmd spring-boot:run
```

Verificações:

- Health: <http://localhost:8080/api/v1/health>
- Swagger UI (perfil `dev`): <http://localhost:8080/swagger-ui.html>
- Rota protegida deve responder **401**:
  <http://localhost:8080/api/v1/cases>

Build e testes:

```bash
./mvnw verify
```

Os testes usam H2 em modo PostgreSQL e aplicam as mesmas migrações. O H2 2.5
emite um aviso do Flyway por ser mais novo que a versão verificada; as migrações
executam e o Hibernate valida o esquema.

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse <http://localhost:5173>. O proxy do Vite encaminha `/api` para
`http://localhost:8080`.

Build de produção:

```bash
npm run build
```

## 4. Variáveis de ambiente

O Spring Boot **não lê `.env` automaticamente**. Use `.env.example` como
referência e exporte as variáveis no shell, configure a IDE ou use Docker
Compose.

PowerShell:

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/opintel"
$env:DB_USER = "opintel"
$env:DB_PASSWORD = "opintel"
$env:SPRING_PROFILES_ACTIVE = "dev"
```

Bash:

```bash
export DB_URL="jdbc:postgresql://localhost:5432/opintel"
export DB_USER="opintel"
export DB_PASSWORD="opintel"
export SPRING_PROFILES_ACTIVE="dev"
```

Principais variáveis:

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `DB_URL` | `jdbc:postgresql://localhost:5432/opintel` | conexão JDBC |
| `DB_USER` | `opintel` | usuário do banco |
| `DB_PASSWORD` | `opintel` | senha do banco |
| `SERVER_PORT` | `8080` | porta do backend |
| `SPRING_PROFILES_ACTIVE` | `dev` | perfil ativo |
| `FLYWAY_BASELINE_ON_MIGRATE` | `false` | baseline em banco local legado |
| `TIMELINE_SCALE` | `60` | 1s real = 1min simulado |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | origem do frontend |
| `VITE_API_BASE_URL` | `/api/v1` | base da API no frontend |

Referência completa: [configuração](../arquitetura/configuracao.md).

## 5. O que esperar nesta fase

- O frontend abre com o shell e as páginas de visão geral, workflows, casos,
  configurações e login.
- O health check responde `UP`.
- As rotas de negócio ainda não existem; a segurança responde 401 antes de
  qualquer controller.
- **Não há login real.** A tela de login informa que a autenticação entra na
  Fase 1. Não existe usuário/senha de demonstração.

## 6. Problemas comuns

| Sintoma | Causa provável | Ação |
|---------|----------------|------|
| `Connection refused` no backend | PostgreSQL não está rodando | suba o container ou o serviço local |
| `401` em todas as rotas | comportamento esperado | use apenas health/docs até a Fase 1 |
| Frontend não acessa a API | backend parado ou porta divergente | confira `localhost:8080` e o proxy do Vite |
| `Schema-validation` falhou | banco fora das migrações | recrie o banco ou aplique as migrações pendentes |
| Porta 8080/5173 ocupada | outro processo em uso | encerre o processo ou ajuste a porta |

## 7. Estrutura do repositório

```text
OpIntel/
├── backend/          # Spring Boot
├── frontend/         # React + Vite
├── docs/             # documentação oficial
├── infrastructure/   # Docker e banco
├── .github/          # CI
└── .env.example
```

Não crie cópias de `backend/`, `frontend/` ou `docs/` na raiz.
