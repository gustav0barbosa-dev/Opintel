# Convenções de Código

## Geral

- Idioma do domínio: inglês para nomes canônicos (`Case`, `Task`,
  `WorkflowDefinition`) e português para textos de UI.
- Codificação UTF-8, fim de linha LF, indentação conforme `.editorconfig`.
- Sem credenciais ou dados sensíveis no repositório.

## Backend (Java)

- Pacote raiz: `com.opintel`.
- Organização por camada:
  - `api` — controllers, DTOs e tratamento de erro;
  - `application` — serviços e casos de uso;
  - `domain` — entidades e exceções;
  - `infrastructure` — persistência e configuração.
- Entidades JPA de negócio herdam de `BaseEntity`; `Organization` é a raiz do
  tenant.
- Campos de estado usam códigos estáveis (`Aberto`, `Em_execução`, `Pending`...).
- Não expor entidades JPA diretamente na API; usar DTOs em `api/dto`.
- Serviços de escrita usam `@Transactional`; consultas usam
  `@Transactional(readOnly = true)`.
- Repositórios ficam em `infrastructure/persistence`, com consultas derivadas e
  nomes explícitos.
- Testes em `src/test/java` com perfil `test` e H2 em modo PostgreSQL.
- Formatação: 4 espaços para Java.

## Banco de dados

- Flyway é a única fonte de evolução do esquema.
- Toda alteração estrutural entra em uma nova migração; migrações aplicadas não
  são editadas.
- Hibernate usa `ddl-auto=validate`.
- Entidades de negócio têm `organization_id`, campos de auditoria e
  `deleted_at` para exclusão lógica.
- Índices e constraints devem acompanhar a migração que cria a coluna.

## Frontend (TypeScript/React)

- Componentes em PascalCase; hooks com prefixo `use`.
- Um diretório por feature em `src/features/`.
- Tipos compartilhados em `src/shared/types/`; tipos específicos na feature.
- Serviços HTTP centralizados em `src/shared/services/`; páginas não chamam
  `fetch` diretamente.
- Componentes reutilizáveis em `src/shared/components/`, exportados pelo barrel.
- Evitar lógica de negócio duplicada; extrair para hooks/serviços.
- Formatação: 2 espaços, aspas simples, ponto e vírgula.
- `npm run build` deve passar sem erros de TypeScript.

## API

- Prefixo `/api/v1`.
- Recursos no plural (`/workflows`, `/cases`, `/tasks`).
- Erros seguem o contrato `ApiError`: `timestamp`, `status`, `error`, `code`,
  `message`, `path` e `fieldErrors`.
- Paginação por `page`, `size` e filtros explícitos.
- Autorização verificada no backend; a UI nunca é a barreira de segurança.

## Git

- Branches: `feat/`, `fix/`, `docs/`, `chore/`.
- Commits no imperativo: `feat: adiciona publicação de workflow`.
- Pull request pequeno, com descrição do comportamento e evidências de teste.

## Definition of Done

- Código compilando e testes passando.
- Migração criada quando o esquema mudar.
- Documentação atualizada quando o contrato mudar.
- Sem arquivos vazios ou diretórios duplicados na entrega.
