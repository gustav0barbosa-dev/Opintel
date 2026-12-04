# OpIntel - Estrutura Principal da Plataforma

## 1. Visão Geral da Arquitetura

A plataforma OpIntel adota uma arquitetura modular monólita, separando três conceitos fundamentais, conforme definido no levantamento do fluxo de trabalho SPPREV:

### 1.1 Fluxo de Trabalho (Workflow Definition)
Define o processo e suas regras.
- **Exemplo**: Fluxo de Trabalho SPPREV - Gestão de Atendimento de Tickets
- Responsável por: Etapas, transições, versionamento, publicação, regras de avanço
- **Decisão arquitetural**: O WorkflowDefinition é o modelo configurável; após publicação, gera-se uma WorkflowVersion imutável

### 1.2 Versão de Workflow (WorkflowVersion)
Versão publicada e imutável de um fluxo.
- **Exemplo**: Versão 1.0 do SPPREV - Atendimento
- Responsável por: Snapshot configurado na publicação, vinculado a tickets/insstances em andamento
- **Decisão**: A instância guarda o workflowVersionId, não um número simples. Isso permite várias empresas e fluxos com números de versão sobrepostos.

### 1.3 Instância de Execução (WorkflowInstance)
Execução concreta de um workflow para um ticket/case.
- Responsável por: Estado atual, stage currentId, timestamps, status, isolamento por organização
- **Decisão**: Não carrega listas completas de tasks, approvals, dependencies, events. Estes são consultados separadamente via repositórios. A instância foca em seu estado principal e referências leves.

### 1.4 Ticket / Caso (Case)
Registro da solicitação, solicitante, prioridade, mensagens, anexos e histórico.
- **Terminologia oficial**: **Case** é o termo canônico no domínio; "Ticket" é o nome de uso na interface
- **Exemplo**: Case de suporte ao SIGEPREV passa por: triagem, atribuição a analista, aprovação de supervisor, aguardo de dependência externa, registro de solução, validação pelo solicitante
- O case permanece o mesmo durante todo o percurso, mas suas tarefas, responsáveis e etapas mudam
- **Isolamento multiempresa**: Todo case pertence a uma organização (tenant), e operações respeitam esse contexto

### 1.5 Tarefa (Task)
Trabalho atribuído a uma pessoa ou equipe em uma etapa específica.
- Responsável por: Atribuição, reatribuição, início, conclusão, retorno, registro de atividades e evidências
- **Princípio**: Tarefas são persistidas e consultadas separadamente da WorkflowInstance, através de seus próprios repositórios e APIs

---\n\n## 2. Modelo de Dados Consolidado

### 2.1 Entidades Principais (Consolidadas)

#### 2.1.1 Organization (Organização - Termo Canônico)
```yaml
id: string              # Identificador único (ex: org-001)
name: string            # Razão social (ex: Acme Corp)
subdomain: string       # Subdomínio para API (ex: acme)
status: enum {Ativo, Inativo, Suspenso}
plan: enum {Gratis, Pro, Enterprise}
createdAt: datetime
updatedAt: datetime
```

#### 2.1.2 WorkflowDefinition (Definição de Fluxo)
```yaml
id: string              # Identificador único (ex: wf-spprev-atendimento)
name: string            # Nome do fluxo (ex: SPPREV - Atendimento)
category: string        # Categoria (ex: Gestão de Atendimento)
description: string     # Descrição detalhada
owner: string           # Equipe responsável
sla: number             # SLA total em horas
status: enum {Rascunho, Publicado}
version: number         # Número de versão (para exibição/referência interna)
dirty: boolean          # Indica alterações não salvas
history: array          # Histórico de rascunhos {version, at, by, note}
stages: WorkflowStage[]  # Etapas configuradas (só editáveis se status=Rascunho)
published: WorkflowVersion[]  # Versões publicadas (imutáveis, geradas em publish)
```

#### 2.1.3 WorkflowVersion (Versão Publicada - Invariante Central)
```yaml
id: string              # Identificador único da versão (ex: wf-spprev-atendimento-v1)
workflowDefinitionId: string  # Ligação ao WorkflowDefinition "pai"
versionNumber: number   # Número de versão (1, 2, 3...) - para exibição
status: enum {Rascunho, Publicado, Arquivado}
publishedAt: datetime   # Timestamp da publicação (imutável)
snapshot: WorkflowStageSnapshot  # Snapshot congelado da configuração na publicação
history: array          # Histórico de publicações {versionNumber, at, by, note}
```

**Regra invariante**: Uma WorkflowVersion publicada NÃO pode receber alterações estruturais. O fluxo correto é:
WorkflowDefinition (rascourho) → Validar → Publicar → Gerar WorkflowVersion (imutável) → Vincular tickets/insstances

