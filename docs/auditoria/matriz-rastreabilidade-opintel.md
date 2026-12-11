# Auditoria técnica inicial — OpIntel

- Data da auditoria: 2026-12-11
- Branch de trabalho: `refactor/opintel-platform-foundation`
- Branch base: `main`
- Commit-base auditado: `46064cd79dc5b6f84136797d06dcced7072235e9`
- Escopo desta entrega: auditoria inicial e correção técnica comprovada. As fases funcionais seguintes permanecem separadas.

## Critério de classificação

- **IMPLEMENTADO E VALIDADO**: comportamento comprovado por teste automatizado ou execução reproduzível.
- **IMPLEMENTADO PARCIALMENTE**: existe estrutura funcional, mas faltam cenários/requisitos.
- **IMPLEMENTADO, MAS COM DEFEITOS**: há implementação, com inconsistência concreta identificada.
- **NÃO IMPLEMENTADO**: não há implementação identificável no repositório.
- **NECESSITA DE INVESTIGAÇÃO**: evidência insuficiente para classificar com segurança.

## Matriz de rastreabilidade

| Requisito | Implementação atual identificada | Problema / lacuna observada | Ação necessária | Critério de aceite | Status |
|---|---|---|---|---|---|
| Organização e multi-tenant | Cadastro, sessão, CurrentUserService, repositórios por organizationId, áreas, equipes e papéis | A cobertura precisa ser revisada endpoint a endpoint; há consultas em serviços que usam findById sem escopo e validam tenant depois | Auditar todas as operações de leitura/escrita e centralizar escopo por organização | Testes negativos entre duas organizações para cada módulo | IMPLEMENTADO PARCIALMENTE |
| Helpdesk independente | OperationalSystem, Case, TicketType, serviços e controllers | CaseService ainda exige workflow publicado para abertura; regra diverge do requisito de workflow opcional | Remover a obrigatoriedade após preservar compatibilidade de dados e contratos | Criar/encerrar chamado sem workflow | IMPLEMENTADO, MAS COM DEFEITOS |
| Tipos de chamado | TicketTypeService, DTOs, controller e migration V9/V10 | Serviço contém referências incompletas à camada de formulários; contratos e publicação devem ser validados | Consolidar com FormService e testar associações opcionais | Criar tipo com e sem formulário/workflow | IMPLEMENTADO, MAS COM DEFEITOS |
| Workflow independente | WorkflowDefinition, WorkflowVersion, Stage, Transition, Instance e editor | Há lógica de execução com referências a tarefas e possíveis inconsistências de estado; confirmar por testes de ponta a ponta | Corrigir execução manual, transições, histórico e versionamento | Publicar e executar sem Helpdesk/Case/Task | IMPLEMENTADO PARCIALMENTE |
| Task independente | Task, TaskService, TaskController e tabelas de tarefa | `Task.case_id` está mapeado como NOT NULL e a entidade não representa o ciclo de vida independente completo; criação manual não está disponível na interface dedicada | Migration corretiva, DTO/API de criação e edição, validação de tenant e tela operacional | Criar, atribuir, atualizar e concluir tarefa sem Case/Workflow | IMPLEMENTADO, MAS COM DEFEITOS |
| Associação Task ↔ Workflow | `workflow_version_id` e `workflow_stage_id` em Task | Referência por versão/etapa não identifica de forma inequívoca a instância em todos os fluxos | Modelar associação à instância e validar organização/versão/etapa | Associar Task à instância correta sem compartilhar tarefas entre execuções | IMPLEMENTADO PARCIALMENTE |
| Formulários dinâmicos | FormDefinition, FormVersion, FormService, FormController, FormBuilderPage e FormsPage | O build atual falha porque o frontend omite name/code/description ao salvar rascunho; integração e validação server-side precisam de cenários de aceitação | Corrigir payload e testar publicação, imutabilidade, respostas e uso nos módulos | Publicar versão e validar respostas no backend em Ticket e Workflow | IMPLEMENTADO, MAS COM DEFEITOS |
| SLA | SlaPolicyService, controller e tela de políticas | A relação do SLA com o Helpdesk/organização precisa ser testada em operações de leitura e escrita | Validar associação exata e regras de calendário/pausa/vencimento | Política não pode ser acessada/alterada por outro Helpdesk ou tenant | IMPLEMENTADO PARCIALMENTE |
| Personalização organizacional | Páginas de organização, usuários, papéis, áreas, equipes, módulos e Helpdesks | Nem todas as configurações operacionais previstas estão disponíveis; configuração e operação ainda têm lacunas | Completar configurações a partir de recursos existentes | Gestor configura módulos sem alteração manual do banco | IMPLEMENTADO PARCIALMENTE |
| Auditoria | Entidade/eventos e migrations de auditoria | Cobertura por evento e valores anteriores/posteriores ainda não foi comprovada | Mapear eventos obrigatórios e cobrir alterações críticas | Testes comprovam trilha de auditoria por módulo | IMPLEMENTADO PARCIALMENTE |
| Notificações | Estrutura/página ou recursos relacionados precisam de inspeção específica | Não foi comprovada cobertura de atribuições, encaminhamentos, aprovações e prazos | Auditar implementação e completar eventos/canais | Notificações geradas para eventos configurados | NECESSITA DE INVESTIGAÇÃO |
| Segurança e autorização | Spring Security, sessão por cookie, @PreAuthorize, RequireAuth e RequireAccess | Cobertura do backend e consistência das permissões entre rotas precisam de auditoria integral | Testar autorização por ação e tenant; revisar CORS/CSRF/cookies/uploads | Usuário sem permissão recebe 403 e tenant externo não acessa recursos | IMPLEMENTADO PARCIALMENTE |
| Frontend operacional | React/TypeScript/Vite, rotas protegidas, páginas de casos, workflows e formulários | `frontend/src/features/tasks` e `workflow-execution` estão vazios; rotas de tarefas/execução reaproveitam páginas em workflow-management | Completar experiências próprias sem duplicar componentes | Fluxos de operação sem placeholders e ligados à API real | IMPLEMENTADO PARCIALMENTE |
| Migrations e persistência | Flyway V1–V13, PostgreSQL, Hibernate validate | Não foi executada migração em banco PostgreSQL nesta auditoria; modelo Task contradiz nulabilidade declarada | Comparar todas as entidades com migrations e validar em PostgreSQL | Flyway migrate + Hibernate validate sem divergências | NECESSITA DE INVESTIGAÇÃO |
| Testes e CI | Testes backend e workflows GitHub Actions | O commit-base possui execução de Frontend CI com falha de TypeScript; não há evidência de execução backend para o mesmo SHA | Corrigir build, executar backend e frontend CI na branch | Maven tests, frontend typecheck/build e cenários de integração aprovados | IMPLEMENTADO, MAS COM DEFEITOS |
| Documentação | README, backend README e diretório docs | README descreve estados/fases que não correspondem integralmente ao código atual | Atualizar documentação somente após validação das implementações | Diagramas e contratos refletem o código efetivo | IMPLEMENTADO PARCIALMENTE |

