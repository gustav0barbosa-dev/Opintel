# OpIntel — Estrutura Principal da Plataforma

## 1. Visão estrutural do OpIntel

A ideia é deixar de pensar no OpIntel como um conjunto de telas e começar a estruturá-lo como **uma plataforma de gestão de operações empresariais**, capaz de sustentar diferentes empresas, departamentos, gestores, equipes, fluxos de trabalho e execuções operacionais.

O OpIntel deve permitir que uma empresa configure suas próprias esteiras operacionais sem depender de um único processo, como manutenção de computadores ou atendimento de chamados. A base precisa permitir que funcionalidades específicas sejam implementadas depois sem reconstruir o núcleo do sistema.

Recomendação inicial: **arquitetura de monólito modular**, utilizando Spring Boot no backend, React com TypeScript no frontend e PostgreSQL como banco de dados. Isso oferece organização suficiente para crescer sem a complexidade prematura de microsserviços.

### Três grandes níveis

- **OpIntel — Plataforma:** autenticação, segurança, gestão de empresas e infraestrutura compartilhada.
- **Organização empresarial:** empresas, gestores, departamentos, equipes e membros.
- **Operação de cada empresa:** fluxos de trabalho, versões, tickets, tarefas, execuções, aprovações, encaminhamentos, indicadores e auditoria.

Regra essencial: **o usuário pertence à plataforma, mas sua atuação acontece dentro de uma empresa e conforme as permissões que possui nela.** Um mesmo usuário poderá participar de mais de uma empresa sem precisar criar contas diferentes.

---

## 2. Módulos principais do sistema

O sistema deve ser dividido por responsabilidades de negócio. Cada módulo terá suas próprias entidades, serviços, regras e persistência, evitando que o sistema inteiro dependa de uma única classe central.

1. **Identity & Access** — login, autenticação, usuários, sessões e autorização.
2. **Organization** — empresas, departamentos, equipes, membros e estrutura organizacional.
3. **Workflow Management** — criação, configuração, validação e publicação de fluxos.
4. **Workflow Engine** — execução dos fluxos, etapas, transições, regras e tarefas.
5. **Ticket Management** — abertura, acompanhamento, classificação, edição e encerramento de solicitações.
6. **Team & Task Management** — distribuição de atividades, atribuições, carga de trabalho e encaminhamentos.
7. **Governance** — aprovações, solicitações de gestores, políticas e auditoria.
8. **Communication** — mensagens, notificações, comentários e solicitações de informação.
9. **Analytics** — dashboards, indicadores, SLA, produtividade e relatórios.
10. **Audit & History** — registro de eventos, alterações, responsáveis e justificativas.

Esses módulos não precisam ser implementados integralmente agora. O objetivo inicial é definir suas fronteiras, relações e contratos para que possam ser construídos progressivamente.

---

## 3. Login, usuários e segurança

O primeiro módulo deve ser o de identidade e acesso.

### Funcionalidades previstas

- Cadastro de usuário.
- Login e logout.
- Recuperação de senha.
- Verificação de e-mail.
- Controle de sessão e tokens.
- Perfil do usuário.
- Convite para participar de uma empresa.
- Gestão de permissões.
- Seleção da empresa ativa.
- Possibilidade de participar de várias empresas.

### Modelagem inicial

| Entidade | Responsabilidade |
|---|---|
| `User` | Identidade global do usuário |
| `UserCredential` | Dados de autenticação e senha protegida |
| `UserProfile` | Nome, foto e informações pessoais |
| `Session` | Sessões e controle de acesso |
| `CompanyMembership` | Vínculo do usuário com uma empresa |
| `Role` | Papel organizacional |
| `Permission` | Permissão específica |
| `RolePermission` | Relação entre papel e permissão |
| `Invitation` | Convite para ingresso em uma empresa |

Uma distinção importante: **o papel do usuário não deve ser armazenado diretamente como uma propriedade fixa da conta**. Um usuário pode ser gestor da Empresa A e técnico da Empresa B. O papel deve estar associado ao vínculo com a empresa.

### Fluxo de login

```text
Usuário
   |
   v
Login
   |
   v
IdentityService
   |
   v
Validar credenciais
   |
   v
Gerar sessão / token
   |
   v
Consultar empresas vinculadas
   |
   v
Selecionar empresa ativa
   |
   v
Carregar permissões da empresa
   |
   v
Dashboard correspondente ao perfil
```