#### 2.1.4 WorkflowStage (Etapa Configurada - dentro de uma WorkflowVersion)
```yaml
id: string              # Identificador da etapa
name: string            # Nome da etapa (ex: Abertura, Triagem, Classificação)
description: string     # Instrução/descrição da etapa
team: string            # Equipe responsável
sla: number             # SLA da etapa em horas
approval: boolean       # Exige aprovação gerencial para avançar (consumo UI)
evidence: boolean       # Exige evidência (foto/arquivo) (consumo UI)
checklist: string[]     # Itens de checklist obrigatórios (consumo UI)
type: enum {Abertura, Triagem, Classificação, Atribuição, Execução, Aprovação, Aguardando informação, Dependência externa, Validação, Retrabalho, Encerramento}
transitions: WorkflowTransition[]
```

#### 2.1.5 WorkflowStageDefinition (Definição Pura da Etapa)
```yaml
# Este conceito separa a definição comportamental da etapa configurada
# É usado internamente para evolução do modelo sem ruptura
id: string
workflowVersionId: string
name: string
description: string
stageKind: enum {Abertura, Triagem, Classificação, Atribuição, Execução, Aprovação, Aguardando informação, Dependência externa, Validação, Retrabalho, Encerramento}
policies: {  # Políticas projetadas para evolução futura
  approvalPolicy?: { type: 'single' | 'multiple' | 'role_based'; roles?: string[] }
  evidencePolicy?: { required: boolean; type?: string; minSize?: number }
  checklistPolicy?: { items: string[]; conditional: boolean }
  assignmentPolicy?: { type: 'team' | 'individual'; defaultTeam?: string }
  slaPolicy?: { hours: number; pauseAllowed: boolean }
}
```

**Decisão**: O WorkflowStage usado no protótipo/consumo UI tem os campos basics (approval, evidence, checklist) para viabilidade imediata. O WorkflowStageDefinition existe como extensão futura - o modelo permite essa evolução sem quebrar o existente.

#### 2.1.6 WorkflowTransition (Transição entre Etapas - dentro de WorkflowVersion)
```yaml
id: string              # Identificador da transição
sourceStageId: string   # ID explícito da etapa de origem
targetStageId: string   # ID explícito da etapa de destino
condition: StructuredCondition  # Condição estruturada (FIELD_EQUALS, etc.)
requiredApprovals: array  # IDs de papéis/usuários necessáveis
requiredEvidence: boolean   # Se exige evidência
requiredDependencies: array  # IDs de dependências externas obrigatórias
mandatoryChecklist: array  # Itens de checklist obrigatórios
```

#### 2.1.7 StructuredCondition (Condição Estruturada para Transição)
```yaml
type: enum {FIELD_EQUALS, FIELD_NOT_EQUALS, FIELD_GREATER_THAN, FIELD_LESS_THAN, CUSTOM}
field: string           # Nome do campo a ser avaliado (ex: "diagnosticResult", "priority", "slaMet")
operator: enum {EQUALS, NOT_EQUALS, GREATER_THAN, LESS_THAN}  # Númerico: GREATER_THAN, LESS_THAN
value: string | number  # Valor esperado para comparação
description?: string    # Descrição amigável para o gestor (apenas UI, não usada no backend)
```

#### 2.1.7 Case (Ticket / Caso - Termino Canônico)
```yaml
id: string              # Identificador único (ex: CASE-1038)
workflowId: string      # ID do WorkflowDefinition associado
workflowVersionId: string # Versão fixada na abertura (imutável para execução)
organizationId: string  # Isolamento multiempresa - OBRIGATÓRIO
solicitante: string     # Quem abriu o ticket
equipamento?: string    # Equipamento patrimonial (ex: PC-1045)
responsavel?: string    # Técnico responsável atual
prioridade: enum {Alta, Média, Baixa}
status: enum {Aberto, Em_tríade, Classificado, Atribuido, Em_execução, Aguardando_acao, Concluido, Cancelado}
categoria?: string      # Categoria do atendimento (ex: SIGEPREV)
criticidade?: enum {Baixa, Média, Alta}
prazo?: string          # Data/hora do prazo (nullable)
dataCriacao: datetime
dataSoluction?: datetime # Nullable
dataFechamento?: datetime # Nullable
tipoFechamento: enum {Manual, Automatico, Validacao, Retrabalho}
reworkCount: number     # Contador de ciclos de retrabalho
historico: array        # Log de eventos/mudens (eventos de domínio, não apenas auditoria)
anexos: array           # Arquivos relacionados
mensagens: array        # Comunicações públicas ou internas
workflowStageId?: string # Etapa corrente (referência leve)
```

**Estados Oficiais do Domínio (codes estáveis, traduzidos na interface):**
- `Aberto` - Ticket recém-criado, primeira etapa
- `Em_tríade` - Em processo de triagem inicial
- `Classificado` - Categoria e criticidade definidas
- `Atribuido` - Responsável designado
- `Em_execução` - Trabalho em andamento
- `Aguardando_acao` - Aguardando alguma ação (solicitação de info, aprovação, dependência)
- `Concluido` - Ciclo finalizado com sucesso
- `Cancelado` - Descontinuado antes do fechamento

