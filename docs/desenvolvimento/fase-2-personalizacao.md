# Fase 2 (roadmap de 8 fases) — Personalização da organização pelo gestor

Entrega da **Fase 2 — Personalização da organização**. O objetivo foi permitir
que o gestor configure a organização sem alteração de código: estrutura
(áreas e equipes), módulos disponíveis, parâmetros organizacionais e acesso às
funcionalidades por permissão/módulo.

> Este documento complementa o [roadmap legado](roadmap.md). A numeração segue o
> roadmap de 8 fases acordado para a evolução da plataforma.

## Resultado

O gestor passa a controlar, pela interface:

- **Áreas / departamentos** com hierarquia opcional, membros e vínculo com
  equipes.
- **Equipes** vinculadas a uma área, com validação de isolamento por
  organização.
- **Módulos disponíveis** (Helpdesk, Casos, Formulários, Workflows, Catálogo),
  com reflexo imediato no menu e nas rotas.
- **Parâmetros organizacionais** validados por catálogo (fuso, idioma,
  prioridade padrão, SLA, solicitações externas e timeout de sessão).
- **Navegação e telas protegidas** por permissão e por módulo habilitado.

O Helpdesk e o Workflow continuam funcionando isoladamente; nenhuma integração
obrigatória foi introduzida nesta fase.

## Banco de dados

### Migration adicionada

| Migration | Conteúdo |
|---|---|
| `V12__organization_personalization.sql` | Cria `organization_modules` e `organization_settings`, adiciona as permissões `areas:*`, `modules:*` e `settings:*`, concede os novos acessos aos papéis de sistema e aplica a configuração inicial do tenant `org-demo`. |

Observações:

- As tabelas usam `organization_id` e restrição única por organização
  (`module_code` / `setting_key`), preservando o isolamento multiempresa.
- O catálogo de módulos e parâmetros é estável no código; o banco guarda apenas a
  escolha da organização. A ausência de registro usa o padrão do catálogo.
- Organizações novas recebem os módulos padrão no cadastro (`AuthService`), sem
  depender de seed manual.
- A migration funciona em PostgreSQL 15+ e H2 2.5 (modo PostgreSQL).

## Backend

### Entidades e catálogos

- `OrganizationModule` — estado de cada módulo por organização.
- `OrganizationSetting` — valor de cada parâmetro por organização.
- `ModuleCatalog` — catálogo fixo de módulos, grupo, descrição e padrão.
- `SettingCatalog` — catálogo fixo de parâmetros, tipo (`TEXT`, `NUMBER`,
  `BOOLEAN`), valor padrão e grupo.

### Serviços

- `AreaService` — CRUD com isolamento por organização, validação de nome único,
  hierarquia sem ciclos, exigência de área pai com `allowChildren`, membros
  validados e bloqueio de exclusão quando existem sub-áreas ou equipes.
- `OrganizationModuleService` — leitura do catálogo mesclado com o estado salvo,
  atualização parcial e aplicação dos padrões no cadastro da organização.
- `OrganizationSettingService` — leitura com valores padrão e atualização com
  validação de tipo; valor vazio restaura o padrão.
- `TeamService` — passou a resolver e validar `areaId`, expondo `areaId` e
  `areaName` na resposta.
- `AuthService` — cria os módulos padrão ao registrar uma organização.

### Endpoints

| Método | Rota | Permissão | Descrição |
|---|---|---|---|
| `GET` | `/api/v1/areas` | `areas:read` | Lista áreas, hierarquia, membros e equipes. |
| `POST` | `/api/v1/areas` | `areas:write` | Cria área. |
| `PUT` | `/api/v1/areas/{id}` | `areas:write` | Atualiza área. |
| `DELETE` | `/api/v1/areas/{id}` | `areas:write` | Exclui área (lógica). |
| `GET` | `/api/v1/organization/modules` | autenticado | Lista módulos e estado. |
| `PUT` | `/api/v1/organization/modules` | `modules:write` | Atualiza módulos. |
| `GET` | `/api/v1/organization/settings` | `settings:read` | Lista parâmetros. |
| `PUT` | `/api/v1/organization/settings` | `settings:write` | Atualiza parâmetros. |

A leitura de módulos é liberada para qualquer usuário autenticado porque a
navegação depende dela; a alteração continua exigindo `modules:write`.

### Contratos alterados

- `TeamDtos.TeamRequest` aceita `areaId` opcional (validado quando informado;
  equipes legadas sem área continuam válidas).
- `TeamDtos.TeamView` expõe `areaId` e `areaName`.

## Frontend

- **`/areas`** — CRUD de áreas com área pai, permissão de sub-áreas, status e
  seleção de membros.
- **`/modulos`** — habilitação/desabilitação dos módulos por grupo, com reflexo
  imediato na navegação.
- **`/configuracoes`** — parâmetros organizacionais agrupados, com campos
  adequados ao tipo, restauração de padrões e aviso de somente leitura.
- **`/teams`** — coluna de área e seletor de área no formulário.
- **Navegação** — itens filtrados por permissão (`hasPermission`) e por módulo
  habilitado.
- **`RequireAccess`** — bloqueia rotas por permissão/módulo com tela de acesso
  restrito. O backend continua sendo a barreira de segurança.

## Testes

`OrganizationPersonalizationTest` (8 testes):

1. Organização nova nasce com todos os módulos habilitados.
2. Desabilitar módulo persiste e não afeta os demais.
3. Módulo desconhecido retorna `UNKNOWN_MODULE`.
4. Parâmetros podem ser lidos/atualizados e valores inválidos retornam
   `INVALID_SETTING_VALUE`.
5. Valor vazio restaura o padrão do catálogo.
6. Áreas suportam hierarquia, membros, nome único e bloqueio de exclusão do pai.
7. Equipe vincula-se à área, área de outra organização é rejeitada e a exclusão
   da área é bloqueada enquanto houver equipe.
8. Área pai precisa permitir sub-áreas.

Resultado da suíte: **42 testes, 0 falhas, 0 erros**.

## Validação executada

```text
backend:  .\mvnw.cmd clean test   -> 42 testes, BUILD SUCCESS
frontend: npm run build           -> tsc --noEmit + vite build OK
```

## Próximos passos sugeridos

- Fase 3 — formulários dinâmicos e tipos de ticket como experiência completa de
  configuração.
- Evoluir a Fase 2 com escopo por área em casos/tarefas e SLA por área.
- Aplicar os parâmetros organizacionais nas regras de negócio (SLA, prioridade
  padrão) quando os módulos operacionais forem consolidados.
