# Modelo de Dados v4 - OpIntel

## Visão Geral

Este documento descreve o modelo de dados e contratos da API do protótipo OpIntel v4. O sistema opera com execução baseada em workflows versionados, controle de autorização gerencial, temporizadores de execução e histórico de eventos.

## Entidades Principais

### 1. Workflow (WF)

Representa um processo configurável pelo gestor.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | string | Identificador exclusivo (ex: `wf-manutencao`) |
| `name` | string | Nome do workflow |
| `category` | string | Categoria do processo |
| `desc` | string | Descrição detalhada |
| `owner` | string | Equipe responsável |
| `sla` | number | SLA total em horas |
| `status` | string | `Rascunho` / `Publicado` |
| `version` | number | Número da versão (incrementado em cada publicação) |
| `dirty` | boolean | Indica se há alterações não salvas |
| `history` | array | Histórico de publicações `{version, at, by, note}` |
| `stages` | array | Lista de etapas do rascunho |
| `published` | array| Versão congelada após publicação (imutável) |

**Etapas de Workflow:**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | string | Identificador da etapa |
| `name` | string | Nome da etapa |
| `desc` | string | Instrução para o técnico |
| `team` | string | Equipe responsável |
| `sla` | number | SLA da etapa em horas |
| `approval` | boolean | Exige aprovação gerencial para avançar |
| `evidence` | boolean | Exige evidência (foto/arquivo) |
| `checklist` | array | Itens de checklist obrigatórios |
| `transitions` | array | Caminhos condicionais `{id, when, target}` |

### 2. Case (Caso)

Representa um atendimento/atendimento técnico.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | string | Identificador (ex: `CASE-1045`) |
| `wfId` | string | Workflow associado |
| `eq` | string | Equipamento patrimonial (ex: `PC-1045`) |
| `resp` | string | Técnico responsável |
| `etapa` | string | Etapa atual do workflow |
| `prio` | string | Prioridade (`Alta`, `Média`, `Baixa`) |
| `st` | string | Status do caso |
| `a` | number | Tempo de trabalho (minutos simulados) |
| `w` | number | Tempo de espera (minutos simulados) |
| `cy` | number | Tempo de ciclo (a + w) |
| `prog` | number | Progresso percentual (0-100) |
| `agir` | string | Quem/what o caso depende naquele momento |
| `sol` | string | Solicitante |
| `complexity` | number | Complexidade 1-5 |
| `created` | string | Data de criação (ISO) |
| `deadline` | string | Data de prazo (ISO) |
| `closedAt` | string | Data de encerramento (ISO, opcional) |
| `rework` | boolean | Indica se houve retrabalho |
| `log` | array | Log de eventos/atualizações |
| `evidence` | object | Evidências por etapa `{name, size, type, at}` |
| `checks` | object | Checklist por etapa `{itemId: boolean}` |
| `approved` | array | IDs de etapas aprovadas pelo gestor |
| `visited` | array | IDs de etapas já visitadas/Concluídas |
| `requestId` | string | ID da solicitação de autorização pendente |
| `lastTransition` | object | Última transição `{from, to, when, at}` |

### 3. Request (Solicitação)

Representa uma solicitação gerencial (autorização, esclarecimento, escalonamento).

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | string | Identificador único (ex: `req-seed-1038`) |
| `caseId` | string | CASO associado |
| `type` | string | `authorization`, `clarification`, `escalation` |
| `stageId` | string | Etapa afetada (nullable para tipos genéricos) |
| `stageName` | string | Nome da etapa afetada |
| `status` | string | `pending`, `approved`, `rejected` |
| `requestedBy` | string | Quem solicitou |
| `requestedAt` | string | Data/Hora da solicitação (ISO) |
| `justification` | string | Justificativa da solicitação |
| `resolvedBy` | string | Quem aprovou/rejeitou (nullable enquanto pending) |
| `resolvedAt` | string | Data/Hora da resolução (ISO, nullable enquanto pending) |
| `resolution` | string | Descrição da decisão |