#### 2.1.8 Request (Solicitação Gerencial)
```yaml
id: string              # Identificador único (ex: req-seed-1038)
caseId: string          # ID do Case associado
workflowVersionId: string # Versão do workflow afetada
type: enum {authorization, clarification, escalation}
stageId?: string        # ID da etapa afetada (nullable)
stageName?: string      # Nome da etapa afetada
status: enum {pending, approved, rejected}
requestedBy: string     # Quem solicitou
requestedAt: datetime
justification: string
resolvedBy?: string     # Quem aprovou/rejeitou (nullable enquanto pending)
resolvedAt?: datetime   # Nullable enquanto pending
resolution?: string
```

#### 2.1.9 Task (Tarefa)
```yaml
id: string              # Identificador único
caseId: string          # ID do Case associado
workflowVersionId: string # Versão do workflow na qual a tarefa foi criada
workflowStageId: string # ID da etapa onde a tarefa existe
assignedTo: string      # Usuário ou equipe responsável
status: enum {Pending, In_progress, Completed, Returned, Reassigned}
startedAt?: datetime    # Nullable
completedAt?: datetime  # Nullable
description?: string    # Descrição detalhada da tarefa
checklist: string[]     # Itens de checklist
evidence?: object       # {name, size, type, at} (nullable) - registrado quando concluído
blockers: string[]      # Bloqueadores identificados
priority: number        # Prioridade 1-5
```

#### 2.1.10 ExternalDependency (Dependência Externa)
```yaml
id: string
caseId: string
type: enum {RDM, deploy, mudança_infra, fornecedor, outro}
description: string
responsible: string
openedAt: datetime
expectedResolution?: datetime (nullable)
resolvedAt?: datetime (nullable)
status: enum {Aberta, Em_andamento, Resolvida, Cancelada}
eventos: array
```

#### 2.1.11 Approval (Aprovação)
```yaml
id: string
caseId: string
workflowStageId: string
type: enum {aprovacao_gerencial, prioridade, categoria, fechamento}
status: enum {pending, approved, rejected}
approvedBy?: string
approvedAt?: datetime (nullable)
justificativa: string
```

#### 2.1.12 Evento (Evento de Domínio / Auditoria)
```yaml
# Evento de domínio - representa uma mudança de estado no negócio
id: string
type: enum {CaseCreated, CaseClosed, StageTransition, TaskAssigned, TaskStarted, TaskCompleted, TaskReturned, ApprovalGranted, SolutionRegistered, CaseClosedAutomatically, ExceptionTriggered, ReworkInitiated}
actor: string           # Quem gerou o evento (usuário, sistema)
occurredAt: datetime    # Data/hora do evento
payload: object         # Dados adicionais (varia por tipo)
previousState: string   # Estado antes do evento
newState: string        # Estado após o evento
justificativa?: string  # Justificativa quando aplicável

# Evento de auditoria - registro técnico para compliance
auditEventId: string
loggedAt: datetime
loggedBy: string
operation: string       # INSERT, UPDATE, DELETE
affectedEntity: string  # Case, Task, Approval, etc.
affectedId: string
```

---

## 3. Configurações Principais (Consolidadas)

### 3.1 Time Scale (Escala de Tempo)
```typescript
// Escala temporal: 1 segundo real = 1 minuto simulado
export const TIME_SCALE = 60;

// Fatores de conversão
export const MILLISECONDS_PER_SIMULATED_MINUTE = 60000; // 60s * 1000
export const MILLISECONDS_PER_SIMULATED_HOUR = 3600000; // 60 min * 60000
export const MILLISECONDS_PER_SIMULATED_DAY = 86400000; // 24h * 3600000
```

### 3.2 Estados Oficiais do Ticket (Codes estáveis)
```typescript
export enum CaseStatus {
  Aberto = 'Aberto',
  Em_tríade = 'Em_tríade', 
  Classificado = 'Classificado',
  Atribuido = 'Atribuido',
  Em_execução = 'Em_execução',
  Aguardando_acao = 'Aguardando_acao',
  Concluido = 'Concluido',
  Cancelado = 'Cancelado',
}

// Transições permitidas por estado (regra de negócio)
export const ALLOWED_CASE_TRANSITIONS: Record<CaseStatus, CaseStatus[]> = {
  [CaseStatus.Aberto]: [CaseStatus.Em_tríade, CaseStatus.Cancelado],
  [CaseStatus.Em_tríade]: [CaseStatus.Classificado, CaseStatus.Aberto],
  [CaseStatus.Classificado]: [CaseStatus.Atribuido, CaseStatus.Em_tríade],
  [CaseStatus.Atribuido]: [CaseStatus.Em_execução, CaseStatus.Classificado],
  [CaseStatus.Em_execução]: [CaseStatus.Aguardando_acao, CaseStatus.Retrabalho, CaseStatus.Cancelado],
  [CaseStatus.Aguardando_acao]: [CaseStatus.Em_execução, CaseStatus.Concluido, CaseStatus.Cancelado],
  [CaseStatus.Concluido]: [], // Estado terminal
  [CaseStatus.Cancelado]: [], // Estado terminal
};
```

