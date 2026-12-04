// Case - Representa um ticket/solicitação de atendimento
// É a unidade principal de acompanhamento do atendimento

export interface Case {
  id: string;
  workflowId: string;
  workflowVersionId: string; // Versão fixada na abertura do ticket (imutável para execução)
  solicitante: string;
  equipamento?: string;
  responsavel?: string;
  prioridade: 'Alta' | 'Média' | 'Baixa';
  status: 'Aberto' | 'Em_tríade' | 'Classificado' | 'Atribuido' | 'Em_execução' | 'Aguardando_acao' | 'Concluido' | 'Cancelado';
  categoria?: string;
  criticidade?: 'Baixa' | 'Média' | 'Alta';
  prazo?: string; // ISO datetime (nullable)
  dataCriacao: string; // ISO datetime
  dataSoluction?: string; // Nullable - ISO datetime
  dataFechamento?: string; // Nullable - ISO datetime
  tipoFechamento: 'Manual' | 'Automatico' | 'Validacao' | 'Retrabalho';
  reworkCount: number;
  historico: HistoricoItem[];
  anexos: Anexo[];
  mensagens: Mensagem[];
  workflowStageId?: string; // Etapa corrente (referência leve)
}

// Histórico de eventos/mudanças no caso
export interface HistoricoItem {
  id: string;
  tipo: string; // ex: 'StageTransition', 'Approval', 'TaskComplete', 'RequestCreated', etc.
  descricao: string;
  at: string; // ISO datetime
  ator: string;
  antes?: string;
  depois?: string;
  justificativa?: string;
}

// Anexo
export interface Anexo {
  id: string;
  nome: string;
  tipo: string; // ex: 'image', 'pdf', 'documento'
  tamanho: number;
  url?: string;
  uploadEm: string; // ISO datetime
  descricao?: string;
}

// Mensagem
export interface Mensagem {
  id: string;
  de: string; // Quem enviou
  para?: string; // Quem recebeu (nullable)
  conteudo: string;
  tipo: 'public' | 'internal';
  at: string; // ISO datetime
  evidencias?: Anexo[];
}