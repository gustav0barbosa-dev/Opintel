// ExternalDependency - Dependência externa ao fluxo de trabalho
// Dependências são persistidas e consultadas separadamente da WorkflowInstance.

export interface ExternalDependency {
  id: string;
  caseId: string;
  type: 'RDM' | 'deploy' | 'mudanca_infra' | 'fornecedor' | 'outro';
  description: string;
  responsible: string;
  openedAt: string; // ISO datetime
  expectedResolution?: string; // ISO datetime (nullable)
  resolvedAt?: string; // ISO datetime (nullable)
  status: 'Aberta' | 'Em_andamento' | 'Resolvida' | 'Cancelada';
  // Eventos podem ser consultados via repositório de eventos, não carregados integralmente
}

// Evento de dependência - registro simplificado
export interface EventoDependencia {
  id: string;
  tipo: string;
  descricao: string;
  at: string; // ISO datetime
  ator: string;
}