O frontend poderá apresentar menus diferentes conforme as permissões, mas a autorização real deve ser feita no backend. Não basta esconder um botão na interface: a API também precisa impedir que um usuário sem permissão execute a ação.

---

## 4. Criação e gestão da empresa

Após o cadastro e login, o usuário poderá criar uma empresa ou aceitar um convite. A empresa será o principal contexto de isolamento dos dados operacionais.

### Funcionalidades do módulo Organization

- Criar empresa.
- Editar dados cadastrais.
- Configurar nome, identificação, logotipo e preferências.
- Gerenciar membros.
- Convidar usuários.
- Definir gestores.
- Criar departamentos.
- Criar equipes.
- Vincular usuários a departamentos e equipes.
- Desativar membros.
- Definir políticas organizacionais.

### Modelagem

| Entidade | Responsabilidade |
|---|---|
| `Company` | Organização empresarial |
| `CompanyMembership` | Vínculo usuário-empresa |
| `Department` | Departamento ou área |
| `Team` | Equipe operacional |
| `TeamMembership` | Vínculo usuário-equipe |
| `Invitation` | Convite de acesso |
| `CompanySettings` | Configurações da empresa |

### Relação estrutural

```text
Company
 ├── CompanyMembership
 │    └── User
 ├── Department
 │    └── Team
 │         └── TeamMembership
 │              └── User
 ├── WorkflowDefinition
 └── Ticket
```

Não é necessário obrigar toda empresa a ter departamentos e equipes complexas no primeiro cadastro. A estrutura deve ser configurável: uma empresa pequena pode começar com apenas um gestor e uma equipe.

### Papéis iniciais

| Papel | Responsabilidade |
|---|---|
| Proprietário da empresa | Controle administrativo completo da organização |
| Administrador | Configurações, membros e estrutura |
| Gestor | Fluxos, equipes, indicadores e aprovações |
| Supervisor | Acompanhamento e distribuição operacional |
| Executor | Realização das tarefas |
| Solicitante | Abertura e acompanhamento de tickets |

Esses papéis são uma configuração inicial. O sistema deve permitir permissões mais específicas no futuro, como `workflow.publish`, `ticket.assign` ou `task.complete`.

---

## 5. Gestão de fluxos de trabalho

Esse é o núcleo estratégico do OpIntel.

O gestor deverá conseguir configurar como uma operação acontece dentro da empresa, sem precisar alterar o código para cada novo processo.

Um fluxo pode representar:

- Manutenção de computadores.
- Atendimento de chamados.
- Aprovação de compras.
- Admissão de funcionários.
- Solicitação de acesso.
- Processamento de documentos.
- Rotinas financeiras.
- Processos de suporte como o modelo SPPREV/Help360.

### Funcionalidades do gestor de fluxos

1. Criar fluxo de trabalho.
2. Definir nome, descrição e finalidade.
3. Vincular fluxo a um departamento ou equipe.
4. Definir quem pode iniciar o fluxo.
5. Criar etapas.
6. Definir responsáveis por etapa.
7. Definir prazos e SLA.
8. Criar checklists.
9. Definir campos obrigatórios.
10. Definir anexos e evidências exigidas.
11. Configurar aprovações.
12. Configurar encaminhamentos.
13. Definir condições e caminhos alternativos.
14. Validar o fluxo.
15. Testar o fluxo.
16. Publicar uma versão.
17. Arquivar ou desativar um fluxo.

### Modelagem do fluxo

```text
WorkflowDefinition
       |
       v
WorkflowVersion
  (versão publicada e imutável)
       |
       +── WorkflowStage
       +── WorkflowTransition
       +── ChecklistTemplate
       +── WorkflowPolicy
```

### Entidades fundamentais

| Entidade | Descrição |
|---|---|
| `WorkflowDefinition` | Identidade do fluxo, nome e empresa |
| `WorkflowVersion` | Versão específica do fluxo |
| `WorkflowStage` | Etapa de uma versão |
| `WorkflowTransition` | Transição entre etapas |
| `WorkflowCondition` | Condição para determinar o caminho |
| `WorkflowAssignmentRule` | Regra de atribuição |
| `ChecklistTemplate` | Modelo de checklist |
| `ChecklistItemTemplate` | Item do checklist |
| `WorkflowPolicy` | Regras de execução |
| `WorkflowPublication` | Registro da publicação |