## Evidências técnicas encontradas

### 1. Falha de CI confirmada no commit-base

O Frontend CI do commit `46064cd79dc5b6f84136797d06dcced7072235e9` falhou em `npm run build`:

```
src/features/forms/FormBuilderPage.tsx(707,13):
Type '{ fields: FormFieldRequest[]; rules: FormRuleRequest[]; }'
is missing the following properties from type 'SaveFormDraftRequest':
name, code, description
```

Correção aplicada nesta branch: o payload de salvamento agora inclui os metadados do formulário, além de campos e regras.

### 2. Inconsistência Task × Workflow

A entidade `Task` declara `case_id` como NOT NULL, enquanto `WorkflowInstanceService` cria tarefas com `caseId = null` para execução manual. A migration corretiva deve ser incremental; não alterar migrations existentes.

### 3. Controller de Helpdesk/SLA

`OperationalSystemController` utiliza `currentUserService` sem declarar/injetar essa dependência e utiliza `@DeleteMapping` sem import correspondente. A correção deve remover variáveis não utilizadas e manter a validação de pertencimento ao Helpdesk nos serviços.

### 4. Serviço de tipos de ticket

`TicketTypeService` referencia `FormVersion`, `versionRepository`, `PUBLISHED` e métodos de mapeamento/carregamento sem que todos estejam declarados na classe. O caminho recomendado é reutilizar `FormService`, evitando duplicar o motor de formulários.