**Tipos de Request:**

- `authorization`: Solicitação de aprovação gerencial para avançar etapa
- `clarification`: Solicitação de esclarecimento de informações
- `escalation`: Solicitação de encaminhamento a outra equipe

### 4. Run (Instância de Execução)

Representa a execução ativa de um workflow para um caso.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `wfId` | string | Workflow identificado |
| `version` | number | Versão publicada fixada na execução |
| `stages` | array | Etapas da versão publicada |
| `stageIndex` | number | Índice da etapa atual |
| `started` | boolean | Se o workflow foi iniciado |
| `resumed` | boolean | Se foi uma retomada de execução pausada |
| `startedAt` | string | Timestamp de início (ISO) |
| `pausedMs` | number | Milissegundos acumulados em pausa |
| `pausedAt` | string | Timestamp da última pausa (ISO) |
| `completedAt` | string | Timestamp de conclusão (ISO) |
| `checks` | object | Checklist concluído por etapa |
| `evidence` | object | Evidências anexadas por etapa `{name, size, type, at}` |
| `approved` | array | IDs de etapas aprovadas pelo gestor |
| `visited` | array | IDs de etapas já visitadas/marcadas como concluídas |
| `requestId` | string | ID da solicitação de autorização pendente (se houver) |
| `lastTransition` | object | Última transição tomada `{from, to, when, at}` |

### 5. Timer

O tempo de execução é calculado a partir de marcos temporais:

- `activeMinutes(case)`: Tempo ativo desde o início, descontando pausas
- `pausedMinutes(case)`: Tempo total em pausa
- `syncCaseTimes(case)`: Sincroniza `case.a` (tempo ativo) a partir do run

**Escala:** `TIME_SCALE = 60` (1 segundo real = 1 minuto simulado)

## Funções Principais

### Execução de Workflow

- `startWorkflow(case)`: Inicia execução, resetando para a primeira etapa da versão fixada
- `completeStep(case)`: Conclui etapa atual, valida checklist/evidência/autorização, escolhe caminho de transição
- `applyStageCompletion(transitionId)`: Aplica conclusão de etapa, suporta jumps entre etapas via transições
- `markEvidence(input)`: Anexa evidência (arquivo) à etapa corrente, armazena `{name, size, type, at}`
- `toggleStageCheck(i, checked)`: Marca/desmarca item do checklist

### Autorização Gerencial

- `requestApproval()`: Técnico solicita autorização para etapa com aprovação
- `pendingRequests()`: Retorna solicitações pendentes
- `updateRequestBadge()`: Atualiza contador visual na navbar
- `findPendingRequest(case, type)`: Encontra solicitação pendente para um caso
- `applyRequestResolution(req, decision, justification, actor)`: Aplica aprovação ou rejeição
- `resolveRequest(id, decision, justification)`: Resolve solicitação pelo ID

### Testes e Finalização

- `createTestRun(wfId)`: Cria novo caso de teste a partir de workflow publicado
- `saveTests()`: Registra resultados dos testes finais
- `saveSolution()`: Registra solução aplicada e procedimentos
- `finishCase()`: Finaliza o caso, registra dados finais

### Manager Screen

- `renderRequests()`: Renderiza painel de solicitações gerenciais
- `openRequestDecision(id, decision)`: Abre modal de decisão (aprovar/rejeitar)
- `resolveRequest(id, decision, justification)`: Resolve solicitação e atualiza estado do caso

### Builder (Construtor de Workflow)

- `addTransition()`: Adiciona caminho condicional entre etapas
- `setTransitionField()`: Define campos da transição (when, target)
- `removeTransition()`: Remove transição existente
- `validateWf(w)`: Valida workflow antes de publicar
- `publishWf()`: Publica nova versão do workflow

## Contratos de API (Endpoints Simulados)

### Workflow Management

