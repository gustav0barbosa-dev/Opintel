// Request - Solicitação gerencial (autorização, esclarecimento, escalonamento)
// Representa uma solicitação que depende do gestor ou de outra pessoa
// para avançar no workflow

export interface Request {
  id: string;
  caseId: string;
  type: 'authorization' | 'clarification' | 'escalation';
  workflowVersionId: string; // Versão do workflow afetada (referência imutável)
  stageId?: string; // ID da etapa afetada (nullable para tipos genéricos)
  stageName?: string; // Nome da etapa afetada
  status: 'pending' | 'approved' | 'rejected';
  requestedBy: string; // Quem solicitou
  requestedAt: string; // ISO datetime
  justification: string;
  resolvedBy?: string; // Quem aprovou/rejeitou (nullable enquanto pending)
  resolvedAt?: string; // ISO datetime (nullable enquanto pending)
  resolution?: string; // Descrição da decisão
}