### Regra arquitetural: versão publicada não pode ser alterada

Imagine que o gestor publique o fluxo de manutenção V1 e que 50 equipamentos estejam sendo atendidos por ele. Se o gestor alterar o fluxo, essas execuções não devem mudar silenciosamente.

```text
Fluxo de manutenção
       |
       ├── Versão 1 (publicada)
       |      ├── Execução A
       |      ├── Execução B
       |      └── Execução C
       |
       └── Versão 2 (publicada posteriormente)
              ├── Novas execuções
              └── Novos tickets
```

Cada execução deve guardar a versão exata do fluxo que iniciou. Isso evita inconsistências, especialmente em processos com aprovações, auditoria ou exigências legais.

---

## 6. Motor de execução de fluxos

O Workflow Management define o processo. O Workflow Engine executa esse processo. Essa separação é muito importante.

O gestor configura o fluxo, enquanto o motor interpreta sua definição e controla o andamento.

### Responsabilidades do motor

- Iniciar uma execução.
- Identificar a etapa inicial.
- Criar tarefas.
- Verificar pré-condições.
- Validar checklist.
- Controlar transições.
- Executar regras de atribuição.
- Solicitar aprovação.
- Pausar e retomar.
- Registrar eventos.
- Encerrar a execução.
- Detectar exceções.

### Entidades

| Entidade | Responsabilidade |
|---|---|
| `WorkflowInstance` | Execução de uma versão do fluxo |
| `WorkflowInstanceStage` | Estado das etapas naquela execução |
| `Task` | Atividade operacional |
| `TaskAssignment` | Responsáveis pela tarefa |
| `TaskChecklist` | Checklist da execução |
| `TaskChecklistItem` | Item do checklist preenchido |
| `Approval` | Decisão de aprovação |
| `WorkflowEvent` | Histórico da execução |
| `WorkflowTimer` | Controle de tempo |
| `ExternalDependency` | Dependência externa que bloqueia o processo |

### Exemplo de execução

```text
Ticket criado
    |
    v
WorkflowInstance iniciada
    |
    v
Etapa: Triagem
    |
    v
Task criada para equipe responsável
    |
    v
Técnico executa atividade
    |
    v
Checklist validado
    |
    v
Condição de transição avaliada
    |
    +----> Próxima etapa
    +----> Aprovação do gestor
    +----> Encaminhamento
    +----> Aguardar dependência
    |
    v
Execução concluída
    |
    v
Ticket resolvido / encerrado conforme política
```

O motor não deve conter regras específicas de manutenção de computadores ou do SIGEPREV. Ele deve ser genérico, enquanto cada fluxo define suas próprias etapas, condições e políticas.

---

## 7. Tickets, tarefas e execuções: separar os conceitos

No OpIntel, não devemos utilizar uma única entidade `Case` para representar tudo.

| Conceito | O que representa | Exemplo |
|---|---|---|
| Ticket | Solicitação formal de uma pessoa ou área | “Meu computador não liga” |
| Workflow | Definição do processo | “Manutenção de computadores” |
| WorkflowInstance | Execução daquele processo | Atendimento do computador de João |
| Task | Atividade concreta | Diagnosticar fonte de alimentação |
| Approval | Decisão necessária | Gestor aprova compra de peça |
| Message | Comunicação | Técnico solicita mais informações |

### Modelagem proposta

```text
Ticket
  |
  | 1:1 ou 1:N conforme o caso
  v
WorkflowInstance
  |
  v
WorkflowInstanceStage
  |
  v
Task
  |
  +── TaskAssignment
  +── TaskChecklist
  +── TaskAttachment
  +── Approval
  +── TaskEvent
```

A cardinalidade exata entre ticket e execução deve ser definida pela regra de negócio. Para a primeira versão, recomenda-se um ticket com uma execução principal de fluxo, deixando o modelo preparado para reexecuções ou fluxos complementares.

