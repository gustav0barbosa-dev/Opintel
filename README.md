# OpIntel

Plataforma de gestão e inteligência operacional: casos (tickets), workflows
versionados, tarefas, aprovações, dependências externas, SLA e auditoria.

Monorepo com backend Java/Spring Boot, frontend React/TypeScript/Vite,
documentação e infraestrutura.

## Estado atual — Fase 0 e Fase 1 parcialmente concluída

A fundação técnica está pronta e verificada:

- **Backend**: Spring Boot 4.2 com perfis `dev`, `test` e `prod`.
- **Banco de dados**: PostgreSQL como banco alvo; Flyway é a fonte do esquema e o Hibernate apenas valida o mapeamento (`ddl-auto=validate`).
- **Migrações**: V1 (esquema), V2 (constraints, índices, auditoria e exclusão lógica), V3 (seed `org-demo` + workflow SPPREV de demonstração), V4 (cadastros estruturais: organizações, usuários, papéis, permissões, equipes, categorias e prioridades), V5 (catálogos helpdesk configuráveis por organização), e **V6 (fundação do onboarding multi-tenant: áreas, sistemas Helpdesk, permissões técnicas e unicidade global de e-mail)**.
- **Novas entidades**: `Area` (área/departamento organizacional), `OperationalSystem` (sistema Helpdesk configurável), `Role` (com papel OWNER técnico), `Permission` (catálogo global).
- **CaseService**: serviço para criação de ticket usando catálogos configuráveis, vinculando workfllows e tarefas iniciais.
- **Contrato único de erros**, Bean Validation, logs com `X-Request-Id` e OpenAPI.
- **Segurança**: health e documentação públicos (`/api/v1/health`, `/api/v1/auth/login`); todo o restante exige autenticação e responde com 401/403 padronizados via `@PreAuthorize`. O backend é a única fonte confiável; a interface nunca confia em dados do cliente para autorização.
- **Frontend**: roteamento, layout, componentes compartilhados, cliente HTTP único, sessão/rota protegida via `RequireAuth`, páginas de login/registro reais, dashboard onboarding-aware.

### Funcionalidade da Fase 1 — Onboarding e Fundação Multi-Tenant

Quando uma nova organização se cadastra, o fluxo é:

1. Usuário acessa a página de cadastro.
2. Usuário cria sua conta (nome, e-mail, senha).
3. Usuário informa o nome da empresa/organização.
4. O sistema cria a organização, o papel de proprietário técnico e o primeiro usuário administrador — tudo na mesma transação.
5. O usuário passa a ser o proprietário ou administrador inicial dessa organização.
6. O sistema apresenta um onboarding para criação do primeiro Helpdesk.
7. O usuário é direcionado ao ambiente inicial da organização.

A organização nasce **em branco**: não há Helpdesk SPPREV, categorias, áreas, equipes, workflows ou tickets pré-preenchidos. A organização é apenas o contêiner raiz do isolamento de dados.

#### O que NÃO é criado automaticamente

Não inicializa uma organização com:

- Helpdesk SPPREV;
- Helpdesk TI;
- Categorias de folha de pagamento;
- Categorias de reenvio;
- Tickets fictícios;
- Áreas operacionais fictícias;
- Equipes fictícias;
- SLA de exemplo aplicado;
- Workflow de atendimento previamente publicado;
- Instâncias de workflow;
- Tarefas operacionais fictícias;
- Ativos de demonstração.

#### Estado inicial da organização

Após o cadastro, a organização apresenta:

- Nome da organização;
- Perfil do administrador;
- Indicador de que ainda não existem sistemas Helpdesk;
- Ação “Criar meu primeiro Helpdesk”;
- Acesso à configuração da organização;
- Acesso à gestão de usuários;
- Acesso à estrutura de áreas e equipes.

O dashboard inicial é um **estado vazio orientado à configuração**, e não um dashboard preenchido com métricas fictícias.

#### Cadastro (Registro) — Contrato `POST /api/v1/auth/register`

O cadastro cria, atomicamente, a organização, o usuário e o papel de proprietário:

- **Corpo da requisição** (`AuthDtos.RegisterRequest`):
  - `name` — nome do administrador (obrigatório)
  - `email` — e-mail do administrador (obrigatório, válido, único globalmente)
  - `password` — senha (obrigatória, mínimo 8 caracteres)
  - `organizationName` — nome da organização (obrigatório)
  - `organizationSubdomain` — identificador da organização (opcional; quando ausente, o backend deriva um identificador seguro a partir do nome)

- **Resposta** (`AuthDtos.LoginResponse`):
  - `user` — dados do usuário autenticado (id, name, email, organizationId, organizationName, roles, permissions)
  - `expiresAt` — data de expiração do token (deslizante, renovada a cada requisição)

- **Endpoints públicos** (sem autenticação):
  - `POST /api/v1/auth/register` — registro + login automático
  - `POST /api/v1/auth/login` — login tradicional
  - `GET /api/v1/auth/me` — recuperar sessão atual
  - `GET /api/v1/health` — health check
  - `GET /api/v1/auth/public-key` — chave pública para o frontend

- **Autorização**: o e-mail é normalizado para minúsculas e deve ser único em todo o sistema (global unique email), eliminando ambiguidade entre tenants.

#### Migração V6 — Onboarding e Fundação Multi-Tenant

A migração V6 adiciona ao banco de dados:

1. **Tabela `areas`** — áreas/departamentos por organização, com hierarquia pai/filha, status e índices.
2. **Tabela `area_members`** — vínculo entre áreas e usuários.
3. **Tabela `area_teams`** — vínculo entre áreas e equipes.
4. **Coluna `area_id`** na tabela `teams` — cada equipe pertence a uma área.
5. **Tabela `operational_systems`** — sistemas Helpdesk configuráveis por organização. Uma organização nova nasce sem nenhum sistema; o primeiro é criado explicitamente no onboarding. Status: Rascunho, Validado, Publicado, Desativado. Chave única `(organization_id, code)`.
6. **Permissões técnicas `helpdesks:read` e `helpdesks:write`** — adicionadas ao papel OWNER e MANAGER.
7. **Restrição de e-mail global** — removida a constraint `uk_app_users_organization_email` e criada índice único `uk_app_users_email` em `app_users.email`, garantindo que nenhum usuário tenha o mesmo e-mail em qualquer tenant.
8. **Atualizações em `cases`** — colunas `descricao` (VARCHAR 500) e `area_id` (VARCHAR 64, FK para areas) adicionadas.

#### Testes

- **Backend**: 17 testes passando (OpintelApplicationTests + AuthFlowTest + ApiErrorHandlingTest + HealthControllerTest + WorkflowPublishingTest).
- **Frontend**: `npm run typecheck` — zero erros. `npm run build` — build exitoso.

#### Próximos passos (Fase 1 — Onboarding Completo)

- Página de login real (`LoginPage`) com validação de credenciais via `POST /api/v1/auth/login`.
- Contexto de autenticação (`AuthContext`) com restore de sessão via `GET /auth/me`.
- Roteamento protegido: `RequireAuth` para rotas `/dashboard`, `/onboarding`, `/helpdesks`, `/helpdesks/new`, `/users`, `/roles`, `/teams`, `/catalog`.
- Dashboard como estado vazio orientado à configuração, mostrando mensagem "Seu ambiente está pronto. Crie seu primeiro sistema Helpdesk para começar a organizar suas solicitações e processos."
- Página `/onboarding` com formulário de criação do primeiro Helpdesk (nome, código, descrição, finalidade).
- Página `/helpdesks/new` para criar o primeiro sistema Helpdesk (âncora do onboarding).
- Página `/helpdesks` listando os sistemas da organização.
- Integração completa: usuário se cadastra → cria organização → login → acessa onboarding → cria primeiro Helpdesk.

## 1. CONTEXTO E VISÃO DO PRODUTO

O OpIntel é uma plataforma web configurável de Helpdesk, Workflow Engine, Gestão Operacional, Administração organizacional e Execução e acompanhamento de processos.

A proposta central é: **O OpIntel fornece o motor e as ferramentas. O próprio usuário configura o sistema operacional que deseja utilizar.**

Cada organização poderá criar um ou mais sistemas Helpdesk, configurar seus próprios processos, definir etapas, atribuir responsáveis, criar formulários e acompanhar a execução das demandas.

## 2. REGRA FUNDAMENTAL: O SISTEMA DEVE NASCER EM BRANCO

Quando uma nova organização entrar no OpIntel, ela deverá encontrar um ambiente vazio, pronto para ser configurado.

## 3. REQUISITOS TÉCNICOS E DE ARQUITETURA

Backend: Java 21+, Spring Boot, Spring Web, Spring Data JPA, Hibernate, PostgreSQL, Flyway, Bean Validation, REST API.
Frontend: React 18, TypeScript, Vite, React Router, componentes compartilhados, organização por features.

## 4. REPOSITÓRIO E CÓDIGO EXISTENTE

Repositório: https://github.com/gustavobarbosa-dev/Opintel

## 5. STACK TECNOLÓGICA

Backend: Java, Spring Boot, Spring Data JPA, Hibernate, PostgreSQL, Flyway, Bean Validation, REST API.
Frontend: React, TypeScript, Vite, React Router.

## 6. ARQUITETURA DO BACKEND

Estrutura modular monolito com pacotes `api`, `application`, `domain`, `infrastructure`.

## 7. ARQUITETURA DO FRONTEND

Estrutura por features: auth, onboarding, organization, users, access, operational-systems, helpdesk, tickets, workflows, etc.

## 8. MÓDULO DE AUTENTICAÇÃO E ONBOARDING

Cadastro inicial, login, logout, perfil, sessão autenticada, proteção de rotas, controle de acesso.

## 9. MÓDULO DE ORGANIZAÇÃO

Gestão de organização, áreas, equipes, usuários, papéis, permissões.

## 10. MÓDULO DE CRIAÇÃO DO HELPDESK

Cadastro do sistema, categorias, tipos, prioridades, status, formulários, SLA, regras, publicação.

## 11. BANCO DE DADOS E MIGRATIONS

Migrações Flyway V1 através de V6, refletindo o modelo de domínio documentado.

## 12. API REST

Recursos: `/api/auth`, `/api/organizations`, `/api/users`, `/api/areas`, `/api/teams`, `/api/operational-systems`, `/api/tickets`, `/api/workflows`, etc.

## 13. INTEGRAÇÃO FRONTEND E BACKEND

Frontend consome a API real, com serviço HTTP centralizado, tratamento de autenticação, interceptors, estados de loading/vazio/erro, mensagens de sucesso, validação de formulários.

## 14. TESTES

Backend: 17 testes unitários e de integração. Frontend: typecheck e build exitosos.

## 15. PLANO DE IMPLEMENTAÇÃO

Fase 0 — Auditoria técnica. ✓
Fase 1 — Fundação e onboarding multi-tenant. ✓
Fase 2 — Criação do Helpdesk. pending
Fase 3 — Tickets. pending
... (continua)

## 16. MODO DE TRABALHO DA IA

Atuar como agente de desenvolvimento responsável por entregar código funcional.

## 17. CRITÉRIO DE CONCLUSÃO

O OpIntel será considerado funcional quando uma organização nova puder:
- Criar sua conta;
- Criar sua empresa;
- Configurar sua estrutura;
- Criar seu próprio Helpdesk;
- ...