### 3.3 Estados da Tarefa (Codes estáveis)
```typescript
export enum TaskStatus {
  Pending = 'Pending',
  In_progress = 'In_progress',
  Completed = 'Completed',
  Returned = 'Returned',
  Reassigned = 'Reassigned',
}

// Transições permitidas por estado de tarefa
export const TASK_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  [TaskStatus.Pending]: [TaskStatus.In_progress, TaskStatus.Reassigned],
  [TaskStatus.In_progress]: [TaskStatus.Completed, TaskStatus.Returned, TaskStatus.Reassigned],
  [TaskStatus.Completed]: [],
  [TaskStatus.Returned]: [TaskStatus.In_progress, TaskStatus.Reassigned],
  [TaskStatus.Reassigned]: [TaskStatus.In_progress, TaskStatus.Pending],
};
```

### 3.4 Tipos de Etapa (Stage Type - codes estáveis)
```typescript
export enum StageType {
  Abertura = 'Abertura',
  Triagem = 'Triagem',
  Classificação = 'Classificação',
  Atribuição = 'Atribuição',
  Execução = 'Execução',
  Aprovação = 'Aprovação',
  Aguardando_informacao = 'Aguardando informação',
  Dependencia_externa = 'Dependência externa',
  Validação = 'Validação',
  Retrabalho = 'Retrabalho',
  Encerramento = 'Encerramento',
}
```

### 3.5 Exceções Operacionais (E1-E11)
```typescript
export enum OperationalException {
  E1 = 'E1', // Criticidade ajustada pela matriz de SLA
  E2 = 'E2', // Categoria corrigida pela coordenação
  E3 = 'E3', // Pedido de prioridade
  E4 = 'E4', // Retorno de tarefa sem autorização
  E5 = 'E5', // Aguardando confirmação do usuário
  E6 = 'E6', // Aguardando deploy/RDM
  E7 = 'E7', // Delegação por ausência
  E8 = 'E8', // Devolvido ao suporte há mais de 8 dias
  E9 = 'E9', // Fechamento automático às 19h
  E10 = 'E10', // Retrabalho com duas ou mais soluções
  E11 = 'E11', // Retorno após mais de 14 dias
}
```

### 3.6 Regras de Negócio (RN-01 a RN-10)
```typescript
export enum BusinessRule {
  RN01 = 'RN-01', // Ticket deve transitar por todas as etapas obrigatórias em ordem sequencial
  RN02 = 'RN-02', // Validação da solicitante é obrigatória antes do fechamento (exeto fechamento automático)
  RN03 = 'RN-03', // Criticidade e prioridade só podem ser alteradas pela equipe de triagem/coordenação
  RN04 = 'RN-04', // Pedidos de alteração de prioridade/criticidade devem ser registrados com justificativa
  RN05 = 'RN-05', // Tempo de espera em etapas de dependência/aprovação não compõe tempo técnico ativo do SLA
  RN06 = 'RN-06', // Retrabalho deve ser registrado com número da tentativa, solução anterior e motivo
  RN07 = 'RN-07', // Retornos dentro de 14 dias reabrem o caso original; após 14 dias, novo ticket vinculado
  RN08 = 'RN-08', // Fechamento automático às 19h só se solução registrada e sem reclamação do solicitante
  RN09 = 'RN-09', // Eventos de domínio devem registrar: tipo, ator, data/hora, descrição, estado anterior/posterior, justificativa
  RN10 = 'RN-10', // Vinculação de tickets deve preservar histórico do ticket anterior e estabelecer relação "filho" ao "pai"
}
```

### 3.7 Permissões por Etapa e Ação (Políticas configuráveis)
```typescript
export interface PermissionPolicy {
  stageType: StageType;
  papel: string;
  acoes: string[]; // Array de ações permitidas (em vez de string única)
}

// Definições de permissões padrão (configuráveis via admin)
export const DEFAULT_PERMISSIONS: PermissionPolicy[] = [
  {
    stageType: StageType.Abertura,
    papel: 'Solicitante',
    acoes: ['criar_ticket', 'acompanhar_ticket'],
  },
  {
    stageType: StageType.Triagem,
    papel: 'Triagem',
    acoes: ['editar_classificacao', 'solicitar_informacao'],
  },
  {
    stageType: StageType.Execução,
    papel: 'Analista',
    acoes: ['registrar_atividades', 'registrar_evidencias', 'registrar_solucao'],
  },
  {
    stageType: StageType.Aprovação,
    papel: 'Supervisor',
    acoes: ['aprovar', 'rejeitar'],
  },
  {
    stageType: StageType.Encerramento,
    papel: 'Gestor',
    acoes: ['fechar_conforme_politica'],
  },
];
```

