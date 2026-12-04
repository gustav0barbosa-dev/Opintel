# Convenções de Código

## Geral

- Idioma do domínio: inglês para nomes canônicos (`Case`, `Task`, `WorkflowDefinition`) e português para textos de UI.
- Codificação UTF-8, fim de linha LF, indentação conforme `.editorconfig`.
- Sem credenciais ou dados sensíveis no repositório.

## Backend (Java)

- Pacote raiz: `com.opintel`.
- Organização por camada: `domain`, `repository`, `shared`; módulos de API evoluem por feature.
- Entidades JPA herdam de `BaseEntity` quando pertencem a uma organização.
- Campos de estado usam códigos estáveis (`Aberto`, `Em_execução`, `Pending`, ...).
- Não expor entidades JPA diretamente na API; usar DTOs quando os controllers forem implementados.
- Métodos de repositório com consultas derivadas e nomes explícitos.
- Testes em `src/test/java` com perfil `test` e H2 em memória.
- Formatação: 4 espaços para Java.

## Frontend (TypeScript/React)

- Componentes em PascalCase; hooks com prefixo `use`.
- Um diretório por feature em `src/features/`.
- Tipos compartilhados em `src/shared/types/`; tipos específicos na feature.
- Serviços HTTP centralizados em `src/shared/services/`.
- Evitar lógica de negócio duplicada entre componentes; extrair para hooks/serviços.
- Formatação: 2 espaços, aspas simples, ponto e vírgula.
- `npm run build` deve passar sem erros de TypeScript.

## API

- Prefixo `/api/v1`.
- Recursos no plural (`/workflows`, `/tickets`, `/tasks`).
- Erros com corpo padronizado (`code`, `message`, `details`).
- Paginação por `page`, `size` e filtros explícitos.

## Git

- Branches: `feat/`, `fix/`, `docs/`, `chore/`.
- Commits no imperativo: `feat: adiciona publicação de workflow`.
- Pull request pequeno, com descrição do comportamento e evidências de teste.

## Definition of Done

- Código compilando e testes passando.
- Documentação atualizada quando o contrato mudar.
- Sem arquivos vazios ou diretórios duplicados na entrega.
