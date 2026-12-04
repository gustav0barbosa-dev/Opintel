# Setup Local

## Pré-requisitos

- Java 21+
- Node.js 20+
- Docker Desktop (opcional, para PostgreSQL)
- Git

## 1. Banco de dados

Com Docker:

```bash
docker compose -f infrastructure/docker/docker-compose.yml up -d postgres
```

Sem Docker, crie um banco PostgreSQL local e ajuste `DB_URL`, `DB_USER` e `DB_PASSWORD`.

## 2. Backend

```bash
cd backend
cp ../.env.example ../.env   # Windows: copy ..\.env.example ..\.env
./mvnw spring-boot:run
```

No Windows:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Health check: <http://localhost:8080/api/v1/health>

Build e testes:

```bash
./mvnw verify
```

## 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Acesse <http://localhost:5173>. O proxy do Vite encaminha `/api` para o backend.

Build:

```bash
npm run build
```

## 4. Variáveis de ambiente

Copie `.env.example` para `.env` como referência e exporte as variáveis no shell
(ou configure-as na IDE). O Spring Boot não lê `.env` automaticamente.

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `DB_URL` | `jdbc:postgresql://localhost:5432/opintel` | conexão JDBC |
| `DB_USER` | `opintel` | usuário do banco |
| `DB_PASSWORD` | `opintel` | senha do banco |
| `SERVER_PORT` | `8080` | porta do backend |
| `FLYWAY_ENABLED` | `false` | habilita migrações versionadas |
| `VITE_API_BASE_URL` | `http://localhost:8080` | URL da API no frontend |

## 5. Estrutura do repositório

```
OpIntel/
├── backend/          # Spring Boot
├── frontend/         # React + Vite
├── docs/             # documentação oficial
├── infrastructure/   # Docker e banco
├── .github/          # CI
├── .env.example
├── .editorconfig
├── .gitignore
└── README.md
```

Não criar cópias de `backend/`, `frontend/` ou `docs/` na raiz.