Um ticket pode permanecer aberto enquanto várias tarefas são executadas. Uma tarefa pode ser encaminhada sem que o ticket seja encerrado. Uma execução pode aguardar aprovação sem que a atividade seja considerada concluída.

Essa separação permitirá reproduzir cenários do Help360/SPPREV, como retorno de tarefa, reenvio, dependência externa, encaminhamento e reabertura.

---

## 8. Gestão operacional: o painel do gestor

O gestor precisa enxergar a empresa como uma operação, e não apenas como uma lista de tickets.

### Dashboard gerencial

- Tickets abertos, em atendimento, resolvidos e atrasados.
- Execuções por fluxo.
- Tarefas pendentes por equipe.
- SLA próximo do vencimento.
- Indicadores de retrabalho.
- Gargalos por etapa.
- Volume por departamento.
- Produtividade e ocupação estimada.

### Gestão de tickets

- Consultar tickets da empresa conforme permissão.
- Filtrar por status, prioridade, categoria, equipe, responsável e período.
- Alterar classificação e prioridade.
- Atribuir ou reatribuir responsáveis.
- Encaminhar para outra equipe.
- Solicitar informações ao solicitante.
- Aprovar ou rejeitar solicitações.
- Reabrir ou encerrar conforme política.
- Consultar histórico completo.

### Gestão de equipes

- Criar equipes.
- Definir membros e responsáveis.
- Consultar tarefas atribuídas.
- Distribuir atividades.
- Acompanhar capacidade e carga de trabalho.
- Identificar tarefas paradas.

### Gestão de solicitações administrativas

- Aprovação de mudanças de prioridade.
- Solicitação de alteração de fluxo.
- Solicitação de acesso.
- Solicitação de encerramento excepcional.
- Solicitação de reabertura.

Essas funcionalidades já foram consideradas no protótipo, mas agora devem ser tratadas como módulos reais, persistidos e autorizados pelo backend.

---

## 9. Design patterns recomendados

Não é necessário aplicar todos os padrões conhecidos. O objetivo é usar aqueles que resolvem problemas concretos do OpIntel.

### 1. Strategy

Para regras que podem variar conforme empresa ou fluxo.

Exemplos: estratégia de atribuição, cálculo de SLA, política de encerramento e priorização.

### 2. State

Para controlar estados e transições válidas.

Exemplos: Ticket, Task e WorkflowInstance. Evita mudanças de status arbitrárias espalhadas pelo código.

### 3. Specification

Para regras de validação e condições de negócio combináveis.

Exemplos: usuário pode iniciar fluxo, tarefa pode ser concluída, ticket pode ser encerrado.

### 4. Factory

Para criação controlada de objetos complexos.

Exemplo: iniciar uma WorkflowInstance com etapas, tarefas iniciais e contexto correto da versão publicada.

### 5. Observer / Domain Events

Para reagir a eventos de negócio sem acoplar módulos.

Exemplo: `TicketCreated` pode iniciar o fluxo, gerar notificação e registrar auditoria.

### 6. Adapter

Para integrar serviços externos.

Exemplos: e-mail, armazenamento de arquivos, sistema legado, Help360 ou APIs de terceiros.

### 7. Repository

Para abstrair a persistência das entidades.

Exemplos: `WorkflowRepository`, `TicketRepository`, `CompanyRepository`.

### 8. Facade / Application Services

Para coordenar operações complexas de aplicação.

Exemplo: `PublishWorkflowService` coordena validação, versionamento, publicação e auditoria.

### Padrões a evitar prematuramente

- Criar microsserviços para cada módulo.
- Usar Abstract Factory sem necessidade real.
- Criar uma classe genérica `BaseService` com lógica de negócio compartilhada.
- Usar herança profunda para tipos de ticket.
- Criar um motor de regras completamente dinâmico antes de existirem regras concretas.
- Transformar todo evento em processamento assíncrono desde o início.

A arquitetura deve ser preparada para expansão, mas não deve ficar mais complexa do que o domínio exige.

---

## 10. Arquitetura de backend recomendada

Sugestão: organizar o Spring Boot por **módulos de negócio**, e dentro de cada módulo separar domínio, aplicação, infraestrutura e API. Esse modelo aproxima o projeto de uma arquitetura hexagonal/clean architecture, sem exigir uma estrutura excessivamente acadêmica.