- `GET /workflows` - Lista workflows (filtrado por status, categoria)
- `POST /workflows` - Cria novo workflow rascunho
- `GET /workflows/{id}` - Obtém workflow por ID
- `PUT /workflows/{id}` - Atualiza workflow rascunho
- `POST /workflows/{id}/publish` - Publica nova versão
- `POST /workflows/{id}/duplicate` - Duplica workflow

### Case Management

- `GET /cases` - Lista casos (com filtros de período, equipe, workflow)
- `GET /cases/{id}` - Obtém caso por ID com execução corrente
- `POST /cases` - Cria novo caso (atribui workflow)
- `PUT /cases/{id}` - Atualiza caso (status, prioridade, reatribuição)
- `POST /cases/{id}/execute` - Inicia execução do workflow

### Authorization

- `POST /requests` - Cria nova solicitação de autorização
- `GET /requests` - Lista solicitações (filtrado por status, tipo)
- `PUT /requests/{id}` - Aprova ou rejeita solicitação
- `DELETE /requests/{id}` - Cancela solicitação

### Events & Audit

- `GET /events` - Lista eventos do sistema
- `POST /events` - Registra novo evento (auditável)
- `GET /cases/{id}/events` - Lista eventos do caso

## Fluxos de Trabalho Principais

### 1. Execução Normal

1. Técnico acessa checklist inicial
2. `startWorkflow()` → workflow inicia na etapa 0 da versão publicada
3. Técnico executa etapas, registrando checklist e evidências
4. `completeStep()` → valida e avança; se houver transições configuradas, mostra escolha de caminho
5. Se etapa exigir autorização: `requestApproval()` → caso vai para `Aguardando autorização`
6. Gestor acessa `g-solicitacoes` → vê solicitações pendentes
7. Gestor aprova/rejeita → caso retorna a `Em execução` ou `Retrabalho`
8. Quando todas etapas concluídas: `finishCase()` → caso marcado como `Concluído`

### 2. Pausa e Retomada

1. Técnico clica em `Pausar execução`
2. `openModal('pausa')` → registra motivo da pausa
3. `paused = true` → timer pausa, `run.pausedAt` definido
4. Técnico clica em `Retomar execução`
5. `paused = false` → `run.pausedMs` acumulado, `run.pausedAt` limpo
6. Execução continua a partir da etapa pausada

### 3. Criação de Caso de Teste

1. Gestor abre construtor → `createTestRun(wfId)`
2. Novo caso criado com workflow versão fixada
3. `ACTIVE_CASE_ID` atualizado para novo caso
4. Técnico executa testes em tela dedicada

## Persistência

- **localStorage**: Workflows (`opintel.workflows.v3`), Filtros (`opintel.filters.v1`)
- **Em memória**: Casos (`CASES`), Execuções (`RUNS`), Solicitações (`REQUESTS`), Eventos (`events`)
- **Sessão**: Dados persistem enquanto o navegador estiver aberto; `localStorage` mantém entre recarregamentos
- "Restaurar demo" substitui workflows pelo seed original, mas não afeta casos e eventos da sessão

## Seed de Dados Iniciais

O protótipo vem com workflowsseed pré-configurados:

- `wf-manutencao`: Manutenção de computador (6 etapas, versão 3 publicada)
- `wf-periferico`: Troca de periférico (4 etapas, versão 2 publicada)
- `wf-software`: Instalação de software (5 etapas, versão 1 publicada)
- `wf-predial`: Manutenção predial (3 etapas, rascunho, não publicado)

Cases seed incluem: CASE-1045 a CASE-1047, CASE-1041 a CASE-1044, CASE-1038, CASE-1036, CASE-1033, CASE-1029.

Transições seed no estágio `s-diag`:
- `tr-diag-backup`: Quando "Backup e formatação" → etapa `s-backup`
- `tr-diag-install`: Quando "Instalação sem formatação" → etapa `s-install`
- `tr-diag-config`: Quando "Ajuste de configuração" → etapa `s-config`

Solicitação seed: `req-seed-1038` para `CASE-1038`, tipo `authorization`, status `pending`, etapa `Autorização`.