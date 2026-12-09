# OpIntel

Plataforma de gestão e inteligência operacional: casos (tickets), workflows
versionados, tarefas, aprovações, dependências externas, SLA e auditoria.

Monorepo com backend Java/Spring Boot, frontend React/TypeScript/Vite,
documentação e infraestrutura.

## Estado atual — Fases 0, 1 e 2 consolidadas e fluxo multi-tenant conectado

A fundação técnica está pronta e verificada:

- **Backend**: Spring Boot 4.2 com perfis `dev`, `test` e `prod`.
- **Banco de dados**: PostgreSQL como banco alvo; Flyway é a fonte do esquema e o Hibernate apenas valida o mapeamento (`ddl-auto=validate`).
- **Migrações**: V1 (esquema), V2 (constraints, índices, auditoria e exclusão lógica), V3 (seed `org-demo` + workflow SPPREV de demonstração), V4 (cadastros estruturais: organizações, usuários, papéis, permissões, equipes, categorias e prioridades), V5 (catálogos helpdesk configuráveis por organização), V6 (fundação do onboarding multi-tenant: áreas, sistemas Helpdesk, permissões técnicas e unicidade global de e-mail) e **V7 (vínculo Helpdesk ↔ workflow ↔ ticket e permissões `cases:read`/`cases:write`)**.
- **Novas entidades**: `Area` (área/departamento organizacional), `OperationalSystem` (sistema Helpdesk configurável), `Role` (com papel OWNER técnico), `Permission` (catálogo global).
- **CaseService**: abertura de tickets resolvida pela sessão, com Helpdesk e workflow validados na organização autenticada e versão publicada congelada no caso. Não há organização nem workflow de demonstração embutidos.
- **Contrato único de erros**, Bean Validation, logs com `X-Request-Id` e OpenAPI.
- **Segurança**: health, login e cadastro são públicos (`/api/v1/health`, `/api/v1/auth/login`, `/api/v1/auth/register`); todo o restante exige autenticação e responde com 401/403 padronizados via `@PreAuthorize`. O backend é a única fonte confiável; a interface nunca confia em dados do cliente para autorização.
- **Frontend**: roteamento, layout, componentes compartilhados, cliente HTTP único com cookie de sessão, login e cadastro reais, rotas protegidas por `RequireAuth`, onboarding, listagem/edição de Helpdesks e abertura de tickets.

### Credenciais e configuração de banco

Nenhuma credencial é versionada. O perfil `dev` usa apenas padrões locais não sensíveis (`localhost:5432/opintel`, usuário `postgres`, senha vazia) e o perfil `prod` falha rápido sem as variáveis:

```bash
# backend/.env ou variáveis do processo
DB_URL=jdbc:postgresql://localhost:5432/opintel
DB_USERNAME=postgres
DB_PASSWORD=sua-senha-local
```

> **Atenção:** uma senha de banco local foi removida do código, mas pode
> permanecer no histórico do Git. Se ela já foi usada em algum banco real,
> rotacione a credencial e, se necessário, reescreva o histórico
> (`git filter-repo`) antes de publicar o repositório.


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
  - `GET /api/v1/health` — health check

- **Sessão**:
  - `GET /api/v1/auth/me` — recuperar a sessão atual (exige cookie válido)
  - `POST /api/v1/auth/logout` — encerrar a sessão

- **Autorização**: o e-mail é normalizado para minúsculas e deve ser único em todo o sistema (global unique email), eliminando ambiguidade entre tenants.

#### Migração V6 — Onboarding e Fundação Multi-Tenant

A migração V6 adiciona ao banco de dados:

1. **Tabela `areas`** — áreas/departamentos por organização, com hierarquia pai/filha, status e índices.
2. **Tabela `area_members`** — vínculo entre áreas e usuários.
3. **Tabela `area_teams`** — vínculo entre áreas e equipes.
4. **Coluna `area_id`** na tabela `teams` — cada equipe pertence a uma área.
5. **Tabela `operational_systems`** — sistemas Helpdesk configuráveis por organização. Uma organização nova nasce sem nenhum sistema; o primeiro é criado explicitamente no onboarding. Status: Rascunho, Validado, Publicado, Desativado. Chave única `(organization_id, code)`.
6. **Permissões técnicas `helpdesks:read` e `helpdesks:write`** — adicionadas ao papel OWNER e MANAGER.
7. **Restrição de e-mail global** — removida a constraint `uk_app_users_organization_email` e criado índice único `uk_app_users_email` em `app_users.email`, garantindo que nenhum usuário tenha o mesmo e-mail em qualquer tenant.
8. **Atualizações em `cases`** — colunas `descricao` (VARCHAR 500) e `area_id` (VARCHAR 64, FK para areas) adicionadas.

