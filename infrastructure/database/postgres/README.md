# Banco de dados - PostgreSQL

Artefatos de infraestrutura do banco de dados do OpIntel.

- `init.sql`: script executado na primeira inicialização do container PostgreSQL.
- Migrações versionadas da aplicação ficam em `backend/src/main/resources/db/migration/`.

## Subir o banco isoladamente

```bash
docker compose -f infrastructure/docker/docker-compose.yml up -d postgres
```

## Credenciais locais

| Variável | Valor padrão |
|----------|--------------|
| `DB_URL` | `jdbc:postgresql://localhost:5432/opintel` |
| `DB_USER` | `opintel` |
| `DB_PASSWORD` | `opintel` |
