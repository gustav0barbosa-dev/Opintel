# Fluxos Excepcionais (E1-E11)

Fluxos que desviam do caminho feliz do atendimento. Cada exceção deve ser
registrada como evento de domínio, com ator, data/hora e justificativa (RN-09).

| Código | Exceção | Gatilho | Tratamento esperado |
|--------|---------|---------|---------------------|
| E1 | Criticidade ajustada pela matriz de SLA | Triagem identifica impacto divergente | Reclassificar com justificativa; registrar antes/depois |
| E2 | Categoria corrigida pela coordenação | Categoria inicial incorreta | Coordenação altera categoria e registra motivo |
| E3 | Pedido de prioridade | Solicitante ou gestor pede urgência | Avaliação da triagem/coordenação; RN-04 |
| E4 | Retorno de tarefa sem autorização | Analista devolve tarefa sem aprovação | Bloquear retorno; exigir aprovação da etapa |
| E5 | Aguardando confirmação do usuário | Solução registrada, solicitante não responde | Pausar SLA ativo; lembrete; prazo de resposta |
| E6 | Aguardando deploy/RDM | Dependência externa aberta | Status `Aguardando_acao`; SLA de espera não conta como ativo |
| E7 | Delegação por ausência | Responsável ausente | Reatribuir com registro de delegação |
| E8 | Devolvido ao suporte há mais de 8 dias | Caso parado em etapa de suporte | Alerta gerencial e escalonamento |
| E9 | Fechamento automático às 19h | Solução registrada e sem reclamação | Fechar como `Automatico`; RN-08 |
| E10 | Retrabalho com duas ou mais soluções | Nova solução após retorno | Registrar tentativa, solução anterior e motivo; RN-06 |
| E11 | Retorno após mais de 14 dias | Solicitante reabre após o prazo | Criar novo caso vinculado ao original; RN-07 |

## Regras transversais

- Toda exceção gera um `EventoDominio` do tipo `ExceptionTriggered`.
- Exceções que pausam o atendimento devem registrar o intervalo de pausa.
- O histórico do caso deve preservar estado anterior, estado posterior e justificativa.