### 5. Serviço de tarefas

`TaskService` chama `setEvidenceJson/getEvidenceJson`, mas a entidade `Task` não declara esse atributo/mapeamento. A persistência de evidências precisa ser alinhada ao esquema Flyway antes de adicionar coluna ou alterar o contrato.

### 6. Execução de workflow

`WorkflowInstanceService` deve ser revisado para imports, consistência de status, consultas escopadas por organização e associação da tarefa à instância exata. A execução não deve usar consultas sem tenant.

## Resultado da primeira inspeção

- Estrutura do repositório e árvore de arquivos examinadas.
- Backend: camadas API, application, domain, persistence, security, migrations e testes localizadas.
- Frontend: rotas, features, serviços HTTP, tipos e componentes compartilhados localizados.
- Documentação e workflows de CI localizados.
- Falha real do Frontend CI reproduzida a partir dos logs oficiais do GitHub.
- Primeira correção de payload aplicada na branch de trabalho.
- Ainda não declarar a auditoria integral concluída: os builds e testes da branch precisam ser executados e os demais achados corrigidos.

## Próximas ações da Entrega 1

1. Corrigir os erros de compilação backend identificados.
2. Corrigir os erros restantes do TypeScript, se houver.
3. Executar Frontend CI e Backend CI na branch.
4. Validar migrations e mapeamentos JPA.
5. Atualizar esta matriz com os resultados efetivos dos testes.


## Atualização após execução do Backend CI

Execução real de `./mvnw -B verify` no GitHub Actions:

- Run: https://github.com/gustav0barbosa-dev/Opintel/actions/runs/48792613253
- Resultado: **FALHOU na compilação** (a suíte de testes não foi iniciada).
- Java: 21.
- O workflow conseguiu instalar/configurar o JDK e executar Maven Wrapper.

Erros adicionais confirmados pelo compilador:

| Arquivo | Problema confirmado | Correção necessária |
|---|---|---|
| `SlaPolicyService.java` / `SlaPolicyDtos.java` | Referências à entidade `SlaPolicy` e anotações de validação ausentes/incompletas | Completar entidade, imports, repositório e contrato conforme migrations |
| `TicketTypeController.java` | Tipo `FormDtos` não importado | Corrigir import e validar assinatura |
| `OperationalSystemController.java` | Controller ainda precisa alinhar import/contrato de SLA e assinatura de atualização | Corrigir em conjunto com DTO e service |
| `WorkflowController.java` | Chamadas para métodos inexistentes em WorkflowInstanceService e acesso direto a campos privados de DTO | Alinhar API e usar accessors dos records |
| `WorkflowInstanceService.java` | Imports de domínio ausentes, consultas inexistentes nos repositories, erro de chamada de data/hora, serialização Jackson incompatível e retorno TaskView incompatível | Refatorar o serviço com escopo de tenant e contratos/repositories existentes |
| `TaskService.java` | Consultas inexistentes, método de evidência ausente na entidade e contadores incompatíveis com TaskRepository | Alinhar service, entity e repository |
| `Task.java` / migrations | `case_id` e evidências não estão alinhados ao requisito de tarefa independente | Migration corretiva incremental e mapeamento JPA |

### Estado atualizado dos critérios da Entrega 1

- [x] Branch de trabalho criada sem alterar `main`.
- [x] Matriz de rastreabilidade versionada.
- [x] Falha do Frontend CI corrigida e validada: Frontend CI passou no commit `c1ca897319c0296cdb5ec0f465e5f644453fc107`.
- [x] Serviço de tipos de ticket alterado para reutilizar o FormService compartilhado.
- [x] Correções iniciais no controller de Helpdesk/SLA.
- [ ] Backend compila: ainda falha; lista de erros acima.
- [ ] Testes backend executados: bloqueados pela compilação.
- [ ] Flyway + Hibernate validados em banco: pendente.
- [ ] Auditoria de segurança multi-tenant endpoint a endpoint: pendente.

**Conclusão:** a Entrega 1 permanece aberta. Não avançar para as fases funcionais até corrigir os erros de compilação, executar novamente o CI e validar as migrations. O frontend tem uma correção aprovada; o backend ainda exige trabalho estrutural antes de qualquer declaração de conclusão.
