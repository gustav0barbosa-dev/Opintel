# Regras de Negócio (RN-01 a RN-10)

| Código | Regra |
|--------|-------|
| **RN-01** | O caso deve transitar por todas as etapas obrigatórias, em ordem sequencial, respeitando as transições configuradas. |
| **RN-02** | A validação do solicitante é obrigatória antes do fechamento, exceto no fechamento automático. |
| **RN-03** | Criticidade e prioridade só podem ser alteradas pela equipe de triagem/coordenação. |
| **RN-04** | Pedidos de alteração de prioridade ou criticidade devem ser registrados com justificativa. |
| **RN-05** | O tempo de espera em etapas de dependência/aprovação não compõe o tempo técnico ativo do SLA. |
| **RN-06** | O retrabalho deve ser registrado com número da tentativa, solução anterior e motivo. |
| **RN-07** | Retornos dentro de 14 dias reabrem o caso original; após 14 dias, cria-se novo caso vinculado. |
| **RN-08** | O fechamento automático às 19h só ocorre com solução registrada e sem reclamação do solicitante. |
| **RN-09** | Eventos de domínio devem registrar tipo, ator, data/hora, descrição, estado anterior/posterior e justificativa. |
| **RN-10** | A vinculação de casos deve preservar o histórico do caso anterior e estabelecer a relação pai/filho. |

## Invariantes arquiteturais

- **INV-01** `WorkflowVersion` publicada é imutável.
- **INV-02** O caso fixa `workflowVersionId` na abertura; a execução não troca de versão.
- **INV-03** `WorkflowInstance` referencia a etapa por `currentStageId`, não por índice.
- **INV-04** Toda entidade de negócio pertence a uma organização.
- **INV-05** Transições usam condição estruturada, não texto livre.

## Estados oficiais

**Caso:** `Aberto`, `Em_tríade`, `Classificado`, `Atribuido`, `Em_execução`, `Aguardando_acao`, `Concluido`, `Cancelado`.

**Tarefa:** `Pending`, `In_progress`, `Completed`, `Returned`, `Reassigned`.

**WorkflowVersion:** `Rascunho`, `Publicado`, `Arquivado`.
