// WorkflowTransition - Transição entre Etapas (Definição)
// Define as condições estruturadas e destinos para avançar entre etapas do workflow

export interface WorkflowTransition {
  id: string;
  sourceStageId: string; // ID explícito da etapa de origem
  targetStageId: string; // ID explícito da etapa de destino
  condition: WorkflowTransitionCondition; // Condição estruturada validada no backend
  // Metadados de validação de negócio
  requiredApprovals: string[]; // IDs de papéis/usuários necessários para autorizar a transição
  requiredEvidence: boolean; // Se exige evidência (foto/arquivo) antes de avançar
  requiredDependencies: string[]; // IDs de dependências externas que devem estar resolvidas
  mandatoryChecklist: string[]; // Itens de checklist que devem ser concluídos
  conditions?: {
    when: string; // Descrição amigável para o gestor (apenas UI)
    // Métodos auxiliares podem interpretar essa string para gerar a condição estruturada
  };
}

// WorkflowTransitionCondition - Condição Estruturada para Transição
// Substitui o campo "when" como texto livre por uma estrutura declarativa validada

export interface WorkflowTransitionCondition {
  type: 'FIELD_EQUALS' | 'FIELD_NOT_EQUALS' | 'FIELD_GREATER_THAN' | 'FIELD_LESS_THAN' | 'CUSTOM';
  field: string; // Nome do campo a ser avaliado (ex: "diagnosticResult", "priority", "slaMet")
  operator?: 'EQUALS' | 'NOT_EQUALS' | 'GREATER_THAN' | 'LESS_THAN';
  value: string | number; // Valor esperado para a comparação
  description?: string; // Descrição amigável para o gestor (apenas para exibição na UI)
}