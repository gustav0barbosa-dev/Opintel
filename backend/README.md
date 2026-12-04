# Backend - OpIntel

API Java/Spring Boot da plataforma OpIntel.

## Requisitos

- Java 21+
- PostgreSQL 16 (ou Docker Compose)
- Maven Wrapper incluído no módulo

## Estrutura

```
backend/
├── .mvn/wrapper/maven-wrapper.properties
├── mvnw
├── mvnw.cmd
├── pom.xml
└── src/
    ├── main/java/com/opintel/
    │   ├── OpintelApplication.java
    │   ├── domain/          # entidades JPA
    │   ├── repository/      # repositórios Spring Data
    │   └── shared/api/      # endpoints compartilhados
    ├── main/resources/
    │   ├── application.yml
    │   └── db/migration/
    └── test/
        ├── java/com/opintel/
        └── resources/application-test.yml
```

## Configuração

Variáveis principais:

| Variável | Padrão |
|----------|--------|
| `DB_URL` | `jdbc:postgresql://localhost:5432/opintel` |
| `DB_USER` | `opintel` |
| `DB_PASSWORD` | `opintel` |
| `SERVER_PORT` | `8080` |
| `FLYWAY_ENABLED` | `false` |

`timeline.scale=60` representa 1 segundo real = 1 minuto simulado.

## Rodar

```bash
./mvnw spring-boot:run
```

Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

## Testes

Os testes usam o perfil `test` com H2 em memória:

```bash
./mvnw verify
```

## Endpoints

- `GET /api/v1/health`
