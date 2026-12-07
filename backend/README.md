# Backend — OpIntel

API Java/Spring Boot da plataforma OpIntel.

## Requisitos

- Java 21+
- PostgreSQL 16 (ou Docker Compose)
- Maven Wrapper incluído no módulo

## Estrutura

```text
backend/
├── .mvn/wrapper/maven-wrapper.properties
├── mvnw
├── mvnw.cmd
├── pom.xml
└── src/
    ├── main/java/com/opintel/
    │   ├── api/              # controllers, DTOs e erros
    │   ├── application/      # serviços e casos de uso
    │   ├── domain/           # entidades e exceções
    │   └── infrastructure/   # persistência e configuração
    ├── main/resources/
    │   ├── application.yml
    │   ├── application-dev.yml
    │   ├── application-prod.yml
    │   ├── application-test.yml
    │   └── db/migration/     # V1, V2, V3
    └── test/java/com/opintel/
```

## Configuração

| Variável | Padrão |
|----------|--------|
| `DB_URL` | `jdbc:postgresql://localhost:5432/opintel` |
| `DB_USER` | `opintel` |
| `DB_PASSWORD` | `opintel` |
| `SERVER_PORT` | `8080` |
| `SPRING_PROFILES_ACTIVE` | `dev` |
| `FLYWAY_BASELINE_ON_MIGRATE` | `false` |
| `TIMELINE_SCALE` | `60` |

O Flyway está sempre habilitado e é a fonte do esquema. O Hibernate usa
`ddl-auto=validate`. `timeline.scale=60` representa 1 segundo real = 1 minuto
simulado.

Referência completa: [`docs/arquitetura/configuracao.md`](../docs/arquitetura/configuracao.md).

## Rodar

```bash
./mvnw spring-boot:run
```

Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

## Testes

Os testes usam o perfil `test` com H2 em modo PostgreSQL e aplicam as mesmas
migrações:

```bash
./mvnw verify
```

## Endpoints

- `GET /api/v1/health` — público.
- Demais rotas — exigem autenticação (401 até a Fase 1).