### 3.8 SLA Configurações por Etapa (Exemplo SPPREV)
```typescript
export const SLA_CONFIGURATIONS: Record<StageType, number> = {
  [StageType.Abertura]: 1,
  [StageType.Triagem]: 2,
  [StageType.Classificação]: 2,
  [StageType.Atribuição]: 1,
  [StageType.Execução]: 8,
  [StageType.Aprovação]: 3,
  [StageType.Aguardando_informacao]: 5,
  [StageType.Dependencia_externa]: 10,
  [StageType.Validação]: 3,
  [StageType.Retrabalho]: 5,
  [StageType.Encerramento]: 1,
};
```

### 3.9 Checklist Padrão por Tipo de Etapa
```typescript
export const CHECKLIST_DEFAULTS: Record<StageType, string[]> = {
  [StageType.Abertura]: ['Identificar demanda', 'Preencher formulário'],
  [StageType.Triagem]: ['Verificar completude', 'Classificar categoria'],
  [StageType.Classificação]: ['Definir categoria SIGEPREV', 'Definir criticidade'],
  [StageType.Atribuição]: ['Designar responsável'],
  [StageType.Execução]: ['Executar atividades', 'Registrar evidências'],
  [StageType.Aprovação]: [],
  [StageType.Aguardando_informacao]: ['Solicitar informação ao solicitante'],
  [StageType.Dependencia_externa]: ['Registrar dependência RDM/deploy'],
  [StageType.Validação]: ['Validar solução técnica'],
  [StageType.Retrabalho]: ['Nova solução', 'Motivo do retrabalho'],
  [StageType.Encerramento]: ['Confirmar fechamento'],
};
```

---

## 4. APIs Principais (Consolidadas e Organizadas)

### 4.1 Organização e Autenticação
```http
POST   /api/v1/organizations                    # Cadastro de nova organização
GET    /api/v1/organizations                    # Listar organizações (admin)
GET    /api/v1/organizations/{id}               # Obter organização específica
POST   /api/v1/auth/login                       # Autenticação de usuário
POST   /api/v1/auth/refresh                     # Atualizar token de sessão
GET    /api/v1/users                            # Listar usuários da organização ativa
POST   /api/v1/organizations/{id}/members       # Conceder acesso a membro/usuário
PATCH  /api/v1/organizations/{id}/members/{userId}  # Atualizar permissões de membro
DELETE /api/v1/organizations/{id}/members/{userId}  # Remover membro
```

### 4.2 Administração de Fluxos
```http
POST   /api/v1/workflows                        # Criar novo fluxo (sempre em Rascunho)
GET    /api/v1/workflows                        # Listar fluxos da organização cliente
GET    /api/v1/workflows/{id}                   # Obter definição de um fluxo
PUT    /api/v1/workflows/{id}                   # Atualizar definição (apenas se status=Rascunho)
GET    /api/v1/workflows/{id}/versions          # Listar todas as versões (rascunho + publicadas)
GET    /api/v1/workflows/{id}/versions/{versionId}  # Obter versão específica
POST   /api/v1/workflows/{id}/publish           # Validar rascunho e publicar → gera WorkflowVersion imutável
# NÃO alterar versão publicada via stages - criar nova versão em vez disso
```

### 4.3 Etapas e Transições (edição de rascunho/novas versões)
```http
GET    /api/v1/workflows/{id}/versions/{versionId}/stages  # Listar etapas de uma versão (somente leitura se publicada)
PUT   /api/v1/workflow-versions/{versionId}/stages       # Atualizar etapas (APENAS se versão em Rascunho)
POST  /api/v1/workflow-versions/{versionId}/stages       # Adicionar nova etapa (APENAS se versão em Rascunho)
PUT   /api/v1/workflow-versions/{versionId}/transitions  # Atualizar transições (APENAS se versão em Rascunho)
```

**Regra de versionamento**: Após publicação, a WorkflowVersion é imutável. Alterações exigem criar novo rascunho ou nova versão.

### 4.4 Tarefas (com escopo organizacional)
```http
GET    /api/v1/tasks                            # Listar tarefas com escopo organizacional (filtros aplicam no backend)
GET    /api/v1/tasks/my-tasks                   # Listar tarefas do usuário logado (within organization context)
GET    /api/v1/tasks/{id}                       # Obter tarefa específica
POST   /api/v1/tasks                            # Criar nova tarefa (dentro de contexto de workflow/etapa/org)
GET    /api/v1/tasks/my-tasks?status=Pending&priority=Alta  # Com filtros de escopo
POST   /api/v1/tasks/{id}/assign                # Atribuir tarefa a usuário/equipe
POST   /api/v1/tasks/{id}/start                 # Iniciar execução da tarefa
POST   /api/v1/tasks/{id}/complete              # Concluir tarefa
POST   /api/v1/tasks/{id}/return                # Retornar tarefa para etapa anterior ou reatribuir
```

