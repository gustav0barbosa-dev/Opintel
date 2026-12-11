# Auditoria técnica e matriz de rastreabilidade — OpIntel

- Data: 2026-12-11
- Branch de trabalho: `refactor/opintel-platform-foundation`
- Branch base: `main`
- Commit-base auditado: `46064cd79dc5b6f84136797d06dcced7072235e9`
- Política de integração: nenhuma alteração ou merge na `main`.

## Critérios de classificação

- **IMPLEMENTADO E VALIDADO**: comportamento comprovado por teste automatizado/CI.
- **IMPLEMENTADO PARCIALMENTE**: estrutura funcional, mas faltam cenários ou requisitos.
- **IMPLEMENTADO, MAS COM DEFEITOS**: há implementação com inconsistência concreta.
- **NÃO IMPLEMENTADO**: não há implementação identificável.
- **NECESSITA DE INVESTIGAÇÃO**: evidência insuficiente.

## Matriz de rastreabilidade atualizada

| Requisito | Implementação identificada | Lacuna restante | Critério de aceite | Status |
|---|---|---|---|---|
| Organização e multi-tenant | Sessão autenticada, CurrentUserService, repositórios com escopo de organização e validações de pertencimento | Auditoria de todos os endpoints ainda não foi concluída | Testes negativos entre organizações em cada módulo | IMPLEMENTADO PARCIALMENTE |
| Helpdesk independente | OperationalSystem, Case, TicketType, controllers e abertura de Case sem workflow | Fluxos de encerramento, SLA e roteamento precisam de cobertura adicional | Criar e operar Case sem instância de workflow | IMPLEMENTADO E VALIDADO |
| Tipos de chamado | TicketTypeService reutiliza FormService; valida referências de Helpdesk, formulário, workflow, categoria e prioridade | Validar todos os contratos opcionais e regras de publicação em cenários adicionais | Criar tipo com/sem vínculos válidos e rejeitar referências externas | IMPLEMENTADO E VALIDADO |
| Workflow independente | WorkflowDefinition, WorkflowVersion, Stage, Transition e WorkflowInstance; execução manual sem Case; transições condicionais e tarefas de etapa; conclusão de etapa terminal; consultas escopadas por organização | Faltam cenários adicionais de histórico, reabertura/retorno, pausas e transições complexas | Publicar e executar workflow sem Helpdesk/Case, avançar e concluir instância | IMPLEMENTADO PARCIALMENTE |
| Task independente | Task, TaskService, TaskController, API própria, tela operacional e migration V14 | Falta cobrir edição e todos os estados adicionais; validação funcional de atribuição está coberta | Criar, atribuir e concluir tarefa sem Case/Workflow; isolar por organização | IMPLEMENTADO E VALIDADO |
| Associação Task ↔ Workflow | `workflow_instance_id` adicionado à Task; tarefas geradas por etapa guardam a instância exata; rotas aninhadas validam pertencimento | Cobertura automatizada da execução de ponta a ponta ainda precisa ser ampliada | Tarefa só pode ser consultada/concluída dentro da instância correta | IMPLEMENTADO PARCIALMENTE |
| Formulários dinâmicos | FormDefinition, FormVersion, FormService, FormController e editor; payload de rascunho inclui metadados; publicação validada | Ampliar integração de formulários com outros módulos e cenários de regras | Publicar versão, preservar imutabilidade e validar respostas | IMPLEMENTADO E VALIDADO |
| SLA por Helpdesk | Nova tabela ativa `sla_policies`, entidade, repository, service e endpoints escopados pelo Helpdesk | CRUD e isolamento por Helpdesk/tenant foram testados; falta validar o cálculo efetivo de pausas, horário comercial e vencimento | Não acessar política de outro Helpdesk/tenant; calcular prazo conforme política | IMPLEMENTADO PARCIALMENTE |
| Personalização organizacional | Páginas de organização, usuários, papéis, áreas, equipes, módulos, Helpdesks e configurações | Nem todas as configurações operacionais previstas estão disponíveis | Gestor configura módulos sem alteração manual do banco | IMPLEMENTADO PARCIALMENTE |
| Auditoria | Entidades/eventos e migrations existentes | Cobertura por evento e valores anteriores/posteriores ainda não comprovada | Trilha de auditoria em alterações críticas | IMPLEMENTADO PARCIALMENTE |
| Notificações | Não foi comprovada cobertura completa de eventos | Atribuições, encaminhamentos, aprovações, prazos e canais precisam de inspeção | Notificações geradas para eventos configurados | NECESSITA DE INVESTIGAÇÃO |
| Segurança e autorização | Spring Security, sessão por cookie, @PreAuthorize, RequireAuth, RequireAccess; permissões `tasks:read/write` adicionadas; atribuição de tarefa valida usuário do tenant | Revisão integral de CORS, CSRF, cookies, uploads e permissões de todos os endpoints | Usuário sem permissão recebe 403 e tenant externo não acessa recursos | IMPLEMENTADO PARCIALMENTE |
| Frontend operacional | React/TypeScript/Vite; TaskPage usa API de tarefas; rota e navegação de tarefas não dependem do módulo WORKFLOW; WorkflowInstancePage existente | Melhorar navegação entre workflow e instâncias e cobertura de estados | Operação de tarefas sem dependência do módulo WORKFLOW | IMPLEMENTADO PARCIALMENTE |
| Migrations e persistência | Flyway V1–V16; V14 cria `sla_policies` e torna Task independente; V15 cria permissões de tarefa; V16 cria permissão de execução de workflow; Hibernate validate executado no perfil H2 | Ainda falta validar migração e comportamento em PostgreSQL real | Flyway migrate + Hibernate validate em PostgreSQL e H2 | IMPLEMENTADO PARCIALMENTE |
| Testes e CI | Backend CI e Frontend CI executados na branch; execução manual de workflow coberta por teste ponta a ponta | Ampliar testes de segurança endpoint a endpoint e regras operacionais avançadas | Build, migrations e testes sem falhas | IMPLEMENTADO E VALIDADO |
| Documentação | Matriz de rastreabilidade e `docs/api/tasks-independentes.md` | Atualizar README geral, diagramas e contratos dos demais módulos após fechar testes | Documentação reflete o código validado | IMPLEMENTADO PARCIALMENTE |