#### Testes

- **Backend**: 20 testes passando (OpintelApplicationTests + AuthFlowTest + ApiErrorHandlingTest + HealthControllerTest + WorkflowPublishingTest + TenantTicketFlowTest).
- **Frontend**: `npm run typecheck` — zero erros. `npm run build` — build exitoso.

#### Funcionalidade da Fase 2 — Criação e Configuração do Helpdesk

A Fase 2 estende o onboarding permitindo que cada organização configure seu próprio sistema operacional:

- **Página `/onboarding`**: identifica se a organização já possui Helpdesk e exibe o CTA "Criar primeiro Helpdesk", usando o cliente HTTP com sessão por cookie.
- **Página `/helpdesks`**: lista os Helpdesks pertencentes à organização autenticada.
- **Página `/helpdesks/new`**: formulário de criação do primeiro sistema operacional.
- **Página `/helpdesks/:id`**: formulário de configuração do Helpdesk em modo edição, com `PUT /api/v1/operational-systems/{id}`.
- **Estados do Helpdesk**: Rascunho (editável), Validado (consultável), Publicado (operacional), Desativado (fora de operação). O backend recusa validar/publicar um Helpdesk sem finalidade preenchida (`HELPDESK_INCOMPLETE`).
- **Formulário**: nome (obrigatório), código (obrigatório, minúsculo, com hífen), descrição, finalidade e status (status fixo em Rascunho na criação).
- **Integração completa**: usuário se cadastra → entra no OpIntel → vê onboarding → cria o primeiro Helpdesk via `/helpdesks/new` → persiste no PostgreSQL → visualiza e edita a configuração → outro tenant não consulta/modifica.
- **Tickets**: `POST /api/v1/cases` abre um ticket em um Helpdesk da organização, exige workflow com versão publicada na mesma organização e grava `operational_system_id` no caso. A página `/casos` lista e abre tickets quando há Helpdesk e workflow publicado.

### Critério de Conclusão da Fase 2

A fase estará concluída quando for possível executar este cenário de ponta a ponta:

- Um usuário cria sua conta e sua organização.
- O usuário entra no OpIntel.
- O dashboard identifica que ainda não existe Helpdesk.
- O usuário cria seu primeiro Helpdesk.
- O Helpdesk é persistido no PostgreSQL e vinculado à organização.
- O usuário consegue visualizar e acessar sua configuração.
- Outro usuário de outra organização não consegue consultar ou modificar esse Helpdesk.

### Próximos passos (Fase 3)

- Editor visual de workflows na interface (o backend já cria, versiona e publica)
- Catálogos de tipos, categorias, prioridades e status na interface
- Formulários dinâmicos, SLA e regras de roteamento
- Execução de tarefas, encaminhamento, aprovações e histórico operacional

---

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

Migrações Flyway V1 através de V7, refletindo o modelo de domínio documentado.

## 12. API REST

Recursos: `/api/auth`, `/api/organizations`, `/api/users`, `/api/areas`, `/api/teams`, `/api/operational-systems`, `/api/tickets`, `/api/workflows`, etc.

## 13. INTEGRAÇÃO FRONTEND E BACKEND

Frontend consome a API real, com serviço HTTP centralizado, tratamento de autenticação, interceptors, estados de loading/vazio/erro, mensagens de sucesso, validação de formulários.

## 14. TESTES

Backend: 20 testes unitários e de integração. Frontend: typecheck e build exitosos.

## 15. PLANO DE IMPLEMENTAÇÃO

Fase 0 — Auditoria técnica. ✓
Fase 1 — Fundação e onboarding multi-tenant. ✓
Fase 2 — Criação do Helpdesk. ✓ (concluído)
Fase 3 — Tickets e editor visual de workflows. Em andamento (API de tickets e vínculo multi-tenant concluídos).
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

## 18. CRITÉRIO DE CONCLUSÃO DA FASE 2

A Fase 2 está concluída quando é possível executar o cenário de aceitação:
- Usuário cria conta e organização
- Usuário entra no OpIntel
- Dashboard identifica que não existe Helpdesk
- Usuário cria primeiro Helpdesk
- Helpdesk persiste no PostgreSQL vinculado à organização
- Usuário visualiza e acessa configuração
outro usuário de outra organização não consegue consultar ou modificar esse Helpdesk