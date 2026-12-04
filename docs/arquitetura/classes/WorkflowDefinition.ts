// WorkflowDefinition - Definição de Fluxo de Trabalho
// Representa o processo organizacional configurável pelo gestor

export interface WorkflowDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  owner: string;
  sla: number;
  status: 'Rascunho' | 'Publicado';
  version: number;
  dirty: boolean;
  history: HistoryEntry[];
  stages: WorkflowStage[];
  published: WorkflowStage[]; // Versão congelada após publicação
}

export interface HistoryEntry {
  version: number;
  at: string; // ISO datetime
  by: string;
  note: string;
}

export interface WorkflowStage {
  id: string;
  name: string;
  description: string;
  team: string;
  sla: number;
  approval: boolean;
  evidence: boolean;
  checklist: string[];
  type: 'Abertura' | 'Triagem' | 'Classificação' | 'Atribuição' | 'Execução' | 'Aprovação' | 'Aguardando informação' | 'Dependência externa' | 'Validação' | 'Retrabalho' | 'Encerramento';
  transitions: WorkflowTransition[];
}

export interface WorkflowTransition {
  id: string;
  when: string;
  target: string; // ID da etapa de destino
}