```text
opintel-backend/
└── src/main/java/com/opintel/
    ├── OpIntelApplication.java
    ├── shared/
    │   ├── domain/
    │   │   ├── BaseEntity.java
    │   │   ├── DomainEvent.java
    │   │   └── BusinessException.java
    │   ├── application/
    │   ├── infrastructure/
    │   └── security/
    ├── identity/
    │   ├── domain/
    │   ├── application/
    │   ├── infrastructure/
    │   └── api/
    ├── organization/
    │   ├── domain/
    │   ├── application/
    │   ├── infrastructure/
    │   └── api/
    ├── workflow/
    │   ├── domain/
    │   │   ├── WorkflowDefinition.java
    │   │   ├── WorkflowVersion.java
    │   │   ├── WorkflowStage.java
    │   │   ├── WorkflowTransition.java
    │   │   └── WorkflowPolicy.java
    │   ├── application/
    │   │   ├── CreateWorkflowService.java
    │   │   ├── ValidateWorkflowService.java
    │   │   └── PublishWorkflowService.java
    │   ├── infrastructure/
    │   │   └── persistence/
    │   └── api/
    │       ├── WorkflowController.java
    │       └── dto/
    ├── workflowengine/
    │   ├── domain/
    │   ├── application/
    │   ├── infrastructure/
    │   └── api/
    ├── ticket/
    │   ├── domain/
    │   ├── application/
    │   ├── infrastructure/
    │   └── api/
    ├── task/
    │   ├── domain/
    │   ├── application/
    │   ├── infrastructure/
    │   └── api/
    ├── governance/
    ├── communication/
    ├── analytics/
    └── audit/
```

### Responsabilidade de cada camada

| Camada | Responsabilidade |
|---|---|
| `domain` | Entidades, regras, estados e objetos de valor |
| `application` | Casos de uso e coordenação das operações |
| `infrastructure` | Banco, repositórios, integrações e serviços técnicos |
| `api` | Controllers, DTOs, validação de entrada e respostas HTTP |

Exemplo de uma operação de publicação:

```text
WorkflowController
       |
       v
PublishWorkflowService
       |
       ├── WorkflowRepository
       ├── WorkflowValidator
       ├── WorkflowVersionFactory
       └── AuditEventPublisher
```

O Controller não deve publicar diretamente no banco nem conter regras de negócio. Ele recebe a requisição e delega o caso de uso.

---

## 11. Estrutura inicial do banco de dados

Para a primeira fundação, separar as tabelas em grupos. Não é necessário criar todas imediatamente; esta é a estrutura de referência para evitar decisões que bloqueiem a evolução.

### Identidade e organização

```text
users
user_credentials
user_profiles
companies
company_memberships
roles
permissions
role_permissions
membership_roles
departments
teams
team_memberships
invitations
```

### Gestão de fluxos

```text
workflow_definitions
workflow_versions
workflow_stages
workflow_transitions
workflow_conditions
workflow_assignment_rules
workflow_policies
checklist_templates
checklist_item_templates
workflow_publications
```

### Operação

```text
tickets
ticket_categories
ticket_events
ticket_messages
ticket_attachments

workflow_instances
workflow_instance_stages
workflow_events

tasks
task_assignments
task_checklists
task_checklist_items
task_attachments
task_events

approvals
external_dependencies
workflow_timers
```

### Governança e suporte

```text
manager_requests
notifications
notification_preferences
audit_events
saved_filters
company_settings
```

### Decisões importantes para o banco

**Isolamento por empresa:** as entidades operacionais devem possuir `company_id`, diretamente ou por uma relação controlada. Toda consulta deve respeitar a empresa ativa e as permissões do usuário. Não confiar apenas no `company_id` enviado pelo frontend.

**Auditoria:** eventos relevantes devem registrar quem realizou a ação, qual entidade foi alterada, qual foi a ação, quando ocorreu, estado anterior e posterior quando aplicável, e justificativa quando exigida.

**Soft delete com critério:** não apagar definitivamente fluxos, tickets ou usuários que já tenham histórico operacional. Em muitos casos, o correto será arquivar ou desativar.

**Identificadores e timestamps:** utilizar identificadores consistentes e campos de criação/alteração, como `created_at` e `updated_at`. Para eventos de auditoria, preservar a data efetiva do acontecimento.

