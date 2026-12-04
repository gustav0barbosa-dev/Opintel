// Approval - Registro de aprovação ou rejeição
// Aprovações são persistidas e consultadas separadamente da WorkflowInstance.

export interface Approval {
  id: string;
  caseId: string;
  workflowStageId: string; // ID da etapa relacionada
  type: 'aprovacao_gerencial' | 'prioridade' | 'categoria' | 'fechamento';
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: string; // ISO datetime (nullable)
  justificativa: string;
}