**Escopo Organizacional**: O backend aplica filtro por organização ativa do usuário logado. `GET /api/v1/tasks` nunca retorna tarefas de outras organizações.

### 4.5 Execução do Workflow
```http
GET    /api/v1/tickets/{id}/workflow            # Obter instância de workflow associada ao ticket
POST   /api/v1/workflow-instances/{id}/transition  # Avançar para próxima etapa (valida permissões, SLA, condições)
GET    /api/v1/workflow-instances/{id}/history  # Obter histórico de eventos/transições do workflow
```

### 4.6 Aprovações e Dependências
```http
POST   /api/v1/approvals                        # Criar nova solicitação de aprovação
POST   /api/v1/approvals/{id}/approve           # Aprovar solicitação gerencial
POST   /api/v1/approvals/{id}/reject            # Rejeitar solicitação gerencial
POST   /api/v1/dependencies                       # Criar nova dependência externa
PATCH  /api/v1/dependencies/{id}/resolve        # Resolver/confirmar dependência externa
```

### 4.7 Tickets / Casos
```http
GET    /api/v1/tickets                          # Listar tickets com filtros (escopo organizacional obrigatório)
GET    /api/v1/tickets/{id}                     # Obter detalhes de um ticket específico
PATCH  /api/v1/tickets/{id}/fechar              # Fechar ticket (respectar permissões e tipoFechamento)
PATCH  /api/v1/tickets/{id}/cancelar            # Cancelar ticket
POST   /api/v1/tickets/{id}/relacionar          # Criar relação de vinculação entre tickets (pai/filho)
POST   /api/v1/tickets                          # Criar novo ticket (associa instância de workflow da versão fixada)
PATCH  /api/v1/tickets/{id}/atualizar           # Editar ticket (respectar permissões de etapa e campos protegidos - RN-03)
```

### 4.8 Mensagens e Anexos
```http
GET    /api/v1/tickets/{id}/messages            # Listar mensagens do ticket
POST   /api/v1/tickets/{id}/messages            # Enviar nova mensagem
GET    /api/v1/tickets/{id}/anexos              # Listar anexos do ticket
POST   /api/v1/tickets/{id}/anexos              # Fazer upload de novo anexo
PATCH  /api/v1/tickets/{id}/anexos/{anexoId}    # Remover anexo
```

### 4.9 Permissões e Perfis de Usuário
```http
GET    /api/v1/permissions/meu-perfil           # Permissões do usuário logado (contexto organizacional)
GET    /api/v1/permissions/etapa/{stageId}       # Permissões por etapa (o que o usuário pode fazer no contexto)
```

---

## 5. Integração com o Protótipo V5 (Próxima Iteração)

### 5.1 Mapping do Protótipo para a Plataforma

| Protótipo V4 | Plataforma Correspondente | Observação |
|--------------|--------------------------|------------|
| REQUESTS model | Entidade Request + API endpoints | Manter req-seed-1038 como caso de teste |
| TIME_SCALE=60 | Configuração de escala de tempo nos serviços | Manter conversão 1s real = 1min simulado |
| runFor() com visited/startedAt | WorkflowInstance com timestamps | Substituir stageIndex por currentStageId |
| startWorkflow() resetando stage 0 | Criar WorkflowInstance ao abrir ticket | Vincular ao workflowVersionId fixado |
| completeStep/applyStageCompletion | Transição de etapa no workflow | Validar conditions estruturadas, permissões, SLA, aprovações |
| markEvidence armazenando metadata | Entidade Task com evidence: {name, size, type, at} | Manter estrutura |
| createTestRun() | Endpoint POST /api/v1/workflows/{id}/test | Opcional para validações |
| CASES.forEach(c=>runFor(c)) | Inicializar runs para todos os cases | Manter, mas usar workflowVersionId |
| reqBadge + g-solicitacoes | API + tela de solicitações gerenciais | Manter com escopo organizacional |
| openCaseExecution(id) | GET /api/v1/tickets/{id}/workflow | Manter |
| Builder transition UI | POST /api/v1/workflow-versions/{versionId}/transitions | Usar condições estruturadas em vez de texto livre |

### 5.2 Migração de Conceitos do V4 para V5

| Conceito V4 | Conceito V5 | Ação |
|-------------|-------------|------|
| WorkflowStage com approval/evidence/booleans | WorkflowStage + WorkflowStageDefinition | Adicionar campos de política para evolução futura |
| stageIndex: number | currentStageId: string + referência | Corrigir fragilidade com caminhos condicionais |
| workflowVersion: number | workflowVersionId: string + WorkflowVersion entity | Implementar versionamento imutável com snapshots |
| "when": string livre | WorkflowTransitionCondition estruturado | Substituir por condição declarativa validada |
| Task carregado dentro de WorkflowInstance | Task consultada separadamente | Refatorar persistência e queries |
| Case/Ticket terminologia misturada | Case (termino canônico), Ticket (interface) | Definir oficial e migrar referências |
| Eventos misturados (domínio + auditoria) | Evento de Domínio + Evento de Auditoria | Separar tipos e finalidades |

