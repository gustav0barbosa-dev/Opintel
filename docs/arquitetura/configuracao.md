# OpIntel - Configurações Principais

## 1. Time Scale (Escala de Tempo)

```typescript
// Escala temporal: 1 segundo real = 1 minuto simulado
export const TIME_SCALE = 60;

// Fatores de conversão
export const MILLISECONDS_PER_SIMULATED_MINUTE = 60000; // 60s * 1000
export const MILLISECONDS_PER_SIMULATED_HOUR = 3600000; // 60 min * 60000
export const MILLISECONDS_PER_SIMULATED_DAY = 86400000; // 24h * 3600000
```

---

## 2. Estados do Ticket (Workflow States)

```typescript
// Estados possíveis para o ciclo de vida do ticket
export enum TicketStatus {
  Aberto = 'Aberto',
  Em_tríade = 'Em_tríade',
  Classificado = 'Classificado',
  Atribuido = 'Atribuido',
  Em_execução = 'Em_execução',
  Aguardando_acao = 'Aguardando_acao',
  Concluido = 'Concluido',
  Cancelado = 'Cancelado',
}

// Transições permitidas por estado
export const ALLOWED_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  [TicketStatus.Aberto]: [TicketStatus.Em_tríade, TicketStatus.Cancelado],
  [TicketStatus.Em_tríade]: [TicketStatus.Classificado, TicketStatus.Aberto],
  [TicketStatus.Classificado]: [TicketStatus.Atribuido, TicketStatus.Em_tríade],
  [TicketStatus.Atribuido]: [TicketStatus.Em_execução, TicketStatus.Classificado],
  [TicketStatus.Em_execução]: [TicketStatus.Aguardando_acao, TicketStatus.Retrabalho, TicketStatus.Cancelado],
  [TicketStatus.Aguardando_acao]: [TicketStatus.Em_execução, TicketStatus.Concluido, TicketStatus.Cancelado],
  [TicketStatus.Concluido]: [], // Estado terminal
  [TicketStatus.Cancelado]: [], // Estado terminal
};
```

---

## 3. Estados da Tarefa

```typescript
// Estados possíveis para a lifecycle da tarefa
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
  [TaskStatus.Completed]: [], // Estado terminal
  [TaskStatus.Returned]: [TaskStatus.In_progress, TaskStatus.Reassigned],
  [TaskStatus.Reassigned]: [TaskStatus.In_progress, TaskStatus.Pending],
};
```

---

## 4. Tipos de Etapa (Stage Type)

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

---

## 5. Exceções Operacionais (E1-E11)

```typescript
// Exceções operacionais que podem ocorrer durante o fluxo de trabalho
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

---

## 6. Regras de Negócio (RN-01 a RN-10)

```typescript
// Regras de negócio que governam o comportamento do sistema
export enum BusinessRule {
  RN01 = 'RN-01', // Ticket deve transitar por todas as etapas obrigatórias em ordem sequencial
  RN02 = 'RN-02', // Validação da solicitante é obrigatória antes do fechamento (exeto fechamento automático)
  RN03 = 'RN-03', // Criticidade e prioridade só podem ser alteradas pela equipe de triagem/coordenação
  RN04 = 'RN-04', // Pedidos de alteração de prioridade/criticidade devem ser registrados com justificativa
  RN05 = 'RN-05', // Tempo de espera em etapas de dependência/aprovação não compõe tempo técnico ativo do SLA
  RN06 = 'RN-06', // Retrabalho deve ser registrado com número da tentativa, solução anterior e motivo
  RN07 = 'RN-07', // Retornos dentro de 14 dias reabrem o caso original; após 14 dias, novo ticket vinculado
  RN08 = 'RN-08', // Fechamento automático às 19h só se solução registrada e sem reclamação do solicitante
  RN09 = 'RN-09', // Eventos de auditoria devem registrar: tipo, ator, data/hora, descrição, estado anterior/posterior, justificativa
  RN10 = 'RN-10', // Vinculação de tickets deve preservar histórico do ticket anterior e estabelecer relação "filho" ao "pai"
}
```

---

## 7. Permissões por Etapa e Ação

```typescript
// Tabela de permissões por etapa e papel (papel/role)
export interface PermissionByStage {
  stageType: StageType;
  papel: string;
  permissoes: string[];
}

// Definições de permissões padrão
export const DEFAULT_PERMISSIONS: PermissionByStage[] = [
  {
    stageType: StageType.Abertura,
    papel: 'Solicitante',
    permissoes: ['criar_ticket', 'acompanhar_ticket'],
  },
  {
    stageType: StageType.Triagem,
    papel: 'Triagem',
    permissoes: ['editar_classificacao', 'solicitar_informacao'],
  },
  {
    stageType: StageType.Execução,
    papel: 'Analista',
    permissoes: ['registrar_atividades', 'registrar_evidencias', 'registrar_solucao'],
  },
  {
    stageType: StageType.Aprovação,
    papel: 'Supervisor',
    permissoes: ['aprovar', 'rejeitar'],
  },
  {
    stageType: StageType.Encerramento,
    papel: 'Gestor',
    permissoes: ['fechar_conforme_politica'],
  },
];
```

---

## 8. Configurações de SLA por Etapa (Exemplo SPPREV)

```typescript
// Configurações de SLA (em horas) para cada tipo de etapa no fluxo SPPREV
export const SLA_CONFIGURATIONS: Record<StageType, number> = {
  [StageType.Abertura]: 1,        // 1 hora para abertura
  [StageType.Triagem]: 2,         // 2 horas para triagem
  [StageType.Classificação]: 2,   // 2 horas para classificação
  [StageType.Atribuição]: 1,      // 1 hora para atribuição
  [StageType.Execução]: 8,        // 8 horas para execução
  [StageType.Aprovação]: 3,       // 3 horas para aprovação
  [StageType.Aguardando_informacao]: 5, // 5 horas esperando informação
  [StageType.Dependencia_externa]: 10,  // 10 horas para dependência externa
  [StageType.Validação]: 3,       // 3 horas para validação
  [StageType.Retrabalho]: 5,      // 5 horas para retrabalho
  [StageType.Encerramento]: 1,    // 1 hora para encerramento
};
```

---

## 9. Configurações de Checklist por Tipo de Etapa

```typescript
// Checklist padrão por tipo de etapa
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