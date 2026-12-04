// Task - Tarefa atribuída a usuário ou equipe em uma etapa específica
// Tarefas são persistidas e consultadas separadamente da WorkflowInstance,
// através de seus próprios repositórios e APIs.

export interface Task {
  id: string;
  caseId: string;
  workflowVersionId: string; // Versão do workflow na qual a tarefa foi criada
  workflowStageId: string; // ID da etapa onde a tarefa existe (referência leve)
  assignedTo: string; // Usuário ou equipe responsável
  status: 'Pending' | 'In_progress' | 'Completed' | 'Returned' | 'Reassigned';
  startedAt?: string; // ISO datetime (nullable)
  completedAt?: string; // ISO datetime (nullable)
  description?: string; // Descrição detalhada da tarefa
  checklist: string[]; // Itens de checklist (concluídos ou pendentes)
  evidence?: {
    name: string;
    size: number;
    type: string; // ex: 'image', 'pdf'
    at: string; // ISO datetime
  };
  blockers: string[]; // Bloqueadores identificados
  priority: number; // Prioridade 1-5
}