---

## 6. Estrutura de Pastas (Monorepo)

A raiz `OpIntel/` é a fonte canônica do projeto. A antiga pasta interna
`opintel/` foi consolidada e removida; não recriar cópias de `backend/`,
`frontend/` ou `docs/`.

```
OpIntel/
├── .github/workflows/          # backend-ci.yml, frontend-ci.yml
├── backend/                    # projeto Maven / Spring Boot
│   ├── .mvn/wrapper/
│   ├── mvnw / mvnw.cmd
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/opintel/
│       │   ├── OpintelApplication.java
│       │   ├── domain/         # entidades JPA
│       │   ├── repository/     # repositórios Spring Data
│       │   └── shared/api/     # endpoints compartilhados
│       ├── main/resources/
│       │   ├── application.yml
│       │   └── db/migration/
│       └── test/java/com/opintel/
├── frontend/                   # React + TypeScript + Vite
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── src/
│       ├── app/                # App, rotas, providers, layouts
│       ├── features/           # módulos de negócio
│       ├── shared/             # componentes, hooks, serviços, tipos, utils
│       ├── assets/
│       ├── styles/
│       └── types/
├── docs/
│   ├── arquitetura/
│   │   ├── arquitetura-geral.md
│   │   ├── arquitetura-backend.md
│   │   ├── arquitetura-frontend.md
│   │   ├── modelo-de-dados-v4.md
│   │   ├── api/routes.md
│   │   ├── classes/*.ts        # modelagem de referência (não é código Java)
│   │   ├── diagramas/
│   │   └── decisoes-arquiteturais/
│   ├── requisitos/
│   ├── casos-de-uso/
│   ├── desenvolvimento/
│   ├── prototipo/
│   ├── documentacao/
│   └── arquivo/                # material histórico (V2/V3)
├── infrastructure/
│   ├── docker/
│   ├── database/postgres/
│   └── ci/github-actions/
├── .env.example
├── .editorconfig
├── .gitignore
└── README.md
```

---

## 7. Roadmap de Desenvolvimento (Atualizado)

### Fase 1 - Base (Sprints 1-2) ✅
```text
[√] Estrutura de pastas e configurações principais
[√] Modelos de dados consolidados (Organization, WorkflowDefinition, WorkflowVersion, Case, Request, Task)
[√] API REST básica (CRUD de organizações, fluxos, tickets, tasks com escopo)
[√] Autenticação simulada (login/demo) com escopo organizacional
[√] Protótipo HTML V4 funcional (compatível com novas APIs)
[√] Integração com caso de uso SPPREV (documentado, mapeamento de stage types)
```

### Fase 2 - Core (Sprints 3-4) 🔄
```text
[ ] Motor de workflow versionado
  - Criar service que gerencia WorkflowInstance por caseId e workflowVersionId
  - Versionamento: workflowVersionId fixado na criação do case, vinculado a WorkflowVersion imutável
  - Instância não carrega tasks/approvals/dependencies/events integralmente
[ ] API completa de tarefas com escopo organizacional
  - assign, start, complete, return com validação de permissões por etapa
[ ] Sistema de aprovações gerenciais
  - Vincular aprovações ao case e stage, com histórico de who/when/justification
[ ] Dependências externas
  - API integrada, status tracking, resolução
[ ] Timer e indicadores de SLA
  - TIME_SCALE=60 implementado com pausa/retomada
  - SLA calculado apenas em tempo ativo (excluir pausas)
[ ] Histórico de eventos e auditoria
  - Eventos de domínio tipados (CaseCreated, StageTransition, etc.)
  - Eventos de auditoria para compliance
```
### Fase 3 - Gerencial (Sprints 5-6) 📋
```text
[ ] Dashboards de indicadores
  - SLA por etapa (cumprimento/atrraso considerando pausas)
  - Carga de trabalho por analista (apenas tarefas ativas)
  - Tempo médio por etapa (apenas tempo ativo)
  - Retrabalho e exceções (contagem E1-E11)
[ ] Filtros avançados
  - Filtro por período (data criação, data fechamento, data eventos)
  - Filtro por organização (tenant-aware)
  - Filtro por equipe/responsavel
  - Filtro por workflow/versão
  - Filtro por status e prioridade
[ ] Ações em lote
  - Reatribuir múltiplas tarefas (validation de permissões por lote)
  - Alterar prioridade em lote (respectar RN-04: registar justificativa)
  - Fechar/cancelar lote de tickets (validation de regras)
[ ] Permissões granulares por etapa
  - API para definir permissões customizadas por stage e papel
  - Validação no backend (não apenas UI)
  - RN-03: criticidade/prioridade só por equipe de triagem/coordenação
[ ] Relatórios exportáveis
  - JSON/CSV de histórico de cases
  - Relatório de SLA por workflow e versão
  - Relatório de carga de trabalho por organização
[ ] Integração Help360
  - Webhooks para sincronização de tickets existentes
  - Mapeamento de campos legacy para novo modelo
```

