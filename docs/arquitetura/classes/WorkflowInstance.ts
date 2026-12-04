// WorkflowInstance - Instância de Execução do Fluxo
// Representa uma execução específica de um workflow para um ticket/case
// Esta entidade deve conter apenas o estado principal e referências.
// Tarefas, aprovações, dependências e eventos devem ser persistidos e consultados separadamente.

export interface WorkflowInstance {
  id: string;
  workflowId: string;
  workflowVersionId: string; // Referência à versão publicada (imutável)
  caseId: string;
  currentStageId: string; // ID da etapa atual (substituindo stageIndex frágil)
  startedAt: string; // ISO datetime
  pausedMs: number; // Milissegundos acumulados em pausa
  pausedAt: string | null; // ISO datetime da última pausa (nullable)
  completedAt: string | null; // ISO datetime de conclusão (nullable)
  status: 'Aberto' | 'Em_execução' | 'Aguardando_acao' | 'Concluído' | 'Cancelado';
  // Relações leves - apenas IDs para consulta separada
  tasks?: string[]; // IDs de tarefas associadas (para referência, não carregar integralmente)
  approvals?: string[]; // IDs de aprovações associadas (para referência)
  externalDependencies?: string[]; // IDs de dependências externas (para referência)
  events?: string[]; // IDs de eventos de auditoria (para referência)
  // Etapa atual pode ser carregada via query separada
  currentStage?: WorkflowStage; // Populado ao necessário (evitar serialização pesada)
}

// Interface para versão do workflow (referenciada por workflowVersionId)
export interface WorkflowVersion {
  id: string;
  workflowDefinitionId: string;
  versionNumber: number;
  status: 'Rascunho' | 'Publicado' | 'Arquivado';
  publishedAt: string; // ISO datetime da publicação
  snapshot: WorkflowStageSnapshot; // Snapshot da configuração na publicação
}

// Snapshot leve da etapa na versão publicada
export interface WorkflowStageSnapshot {
  id: string;
  name: string;
  type: string;
  approval: boolean;
  evidence: boolean;
  sla: number;
}

// Interface para criação de nova instância
export interface WorkflowInstanceCreation {
  workflowId: string;
  workflowVersionId: string; // ID da versão publicada fixada
  caseId: string;
  initialStageId: string; // ID da etapa de abertura
}