---

## 12. Estrutura principal do frontend

O React também deve ser organizado por módulos funcionais, e não apenas por telas.

```text
opintel-frontend/
└── src/
    ├── app/
    │   ├── routes/
    │   ├── providers/
    │   └── layouts/
    ├── shared/
    │   ├── components/
    │   ├── hooks/
    │   ├── services/
    │   ├── types/
    │   └── utils/
    ├── features/
    │   ├── authentication/
    │   ├── company/
    │   ├── organization/
    │   ├── workflow-management/
    │   ├── workflow-execution/
    │   ├── tickets/
    │   ├── tasks/
    │   ├── manager-dashboard/
    │   ├── team-management/
    │   ├── approvals/
    │   ├── notifications/
    │   └── audit/
    └── assets/
```

A estrutura permite que cada funcionalidade tenha seus próprios componentes, hooks, serviços e tipos.

A tela de criação de fluxo não deve conter diretamente chamadas HTTP espalhadas pelos componentes. Ela deve utilizar um serviço ou camada de acesso à API.

---

## 13. Fluxo principal de utilização do OpIntel

O sistema precisa ter uma jornada central coerente.

### Jornada de entrada e configuração

```text
Usuário cria conta ou recebe convite
    |
    v
Cria empresa ou ingressa em uma empresa existente
    |
    v
Configura departamentos, equipes e membros
    |
    v
Gestor cria e configura fluxos
    |
    v
Valida, testa e publica uma versão
```

### Jornada operacional

```text
Solicitante abre um ticket
    |
    v
Ticket é classificado e associado ao fluxo
    |
    v
Motor inicia a execução e cria tarefas
    |
    v
Equipe executa, encaminha ou solicita aprovação
    |
    v
Solicitante acompanha e valida a resolução
    |
    v
Ticket é encerrado e histórico preservado
```

Essa jornada une a estrutura empresarial, o gestor, o fluxo configurável e a operação. É o caminho que deve orientar a arquitetura.

---

## 14. Ordem de construção da fundação

Não é recomendável implementar todos os módulos simultaneamente. A ordem abaixo reduz retrabalho e permite validar a arquitetura desde cedo.

1. **Fundação técnica:** configuração do projeto Spring Boot e React, banco PostgreSQL, migrations, tratamento de erros, validação, logs e estrutura modular.
2. **Identidade e segurança:** cadastro, login, usuário, sessão, autorização e seleção de empresa.
3. **Organização empresarial:** criação da empresa, membros, departamentos, equipes e convites.
4. **Gestão de fluxos:** criar, editar, validar, versionar e publicar fluxos.
5. **Núcleo de execução:** WorkflowInstance, Task, transições, estados e eventos.
6. **Tickets:** abertura, classificação, associação ao fluxo, edição, atribuição e histórico.
7. **Painel do gestor:** consultas, filtros, equipes, aprovações, solicitações e indicadores básicos.
8. **Funcionalidades especializadas:** evidências, anexos, SLA avançado, notificações, integrações e regras específicas do modelo SPPREV/Help360.

---

## 15. Base mínima para começar a codificar

Antes de desenvolver as funcionalidades menores, a primeira entrega técnica deve conter:

- Projeto backend modular funcionando.
- Projeto frontend organizado por features.
- Banco PostgreSQL com migrations.
- Login e autenticação.
- Usuário e vínculo com empresa.
- Criação e configuração básica de empresa.
- Controle de permissões.
- CRUD inicial de fluxos.
- Versionamento e publicação.
- Estrutura de execução do fluxo.
- Estrutura de ticket e tarefa.
- Registro básico de eventos.
- Isolamento de dados entre empresas.

## Conclusão arquitetural

A decisão arquitetural mais importante é esta: **o OpIntel deve ser construído em torno de uma organização empresarial, de fluxos versionados e de execuções operacionais independentes.**

O ticket será uma das portas de entrada para a operação, mas não a única. Futuramente, um fluxo também poderá ser iniciado por agendamento, integração ou evento automático.

Assim, a plataforma poderá evoluir do modelo Help360/SPPREV para uma solução empresarial mais ampla, sem que o núcleo precise ser refeito a cada novo tipo de processo.