### Fase 4 - Evolução (Sprints 7-8) 🚀
```text
[ ] Editor visual de workflows (node-based lite)
  - Interface arrastar-soltar para WorkflowDefinition
  - Configuração de estágios e transições visuais
  - Preview e validação antes de publicar (gera WorkflowVersion)
[ ] Machine learning para predição de gargalos
  - Modelo preditor de tempos de etapa (considerando tempo ativo vs pausado)
  - Alertas de risco de atraso (SLA prestes a expirar em tempo ativo)
  - Sugestões de alocação de recursos baseada em carga
[ ] Integração com IA para sugestão de próximos passos
  - Recomendação de próxima etapa baseada em histórico (anonymized)
  - Sugestão de responsável baseado em carga e competência
[ ] Aplicativo mobile para técnicos
  - PWA ou app nativo
  - Visualização de tarefas atribuídas (filtro por meu-tasks)
  - Registro de atividades e evidências mobile (câmera, assinatura)
[ ] Notificações push
  - Notificação de nova tarefa atribuída (push notification)
  - Lembrete de SLA prestes a expirar em tempo ativo
  - Aprovação/rejeição remota (via mobile)
[ ] Multi-tenant (múltiplas organizações)
  - Isolamento de dados por organização (organizationId em cada entidade)
  - API tenant-aware (todos os endpoints recebem org context)
  - Configuração de domínio próprio por organização
```

---

## 8. Considerações Finais

A separação entre Case (demanda), Workflow (percurso), WorkflowVersion (versão publicada) e Task (trabalho distribuído) é fundamental e deve ser mantida como regra arquitetural obrigatória.

### Princípios Orientadores:

1. **Versionamento Imutável**: WorkflowVersion publicada não recebe alterações. O fluxo é: rascourho → validar → publicar → gerar versão imutável → vincular. Isso é uma das invariantes centrais do domínio.

2. **Isolamento Multiempresa (Tenant)**: Toda operação empresarial é executada dentro de um contexto organizacional validado pelo backend. O organizationId é obrigatório em todas as entidades principais (Case, Task, Approval, ExternalDependency). O backend aplica o escopo - nunca confiar em campo no frontend.

3. **Estado por Codes Estáveis**: Estados (CaseStatus, TaskStatus, StageType) utilizam códigos estáveis em inglês, traduzidos na interface (Português). Isso evita problemas de i18n e consistência em logs, auditoria e consultas.

4. **Eventos Tipados**: Eventos de domínio e auditoria possuem tipos estruturados, não strings livres. Isso permite process mining, read models e consultas temporais avançadas no futuro.

5. **Tarefas Separadas da Instância**: WorkflowInstance foca em seu estado principal (currentStageId, timestamps, status). Tarefas, aprovações, dependências e eventos são consultados via repositórios específicos, não carregados integralmente. Isso evita entidades pesadas e conflitos de persisting em execuções com muitos itens.

6. **Condições de Transição Estruturadas**: O campo "when" como texto livre é substituído por WorkflowTransitionCondition estruturada (FIELD_EQUALS, etc.). A UI pode apresentar linguagem amigável, mas o backend armazena e valida a estrutura declarativa.

7. **SLA em Tempo Ativo**: O TIME_SCALE=60 converte tempo real para simulado, mas o SLA computado considera apenas tempo ativo (excluindo pausas). O campo pausedMs na WorkflowInstance controla isso.

### Próximos Passos Imediatos:

1. **Revisar TypeScript classes** com base no modelo consolidado (já iniciado - classes atualizadas)
2. **Ajustar protótipo HTML** para consumir novos contratos de API (estruturas de condition, versionId, organizationId)
3. **Implementar motor de workflow versão simplificado** com as novas regras de versionamento e stageId
4. **Validar 46 checks** do harness com o modelo consolidado (alguns podem mudar de status, mas a base permanece)
5. **Criar seed de dados** de teste com organizações, workflows, versions e cases para validar o modelo

---

### Histórico de Revisões

**V1.0** - Arquitetura inicial (conceitual, com inconsistências identificadas)
**V1.1** - Consolidação de modelo (este documento)
  - Termos canônicos definidos (Organization, Case, WorkflowVersion)
  - Versionamento imutável implementado (workflowVersionId + WorkflowVersion entity)
  - stageIndex substituído por currentStageId
  - Condições de transição estruturadas
  - Escopo organizacional em todas as APIs
  - Separação Task/WorkflowInstance consolidada
  - Estados em codes estáveis com tradução UI
  - Separação Evento Domínio / Evento Auditoria