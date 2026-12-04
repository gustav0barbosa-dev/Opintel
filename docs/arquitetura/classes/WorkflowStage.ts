// WorkflowStage - Etapa Configurada (Definição)
// Representa a configuração de uma etapa dentro de uma definição de workflow (WorkflowVersion)
// Campos de política são intencionalmente flexíveis para evolução futura

export interface WorkflowStage {
  id: string;
  workflowVersionId: string; // Versão à qual esta etapa pertence
  name: string;
  description: string;
  team: string;
  sla: number;
  // Políticas - fields projetados para evolução futura sem ruptura
  // approval: boolean; // Futuro: poderá ser { minApprovers: number, roles: string[] }
  // evidence: boolean; // Futuro: poderá ser { type: 'photo|document|video', minSize?: number }
  // checklist: string[]; // Futuro: poderá ser { items: string[], conditional: boolean }
  type: 'Abertura' | 'Triagem' | 'Classificação' | 'Atribuição' | 'Execução' | 'Aprovação' | 'Aguardando informação' | 'Dependência externa' | 'Validação' | 'Retrabalho' | 'Encerramento';
  transitions: WorkflowTransition[];
}

// Versão simplificada para snapshot na publicação (apenas campos essenciais)
export interface WorkflowStageSnapshot {
  id: string;
  name: string;
  type: string;
  approval: boolean;
  evidence: boolean;
  sla: number;
  checklist: string[];
}

// Condição estruturada para transição (substituindo texto livre "when")
// Isso permite validação determinística no backend
export interface WorkflowTransitionCondition {
  type: 'FIELD_EQUALS' | 'FIELD_NOT_EQUALS' | 'FIELD_GREATER_THAN' | 'FIELD_LESS_THAN' | 'CUSTOM';
  field: string; // Nome do campo a ser avaliado (ex: "diagnosticResult", "priority", "slaMet")
  operator?: string; // Para operadores numéricos: "GREATER_THAN", "LESS_THAN"
  value: string | number; // Valor esperado
  description?: string; // Descrição amigável para o gestor (apenas UI, não usada no backend)
}

// WorkflowTransition - Transição entre Etapas (definição)
// Define as condições e destinos para avançar entre etapas do workflow

export interface WorkflowTransition {
  id: string;
  sourceStageId: string; // ID da etapa de origem (explicitamente definido)
  targetStageId: string; // ID da etapa de destino (explicitamente definido)
  when: WorkflowTransitionCondition; // Condição estruturada (substituindo texto livre)
  // Metadados de validação
  requiredApprovals?: string[]; // IDs de papéis/usuários necessários
  requiredEvidence?: boolean;
  requiredDependencies?: string[]; // IDs de dependências externas obrigatórias
  mandatoryChecklist?: string[]; // Itens de checklist obrigatórios antes da transição
}