## Evidências e correções aplicadas

### 1. Formulários

O Frontend CI do commit-base falhava porque o payload de salvar rascunho não enviava `name`, `code` e `description`. O payload foi corrigido e o frontend voltou a compilar.

O `TicketTypeService` foi ajustado para reutilizar o `FormService`, sem duplicar o motor de formulários. O teste de tipos de ticket agora prepara uma versão publicada antes de associá-la.

### 2. Tasks independentes

A entidade `Task` agora permite `case_id` nulo e possui `workflow_instance_id` e `evidence_json`. A migration V14 é incremental; migrations antigas não foram reescritas.

Endpoints disponíveis:

- `GET /api/v1/tasks`
- `GET /api/v1/tasks/{id}`
- `POST /api/v1/tasks`
- `PUT /api/v1/tasks/{id}`
- `POST /api/v1/tasks/{id}/assign`
- `POST /api/v1/tasks/{id}/complete`

A organização é obtida da sessão. Case, instância de workflow e responsável são validados dentro do tenant. A tela de tarefas não exige o módulo WORKFLOW.

### 3. Workflow independente

O serviço de execução foi reorganizado para:
- iniciar uma instância usando uma versão publicada;
- permitir origem MANUAL sem Case;
- listar e consultar instâncias com escopo de organização;
- avançar por transições condicionais;
- gerar tarefas ligadas à instância exata;
- rejeitar a conclusão de tarefa que pertença a outra instância.

A persistência sem Case e o ciclo de vida manual (Abertura → Triagem → Execução → Encerramento), incluindo tarefas obrigatórias, possuem teste ponta a ponta.

### 4. SLA

A V5 legada foi arquivada pela V11. Por isso, a V14 cria uma tabela ativa `sla_policies`, em vez de tentar reativar a tabela legada `ticket_sla_policy`.

O CRUD é escopado por organização e Helpdesk, com testes de criação, consulta, atualização, exclusão lógica e isolamento. A UI permite manter o estado ativo/inativo. O cálculo real de calendário e pausas ainda precisa ser implementado/validado.

### 5. Configuração e credenciais

- Removida a chave YAML `spring` duplicada em `application-dev.yml`, que impedia carregar o contexto de alguns testes.
- Removidas credenciais PostgreSQL hardcoded de `application-dev.yml` e `application-prod.yml`.
- Desenvolvimento usa `DB_USERNAME` e `DB_PASSWORD`.
- Produção exige `DB_URL`, `DB_USERNAME` e `DB_PASSWORD`.

### 6. Permissões de tarefas e execução de workflow

A V15 registra `tasks:read` e `tasks:write`, atribuindo leitura/escrita a administradores e gestores e leitura a analistas. A V16 registra `workflows:execute` para administradores, gestores e analistas. A tela e a API usam essas permissões.

## Execuções de CI

| Workflow | Commit/execução | Resultado |
|---|---|---|
| Frontend CI | [Run 48794324404](https://github.com/gustav0barbosa-dev/Opintel/actions/runs/48794324404) | **SUCCESS** |
| Backend CI | [Run 48795583950](https://github.com/gustav0barbosa-dev/Opintel/actions/runs/48795583950) | **SUCCESS — 47 testes, 0 falhas, 0 erros** |

O Backend CI executou compilação, Flyway, validação Hibernate e testes no perfil H2. A execução inclui os testes de ciclo de vida manual de workflow, CRUD/isolamento de SLA e criação/atribuição/conclusão de tarefas independentes. A migration PostgreSQL ainda não foi executada contra um servidor PostgreSQL real.

## Próximas etapas

1. Criar testes de integração para CRUD e isolamento de políticas SLA.
2. Cobrir transições condicionais e conclusão de instâncias de workflow.
3. Ampliar testes de autorização multi-tenant endpoint a endpoint.
4. Validar migrations e Hibernate em PostgreSQL real.
5. Atualizar README e diagramas de arquitetura após concluir as validações.
6. Revisar histórico, pausas e regras de SLA com a liderança.\n7. Só então avançar para os próximos módulos planejados.

**Estado:** a compilação backend e frontend está aprovada nesta branch e as tarefas independentes têm testes automatizados. A Entrega 1 ainda não está integralmente encerrada porque o cálculo operacional de SLA, cenários avançados de workflow, PostgreSQL real e auditoria de segurança completa continuam pendentes.
