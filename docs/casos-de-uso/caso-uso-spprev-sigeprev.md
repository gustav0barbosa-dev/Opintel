# CASO DE USO: UC-MACRO-01 — Gerenciar Atendimento de Suporte SIGEPREV por Ticket

## 6.1 Identificação do caso de uso

| Campo | Descrição |
|-------|-----------|
| **Código** | UC-MACRO-01 |
| **Nome** | Gerenciar Atendimento de Suporte SIGEPREV por Ticket |
| **Objetivo** | Representar o ciclo de vida completo de uma demanda operacional de suporte ao SIGEPREV, desde a abertura do ticket até seu fechamento, incluindo todos os caminhos alternativos, exceções, aprovações, encaminhamentos, dependências externas, retrabalhos e reaberturas. |
| **Descrição** | O fluxo utiliza o ticket como unidade principal de acompanhamento do atendimento. Envolve atores SPPREV (solicitante), equipe Atlantic (triagem/analistas), supervisores e o sistema OpIntel para gestão, execução e auditoria do atendimento. |
| **Ator principal** | Solicitante SPPREV / Equipe de Triagem Atlantic |
| **Atores secundários** | Supervisor SPPREV, Analista Técnico Atlantic, Equipe Especialista, Usuário Solicitante |
| **Sistema envolvido** | OpIntel (protótipo), Help360 (sistema de registro de tickets), Workflow Engine (simulado) |
| **Gatilho** | Identificação de necessidade de suporte relacionada ao SIGEPREV |
| **Pré-condições** | Usuário autenticado no sistema; Necessidade de suporte identificada; Acesso ao módulo de abertura de ticket |
| **Pós-condições de sucesso** | Ticket criado com registro de abertura; Evento CaseCreated gerado; Caso encaminhado para triagem; Estado inicial definido |
| **Pós-condições de falha** | Ticket não criado; Falha na gravação de dados; Validação impedida por regras de negócio |
| **Prioridade** | Crítica |
| **Frequência** | Variável — depende da demanda operacional da SPPREV |

---

## 6.2 Diagrama geral de caso de uso

```mermaid
flowchart TD
    %% Atores
    actor Solicitante_SPPREV
    actor "Equipe Triagem Atlantic" ::lightblue
    actor "Analista Técnico Atlantic" ::lightgreen
    actor Supervisor_SPPREV ::orange
    actor "Equipe Especialista" ::pink
    actor Sistema_OpIntel ::lightgray
    actor Help360 ::red
    
    %% Casos de uso
    subgraph "Casos de Uso Principais"
        C1[Abrir Ticket]
        C2[Triar Ticket]
        C3[Classificar Atendimento]
        C4[Atribuir Tarefa]
        C5[Executar Atendimento]
        C6[Solicitar Informações]
        C7[Aprovar Operação]
        C8[Encaminhar Tarefa]
        C9[Gerenciar Dependência]
        C10[Registrar Solução]
        C11[Validar Solução]
        C12[Realizar Retrabalho]
        C13[Fechamento Automático]
        C14[Reabrir ou Relacionar Ticket]
    end
    
    %% Fluxo principal
    Solicitante_SPPREV -->|1. Abrir Ticket| C1
    C1 -->|2. Receber Ticket| C2
    C2 -->|3. Triar| C3
    C3 -->|4. Classificar| C4
    C4 -->|5. Atribuir| C5
    C5 -->|6. Executar| C10
    C10 -->|7. Validar| C11
    C11 -->|8. Fechar| C13
    
    %% Fluxos alternativos
    C3 -->|A1. Inf. insuficientes| A1_Triagem
    C3 -->|A2. Categoria incorreta| A2_Reclassify
    C3 -->|A3. Criticidade ajustada| A3_AjusteCriticidade
    C3 -->|A4. Prioridade solicitada| A4_SolicitarPrioridade
    
    C5 -->|A5. Analista indisponível| A5_Delegar
    C5 -->|A6. Necessidade especialista| A6_EncaminharEsp
    C5 -->|A7. Aprovação pendente| A7_AprovarSupervisor
    C5 -->|A8. Dependência externa| A8_GerenciarDep
    
    C10 -->|A9. Solução rejeitada| A9_Retrabalho
    C11 -->|A10. Fechamento automático| A10_FechamentoAuto
    C13 -->|A11. Retorno após 14 dias| A11_NovoTicket
    
    %% Exceções
    style E1 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E2 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E3 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E4 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E5 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E6 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E7 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E8 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E9 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E10 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    style E11 fill:#f8d7da,stroke:#e74c3c,stroke-width:2px
    
    C2 -->|E1. Criticidade SLA| E1_AjusteCriticidade
    C2 -->|E2. Categoria coord| E2_Reclassificar
    C2 -->|E3. Prioridade| E3_SolicitarPrioridade
    C4 -->|E4. Sem autorização| E4_RetornarSemAuth
    C5 -->|E5. Confirm. usuário| E5_AguardarConfirm
    C5 -->|E6. Deploy/RDM| E6_GerenciarDep
    C5 -->|E7. Ausência| E7_DelegarAusencia
    C5 -->|E8. >8 dias| E8_StatusEsperar
    C5 -->|E9. Auto 19h| E9_FechamentoAuto
    C5 -->|E10. Retrabalho| E10_CicloRetrabalho
    C5 -->|E11. >14 dias| E11_RetornoLongo
    
    %% Legend
    subgraph "Legenda"
        direction LR
        L1[Atores Externos]:::external
        L2[Atores Internos]:::internal
        L3[Sistema]:::system
        L4[Fluxo Principal]:::main
        L5[Fluxos Alternativos]:::alt
        L6[Exceções]:::exception
    end
```

---

## 6.3 Fluxo principal

### Etapas do fluxo principal

| Etapa | Ator | Ação | Informação Produzida | Resposta do Sistema | Estado Resultante |
|-------|------|------|---------------------|---------------------|-------------------|
| 1 | Solicitante SPPREV | Abre ticket no sistema | Dados da demanda, anexos, data/hora abertura | Sistema valida campos obrigatórios | Ticket criado - `Aberto` |
| 2 | Sistema OpIntel | Registra evento | `CaseCreated` com actor Solicitante | Evento armazenado no histórico | `Aberto` |
| 3 | Equipe Triagem Atlantic | Recebe ticket da fila | Ticket encaminhado | Valida informações mínimas | `Em Triagem` |
| 4 | Equipe Triagem Atlantic | Triar ticket | Categoria, criticidade, prioridade solicitada | Verifica completude | `Classificação` |
| 5 | Sistema OpIntel | Registra evento | `CaseTriaged`, `CaseReclassified` (se houver alteração) | Eventos armazenados | `Classificado` |
| 6 | Analista Técnico Atlantic | Receber atribuição | Ticket atribuído ao analista | `TaskAssigned` registrado | `Atribuído` |
| 7 | Analista Técnico Atlantic | Acessar contexto do ticket | Dados do ticket, histórico, anexos | Interface exibe dados completos | `Em Execução` |
| 8 | Analista Técnico Atlantic | Iniciar execução | Diagnóstico inicial, atividades | `TaskStarted` registrado | `Em Execução` |
| 9 | Analista Técnico Atlantic | Executar atividades | Checklist concluído, evidências registradas | Sistema valida requisitos | `Em Execução` |
| 10 | Analista Técnico Atlantic | Registrar solução | Solução técnica, resultado testes | `SolutionRegistered` registrado | `Solução Registrada` |
| 11 | Sistema OpIntel | Registrar evento | `SolutionRegistered` com actor Analista | Evento no histórico | `Solução Registrada` |
| 12 | Solicitante | Validar solução | Confirma resolução ou problema persistente | Sistema registra validação | `Aguardando Validação` |
| 13 | Sistema | Avançar validação | Se confirmada → `Concluído`; Se persistente → `Retrabalho` | Estado definido | `Concluído` ou `Retrabalho` |
| 14 | Sistema OpIntel | Fechar atendimento | Tipo de fechamento, responsável, data/hora | `CaseClosed`/`CaseClosedAutomatically` registrado | `Fechado` |
| 15 | Sistema OpIntel | Registrar evento final | `CaseClosedManually` ou `CaseClosedAutomatically` | Histórico atualizado | `Fechado` |

### Regra de negócio do fluxo principal
- RN-01: O ticket deve transitar por todas as etapas obrigatórias em ordem sequencial, salvo exceções documentadas.
- RN-02: A etapa de validação da solução ( Etapa 13) é obrigatória antes do fechamento, exceto nos casos de fechamento automático regulado.

---

## 6.4 Fluxos alternativos

### A1 — Ticket com informações insuficientes

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 3 (Triagem) |
| **Condição** | A triagem identifica que o ticket falta dados críticos (descrição vaga, anexos ilegíveis, dados patrimoniais incompletos) |
| **Ator responsável** | Equipe Triagem Atlantic |
| **Ação** | Solicita ao solicitante complementação da informação; Caso contrário, reclassifica como "Triagem Pendente" |
| **Resposta do sistema** | Ticket permanece em `Em Triagem`; Evento `InformationRequested` registrado; Solicitante notificado |
| **Retorno** | Retorna ao fluxo principal na Etapa 3 após recebimento da informação complementar |

### A2 — Categoria incorreta

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 3 (Triagem) |
| **Condição** | A categoria informada pelo solicitante não corresponde à natureza da demanda (ex: informou "Instalação de Software" quando se trata de "Falha de Hardware") |
| **Ator responsável** | Equipe Triagem Atlantic / Coordenação |
| **Ação** | Ajusta a categoria conforme matriz de classificação; Registra justificativa da reclassificação |
| **Resposta do sistema** | Categoria alterada; Evento `CaseReclassified` registrado; SLA recalculado |
| **Retorno** | Retorna ao fluxo principal na Etapa 3 (agora com categoria correta) |

### A3 — Criticidade ajustada pela matriz de SLA

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 3 (Triagem) |
| **Condição** | A criticidade solicitada pelo usuário não coincide com a matriz de SLA da categoria (ex: solicitou "Baixa" mas a demanda exige "Alta" por regra de negócio) |
| **Ator responsável** | Equipe Triagem Atlantic |
| **Ação** | Ajusta a criticidade conforme matriz; Informa ao solicitante a justificativa |
| **Resposta do sistema** | Criticidade alterada automaticamente; Evento `PriorityChanged` registrado; Novo prazo de SLA calculado |
| **Retorno** | Retorna ao fluxo principal na Etapa 3 (agora com criticidade ajustada) |

### A4 — Solicitação de prioridade

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 3 (Triagem) ou Etapa 7 (Aprovação) |
| **Condição** | Analista ou solicitante solicita alteração de prioridade em razão de novo contexto |
| **Ator responsável** | Analista Técnico ou Solicitante |
| **Ação** | Solicita alteração de prioridade com justificativa |
| **Resposta do sistema** | Se houver autorização → prioridade alterada; Evento `PriorityRequested`/`PriorityChanged` registrado; SLA atualizado. Se não houver → permanece prioridade atual, gera `PriorityRejected` |
| **Retorno** | Retorna ao ponto onde a solicitação foi feita |

### A5 — Analista indisponível

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 8 (Execução) |
| **Condição** | O analista responsável está afastado, de férias ou o caso é redistribuído |
| **Ator responsável** | Supervisor / Equipe de Gestão |
| **Ação** | Delegar tarefa a outro analista; Reatribuir o caso |
| **Resposta do sistema** | `TaskReassigned` registrado; Novo analista notificado; Histórico preservado |
| **Retorno** | Retorna ao fluxo principal na Etapa 8 com novo responsável |

### A6 — Necessidade de especialista

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 8 (Execução) |
| **Condição** | O analista identifica que a demanda requer conhecimento técnico que não possui (ex: RDM, deploy, configuracão avançada) |
| **Ator responsável** | Analista Técnico |
| **Ação** | Encaminhar para equipe especializada; Registrar dependência externa |
| **Resposta do sistema** | `DependencyOpened` registrado; Caso encaminhado; Estado alterado para `Aguardando Dependência` |
| **Retorno** | Retorna ao fluxo principal após resolução da dependência (Etapa 9) |

### A7 — Aprovação pendente

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 6 (Aprovação) ou Etapa 8 (Execução) |
| **Condição** | Alguma etapa do workflow exige aprovação do supervisor antes de avançar |
| **Ator responsável** | Supervisor SPPREV |
| **Ação** | Solicitar aprovação; Aprovar ou rejeitar |
| **Resposta do sistema** | Se aprovada → `ApprovalGranted` registrado; Caso liberado para continuar. Se rejeitada → `ApprovalRejected` registrado; Caso retorna para retrabalho ou outra decisão |
| **Retorno** | Se aprovada → continua ao fluxo principal; Se rejeitada → fluxo A10 (Retrabalho) |

### A8 — Dependência externa

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 8 (Execução) |
| **Condição** | O atendimento depende de atividade externa à execução direta do analista, como processos de mudança, RDM ou implantação |
| **Ator responsável** | Analista Técnico / Equipe de Deploy |
| **Ação** | Identificar a dependência; Registrar a referência externa; O responsável pela dependência; A data de abertura; O estado de acompanhamento; O momento em que a dependência é resolvida; A retomada do atendimento |
| **Resposta do sistema** | `DependencyOpened` registrado; Estado do caso alterado para `Aguardando Dependência`; Timer de acompanhamento iniciado |
| **Retorno** | Retorna ao fluxo principal na Etapa 8 após `DependencyResolved` |

### A9 — Solução rejeitada

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 11 (Validação) |
| **Condição** | O solicitante informa que a solução não resolveu o problema ou apresenta falhas |
| **Ator responsável** | Solicitante SPPREV |
| **Ação** | Registrar insatisfação; Iniciar ciclo de retrabalho |
| **Resposta do sistema** | `SolutionValidated` com resultado "Rejeitado"; Evento `ReworkStarted` registrado; Caso retorna para nova execução |
| **Retorno** | Retorna ao fluxo principal na Etapa 8 (nova execução) |

### A10 — Fechamento automático

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Etapa 13 (Pós-validação) |
| **Condição** | Hora de fechamento automático regulado (19h conforme exceção E9); Ou cumprimento de regra de SLA expirado |
| **Ator responsável** | Sistema OpIntel (auto-execução) |
| **Ação** | Encerrar atendimento automaticamente |
| **Resposta do sistema** | `CaseClosedAutomatically` registrado; Tipo de fechamento = "Automático"; Eventos de encerramento registrados; KPIs atualizados |
| **Retorno** | Atendimento encerrado; Histórico preservado; Caso fechado sem intervenção humana |

### A11 — Retorno após mais de 14 dias

| Item | Descrição |
|------|-----------|
| **Ponto de partida** | Qualquer etapa pós-fechamento |
| **Condição** | Retorno de demanda relacionada ao ticket após mais de 14 dias do fechamento do atendimento |
| **Ator responsável** | Solicitante ou Equipe de Suporte |
| **Ação** | Verificar período de retorno; Criar novo caso relacionado ao anterior ou reabrir caso original |
| **Resposta do sistema** | Se ≤ 14 dias → reabrir caso original; Se > 14 dias → criar novo ticket `Linked` ao anterior; Evento `CaseLinked`/`CaseCreated` registrado |
| **Retorno** | Novo ticket entra no fluxo principal na Etapa 1; Caso anterior mantém histórico |

---

## 6.5 Fluxos de exceção

### E1 — Criticidade ajustada pela matriz de SLA

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Equipe Triagem Atlantic |
| **Condição provocadora** | Usuário solicita prioridade que não corresponde à matriz de SLA da categoria do atendimento |
| **Etapa do fluxo** | Etapa 3 (Triagem) |
| **Comportamento esperado** | Sistema automaticamente ajusta a criticidade conforme matriz; Informa ao solicitante a alteração e a razão |
| **Alteração de estado** | Criticidade atualizada; SLA recalculado |
| **Evento de auditoria** | `PriorityChanged` com campos: before/criticity, after/criticity adjusted, justification |
| **Consequência para o SLA** | Novo prazo de SLA calculado a partir da criticidade ajustada; Pode encurtar ou alongar o prazo de resolução |
| **Condição de retorno ao fluxo principal** | Ajuste confirmado; Ticket segue para classificação com criticidade definida |

### E2 — Categoria corrigida pela coordenação

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Coordenação / Equipe de Triagem |
| **Condição provocadora** | A categoria informada pelo solicitante está incorreta ou incompleta para o tipo de demanda |
| **Etapa do fluxo** | Etapa 3 (Triagem) |
| **Comportamento esperado** | Categoria reclassificada conforme matriz de categorias do SIGEPREV; Justificativa registrada |
| **Alteração de estado** | Categoria do ticket alterada |
| **Evento de auditoria** | `CaseReclassified` com campos: before/categoria, after/categoria nova, justificativa, actor |
| **Consequência para o SLA** | SLA recalculado com base na nova categoria; Pode alterar prazo e responsável |
| **Condição de retorno ao fluxo principal** | Nova categoria definida; Ticket prossegue na triagem |

### E3 — Pedido de prioridade

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Solicitante ou Analista Técnico |
| **Condição provocadora** | Novo contexto exigência alteração de prioridade (ex: demanda tornou-se urgente, ou prioridade solicitada foi inferior à realidade) |
| **Etapa do fluxo** | Etapa 3 (Triagem) ou Etapa 7 (Aprovação) |
| **Comportamento esperado** | Solicitação registrada com justificativa; Se houver aprovação, prioridade alterada; Se não houver, prioridade mantida com registro de rejeição |
| **Alteração de estado** | Prioridade do ticket alterada ou mantida |
| **Evento de auditoria** | `PriorityRequested` (solicitação) ou `PriorityChanged` (concessão) ou `PriorityRejected` (negação) |
| **Consequência para o SLA** | Novo prazo de SLA se prioridade alterada; Caso contrário, mantido |
| **Condição de retorno ao fluxo principal** | Decisão sobre a solicitação registrada |

### E4 — Retorno de tarefa sem autorização

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Analista Técnico (que tenta avançar sem aprovação) |
| **Condição provocadora** | Analista tenta concluir uma etapa que exige aprovação supervisor, mas não obteve autorização |
| **Etapa do fluxo** | Etapa 6 (Aprovação) ou Etapa 8 (Execução com aprovação necessária) |
| **Comportamento esperado** | Sistema bloqueia avanço; Apresenta mensagem de autorização necessária; Registra tentativa frustrada |
| **Alteração de estado** | Estado da etapa mantido; Caso permanece no estado anterior |
| **Evento de auditoria** | `ApprovalRejected` ou `BlockedByApproval` com campos: stageId, reason, actorAttempted |
| **Consequência para o SLA** | Tempo de espera contabilizado como "Aguardando aprovação" não conta como tempo técnico ativo |
| **Condição de retorno ao fluxo principal** | Aprovação concedida ou decisão alternativa tomada |

### E5 — Aguardando confirmação do usuário

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Solicitante |
| **Condição provocadora** | O analista registrou solução e aguarda validação do solicitante sobre se o problema foi resolvido |
| **Etapa do fluxo** | Etapa 9 (Confirmação e Validação) |
| **Comportamento esperado** | Solicitante notificado; Pode acessar ticket para conferir; Tempo de espera contabilizado |
| **Alteração de estado** | `Aguardando Validação` → `Concluído` (se confirmado) ou `Retrabalho` (se problema persistir) |
| **Evento de auditoria** | `InformationReceived` (se resposta do solicitante) ou `SolutionValidated` (com status) |
| **Consequência para o SLA** | Tempo de espera contabilizado separadamente; Não computado como tempo técnico ativo |
| **Condição de retorno ao fluxo principal** | Confirmação do solicitante ou decisão de retrabalho |

### E6 — Aguardando deploy/RDM

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Equipe de Deploy / Infraestrutura |
| **Condição provocadora** | O atendimento identifica dependência de atividade externa à execução direta do analista, como processos de mudança, RDM ou implantação |
| **Etapa do fluxo** | Etapa 7 (Dependências externas, RDM e deploy) |
| **Comportamento esperado** | Dependência registrada com referência externa; Estado do caso alterado para `Aguardando Dependência`; Acompanhamento iniciado |
| **Alteração de estado** | `Em Execução` → `Aguardando Dependência` |
| **Evento de auditoria** | `DependencyOpened` com campos: type/dependência, reference/externa, responsible, openedAt, expectedResolution |
| **Consequência para o SLA** | Tempo em `Aguardando Dependência` contabilizado separadamente; Pode gerar exceção E8 se > 8 dias |
| **Condição de retorno ao fluxo principal** | `DependencyResolved` registrado; Estado retorna a `Em Execução` |

### E7 — Delegação por ausência

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Supervisor / Gestão |
| **Condição provocadora** | O analista responsável está afastado (férias, licença, ausencia) e tarefa não pode prosseguir |
| **Etapa do fluxo** | Etapa 8 (Execução) ou Etapa 5 (Encaminhamento) |
| **Comportamento esperado** | Tarefa delegada a outro analista com contexto preservado; Responsável original identificado |
| **Alteração de estado** | `TaskReassigned` registrado; Estado do caso mantido; Novo analista assume |
| **Evento de auditoria** | `TaskReassigned` com campos: from/analista, to/analista, reason, date, contextPreserved |
| **Consequência para o SLA** | Tempo de reatribuição contabilizado; Carga redistribuída entre equipes |
| **Condição de retorno ao fluxo principal** | Novo analista assumes a execução; Fluxo retoma normalmente |

### E8 — Devolvido ao suporte há mais de 8 dias

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Sistema de monitoramento / Gestão |
| **Condição provocadora** | Caso permanece em status de espera ou execução por mais de 8 dias sem movimentação |
| **Etapa do fluxo** | Qualquer etapa de espera ou execução |
| **Comportamento esperado** | Sistema gera alerta de "caso parado"; Notifica gestão; Define ação corretiva (encaminhamento, revitalização, fechamento) |
| **Alteração de estado** | Pode gerar mudança de status, encaminhamento ou ação de gestão |
| **Evento de auditoria** | `StalledDetected` com campos: caseId, daysStalled, lastMovement, actionRecommended |
| **Consequência para o SLA** | Tempo parado pode ou não computar dependendo de regra; Risco de atraso em SLA maior visibilidade |
| **Condição de retorno ao fluxo principal** | Ação corretiva definida; Caso segue para próximo passo ou é encaminhado |

### E9 — Fechamento automático às 19h

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Sistema OpIntel (execução automática) |
| **Condição provocadora** | Hora do dia é 19h (ou horário definido para fechamento automático) e atendimento atende critérios de elegibilidade |
| **Etapa do fluxo** | Etapa 13 (Pós-validação) ou ao final do fluxo |
| **Comportamento esperado** | Sistema encerra atendimento automaticamente; Registra tipo de fechamento automático; Se houver solução registrada, considera validada para fins de fechamento |
| **Alteração de estado** | `Concluído` → `Fechado Automatically` |
| **Evento de auditoria** | `CaseClosedAutomatically` com campos: caseId, closedAt, justification "Fechamento automático 19h", wasSolutionValidated |
| **Consequência para o SLA** | Caso computado como fechado; Tempo de ciclo registrado; Contribui para indicadores de tempo médio |
| **Condição de retorno ao fluxo principal** | Atendimento encerrado; Caso fechado; Se solicitante reclamar dentro de política, pode gerar reabertura (A11) |

### E10 — Retrabalho com duas ou mais soluções

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Analista Técnico / Solicitante |
| **Condição provocadora** | Primeira solução registrada considerada insuficiente; Novo ciclo de solução iniciado; Pode haver múltiplas tentativas antes de fechamento |
| **Etapa do fluxo** | Etapa 12 (Retrabalho) |
| **Comportamento esperado** | Nova solução registrada; História das soluções anteriores preservada; Contador de tentativas incrementado |
| **Alteração de estado** | Retorno à Etapa 8 (nova execução); Estado `Retrabalho` registrado |
| **Evento de auditoria** | `ReworkStarted` com campos: previousSolution, reason, attemptNumber; `SolutionRegistered` em cada tentativa |
| **Consequência para o SLA** | Cada ciclo de retrabalho contabiliza tempo; Acúmulo de tempo no ciclo total; Exceção indica ~11% dos casos |
| **Condição de retorno ao fluxo principal** | Nova execução iniciada; Se múltiplas tentativas, último ciclo dá prosseguimento |

### E11 — Retorno após mais de 14 dias

| Item | Descrição |
|------|-----------|
| **Ator responsável** | Solicitante ou Equipe de Suporte |
| **Condição provocadora** | Retorno de demanda relacionada ao ticket após mais de 14 dias do fechamento do atendimento |
| **Etapa do fluxo** | Pós-fechamento / Reabertura |
| **Comportamento esperado** | Sistema verifica período desde fechamento; Se > 14 dias → criar novo ticket relacionado ao anterior; Se ≤ 14 dias → reabrir caso original e retomar fluxo |
| **Alteração de estado** | Se novo ticket → `CaseCreated` com link/parent; Se reabrir → caso original volta a `Em Execução` |
| **Evento de auditoria** | `CaseLinked` (se novo ticket) ou `CaseReopened` (se caso original) com campos: originalCaseId, daysSinceClose, reason, newCaseId (se aplicável) |
| **Consequência para o SLA** | Novo ticket tem SLA próprio a partir da criação; Caso original mantém histórico e tempos já computados |
| **Condição de retorno ao fluxo principal** | Novo ticket entra na Etapa 1; Caso original segue com histórico preservado |

---

## 6.6 Regras de negócio

| ID | Regra de Negócio | Fonte/Validade |
|----|------------------|----------------|
| **RN-01** | O ticket deve transitar por todas as etapas obrigatórias em ordem sequencial (Abertura → Triagem → Classificação → Atribuição → Execução → Validação → Fechamento), salvo exceções documentadas (E1-E11). | Baseado no fluxo da SPPREV |
| **RN-02** | A etapa de validação da solução (pelo solicitante) é obrigatória antes do fechamento, exceto nos casos de fechamento automático regulado (E9). | Baseado no fluxo da SPPREV |
| **RN-03** | Criticidade e prioridade só podem ser alteradas pela equipe de triagem ou coordenação; solicitações dos analistas devem ser registradas e aprovadas conforme RN-04. | Baseado no fluxo da SPPREV |
| **RN-04** | Pedidos de alteração de prioridade ou criticidade devem ser registrados com justificativa e, se exigir aprovação, submeter ao supervisor. O prazo de resposta da solicitação é de 48 horas; após esse período, a solicitação caduca e mantém-se a prioridade/criticidade atuais. | Baseado no levantamento operacional (exceção E3) |
| **RN-05** | O tempo de espera em etapas de dependência externa (E6) ou aprovação (E7) não compõe o tempo técnico ativo do ciclo SLA, porém compõe o tempo de ciclo total. | Baseado no fluxo da SPPREV e exceções identificadas |
| **RN-06** | Retrabalho (E10) deve ser registrado com número da tentativa, solução anterior e motivo da insuficiência. Não há limitefixo de tentativas, mas após 3 ciclos de retrabalho sem resolução, deve ser gerado um novo ticket (A11). | Baseado no levantamento (E10: 40 de 351 casos ≈ 11%) |
| **RN-07** | Retornos após fechamento dentro da janela de 14 dias (E11) devem ser tratados reabrindo o caso original; retornos após 14 dias geram um novo ticket vinculado ao anterior. Essa regra não pode ser alterada sem validação com o negócio. | Baseado no levantamento (E11: 14 ocorrências) |
| **RN-08** | Fechamento automático às 19h (E9) só ocorre se o atendimento tiver solução registrada e não tiver registrado reclamação do solicitante até então. Se houver reclamação, o fechamento é suspenso e segue para validação manual. | Baseado no fluxo da SPPREV e exceção E9 |
| **RN-09** | Eventos de auditoria devem ser registrados com: tipo, ator, data/hora, descrição, e quando aplicável: estado anterior, estado posterior, justificativa. Ausência de qualquer campo obrigatório impede o registro do evento. | Baseado na arquitetura do OpIntel e necessidade de rastreabilidade |
| **RN-10** | A vinculação de tickets (A11) deve preservar o histórico do ticket anterior e estabelecer relação de "ticket filho" ao "ticket pai" com identificador `parentCaseId`. O ticket filho tem SLA próprio a partir de sua criação. | Baseado no fluxo da SPPREV e exceção E11 |

---

## 6.7 Estados e transições

### Tabela de estados e transições

| Estado Atual | Evento | Condição | Estado Seguinte | Ator |
|--------------|--------|----------|-----------------|------|
| `Aberto` | `CaseCreated` | Ticket recém-criado | `Em Triagem` | Sistema |
| `Em Triagem` | `CaseTriaged` | Triagem concluída com dados suficientes | `Classificado` | Equipe Triagem |
| `Em Triagem` | `CaseReclassified` | Categoria ajustada pela coordenação | `Classificado` | Equipe Triagem/Coordenação |
| `Em Triagem` | `PriorityRequested` | Solicitação de alteração de prioridade/criticidade | `Em Triagem` (aguardando) | Solicitante/Analista |
| `Em Triagem` | `PriorityChanged` | Prioridade/criticidade alterada por aprovação | `Classificado` | Supervisor |
| `Em Triagem` | `PriorityRejected` | Solicitação de prioridade/criticidade negada | `Em Triagem` | Sistema |
| `Classificado` | `TaskAssigned` | Tarefa atribuída a analista | `Atribuído` | Sistema |
| `Classificado` | `InformationRequested` | Solicitação de informações ao solicitante | `Aguardando Informação` | Analista |
| `Classificado` | `PriorityChanged` | Prioridade alterada | `Atribuído` | Supervisor |
| `Atribuído` | `TaskStarted` | Execução iniciada pelo analista | `Em Execução` | Analista |
| `Atribuído` | `DependencyOpened` | Dependência externa identificada | `Aguardando Dependência` | Analista |
| `Em Execução` | `TaskProgress` | Avanço de etapa durante execução | `Em Execução` | Analista |
| `Em Execução` | `ApprovalRequested` | Etapa requer aprovação supervisor | `Aguardando Aprovação` | Analista |
| `Em Execução` | `InformationReceived` | Solicitação de informação atendida | `Em Execução` ou continua execução | Solicitante/Analista |
| `Aguardando Aprovação` | `ApprovalGranted` | Supervisor aprova | `Em Execução` | Supervisor |
| `Aguardando Aprovação` | `ApprovalRejected` | Supervisor rejeita | `Retrabalho` ou `Em Execução` (outro caminho) | Supervisor |
| `Aguardando Dependência` | `DependencyResolved` | Dependência externa resolvida | `Em Execução` | Equipe de Deploy/Infra |
| `Aguardando Informação` | `InformationReceived` | Solicitação atendida | `Em Execução` | Analista |
| `Solução Registrada` | `SolutionValidated` | Validação do solicitante | `Concluído` ou `Retrabalho` | Solicitante/Sistema |
| `Solução Registrada` | `SolutionValidated` (rejeitada) | Solicitante informa que problema persiste | `Retrabalho` | Solicitante |
| `Concluído` | `CaseClosedManually` | Fechamento manual solicitado | `Fechado` | Gestor/Usuário |
| `Concluído` | `CaseClosedAutomatically` | Fechamento automático (19h) | `Fechado` | Sistema |
| `Fechado` | — | Fim do ciclo | — | — |
| `Retrabalho` | `ReworkStarted` | Novo ciclo de solução iniciado | `Em Execução` (nova execução) | Analista/Sistema |
| `Aguardando Validação` | `InformationReceived` | Solicitou confirmação e recebeu resposta | `Concluído` ou `Retrabalho` | Solicitante/Sistema |
| `Aguardando Validação` | `SolutionValidated` (rejeitada) | Confirma que problema persiste | `Retrabalho` | Solicitante |

### Transições críticas

- **T1**: `Em Triagem` → `Classificado` apenas após validação de completude mínima de dados (descrição + categoria).
- **T2**: `Atribuído` → `Em Execução` apenas após `TaskStarted` ou identificação de dependência (`DependencyOpened`).
- **T3**: `Em Execução` → `Aguardando Aprovação` quando etapa possui `approval: true` no workflow configurado.
- **T4**: `Aguardando Aprovação` → `Em Execução` somente após `ApprovalGranted`; se `ApprovalRejected`, fluxo vai a `Retrabalho`.
- **T5**: `Solução Registrada` → `Concluído` somente após `SolutionValidated` positiva do solicitante ou regra de fechamento automático (E9).
- **T6**: `Concluído` → `Fechado` via `CaseClosedManually` ou `CaseClosedAutomatically` (E9).
- **T7**: `Fechado` → `Aguardando Validação` (A11 se ≤ 14 dias) ou criação de novo ticket vinculado (A11 se > 14 dias).

---

## 6.8 Eventos e auditoria

### Eventos do ciclo de vida do ticket

| Evento | Quando ocorre | Mínimos a registrar |
|--------|--------------|---------------------|
| `CaseCreated` | Imediatamente após abertura do ticket | `id`, `at` (ISO), `actor` (Solicitante), `before`/`after` (—/Aberto), `justification` (descrição sumária) |
| `CaseTriaged` | Conclusão da triagem com dados suficientes | `id`, `at` (ISO), `actor` (Triagem), `before`/`after` (Em Triagem/Classificado), `justification` (resumo dos achados) |
| `CaseReclassified` | Categoria do ticket alterada | `id`, `at` (ISO), `actor` (Coordenação), `before`/`after` (categoria antiga/nova), `justification` (motivo da reclassificação) |
| `PriorityRequested` | Solicitação de alteração de prioridade/criticidade registrada | `id`, `at` (ISO), `actor` (Solicitante/Analista), `before`/`after` (prioridade antiga/nova), `justification` (motivo da solicitação) |
| `PriorityChanged` | Prioridade/criticidade efetivamente alterada | `id`, `at` (ISO), `actor` (Supervisor), `before`/`after` (prioridade), `justification` (aprovação) |
| `PriorityRejected` | Solicitação de prioridade/criticidade negada | `id`, `at` (ISO), `actor` (Supervisor/Sistema), `before`/`after` (mantida), `justification` (reason for rejection) |
| `TaskAssigned` | Tarefa atribuída a analista | `id`, `at` (ISO), `actor` (Sistema), `before`/`after` (não atribuído/atribuído a [nome]), `justification` (motivo da atribuição) |
| `TaskStarted` | Execução iniciada pelo analista | `id`, `at` (ISO), `actor` (Analista), `before`/`after` (Atribuído/Em Execução), `justification` (início das atividades) |
| `TaskReassigned` | Tarefa reatribuída a outro analista | `id`, `at` (ISO), `actor` (Supervisor), `before`/`after` (de/[nome antigo]/para/[nome novo]), `justification` (motivo) |
| `DependencyOpened` | Dependência externa identificada | `id`, `at` (ISO), `actor` (Analista), `before`/`after` (Em Execução/Aguardando Dependência), `justification` (tipo e referência da dependência) |
| `DependencyResolved` | Dependência externa resolvida | `id`, `at` (ISO), `actor` (Equipe responsável), `before`/`after` (Aguardando Dependência/Em Execução), `justification` (como foi resolvida) |
| `InformationRequested` | Solicitação de informações ao solicitante | `id`, `at` (ISO), `actor` (Analista), `before`/`after` (Em Execução/Aguardando Informação), `justification` (que informações são necessárias) |
| `InformationReceived` | Resposta do solicitante às informações solicitadas | `id`, `at` (ISO), `actor` (Solicitante), `before`/`after` (Aguardando Informação/Em Execução), `justification` (conteúdo da resposta) |
| `ApprovalRequested` | Solicitação de aprovação enviada ao supervisor | `id`, `at` (ISO), `actor` (Analista), `before`/`after` (Em Execução/Aguardando Aprovação), `justification` (etapa e motivo da aprovação) |
| `ApprovalGranted` | Aprovação concedida pelo supervisor | `id`, `at` (ISO), `actor` (Supervisor), `before`/`after` (Aguardando Aprovação/Em Execução), `justification` (decisão e motivação) |
| `ApprovalRejected` | Aprovação negada pelo supervisor | `id`, `at` (ISO), `actor` (Supervisor), `before`/`after` (Aguardando Aprovação/Retrabalho), `justification` (motivo da rejeição) |
| `SolutionRegistered` | Solução técnica registrada pelo analista | `id`, `at` (ISO), `actor` (Analista), `before`/`after` (Execução/Solução Registrada), `justification` (descrição da solução) |
| `SolutionValidated` | Validação da solicitante sobre a solução | `id`, `at` (ISO), `actor` (Solicitante), `before`/`after` (Solução Registrada/Concluída/Retrabalho), `justification` (confirmação ou motivo da insatisfação) |
| `ReworkStarted` | Novo ciclo de retrabalho iniciado | `id`, `at` (ISO), `actor` (Analista/Sistema), `before`/`after` (Solução Registrada/Retrabalho), `justification` (motivo do retrabalho), `attemptNumber`, `previousSolution` |
| `CaseClosedManually` | Fechamento manual do atendimento | `id`, `at` (ISO), `actor` (Gestor/Usuário), `before`/`after` (Concluído/Fechado), `justification` (motivo do fechamento), `closureType` ("manual") |
| `CaseClosedAutomatically` | Fechamento automático (19h) | `id`, `at` (ISO), `actor` (Sistema), `before`/`after` (Concluído/Fechado), `justification` ("Fechamento automático 19h"), `wasSolutionValidated` (boolean) |
| `CaseLinked` | Novo ticket criado vinculado a outro | `id`, `at` (ISO), `actor` (Sistema), `before`/`after` (—, [novo ticket]/relacionado a [ticket pai]), `justification` (retorno após período), `parentCaseId`, `daysSinceClose` |
| `CaseReopened` | Caso original reaberto após retorno dentro de janela | `id`, `at` (ISO), `actor` (Sistema/Solicitante), `before`/`after` (Fechado/Em Execução), `justification` (retorno dentro de 14 dias), `originalCaseId`, `daysSinceClose` |

---

## 6.9 Diagramas de sequência

### 1. Abertura e triagem do ticket

```mermaid
sequenceDiagram
    participant S as Solicitante SPPREV
    participant I as Interface OpIntel
    participant Srv as Service OpIntel
    participant Db as Banco de Dados
    participant T as Equipe Triagem Atlantic
    
    S->>I: Preencher formulário abertura ticket
    I->>Srv: Validar campos obrigatórios
    Srv->>Db: Inserir registro CaseCreated
    Db-->>Srv: Confirm insert
    Srv->>I: Exibir ticket criado com ID
    I-->>S: Mostrar ID e confirmação
    
    Note over S,T: Ticket encaminhado para fila de triagem
    
    T->>I: Acessar ticket da fila
    I->>T: Exibir dados do ticket
    T->>I: Verificar completude (descrição+categoria)
    alt Completude ok
        T->>Srv: Registrar CaseTriaged
        Srv->>Db: Atualizar status + evento
        Db-->>Srv: Confirm update
        Srv->>I: Atualizar interface status
    else Completude insuficiente
        T->>Srv: Registrar InformationRequested
        Srv->>Db: Inserir evento + notificar solicitante
        Db-->>Srv: Confirm
        Srv->>I: Mostrar pedido de informação
        I-->>S: Notificar solicitante
    end
```

### 2. Atribuição e execução da tarefa

```mermaid
sequenceDiagram
    participant A as Analista Técnico Atlantic
    participant I as Interface OpIntel
    participant Srv as Service OpIntel
    participant Db as Banco de Dados
    participant Su as Supervisor (se necessário)
    
    A->>I: Acessar ticket atribuído
    I->>Srv: Carregar dados do caso + workflow
    Srv->>Db: Verificar stage + aprovação necessária
    Db-->>Srv: Retornar configuração workflow
    alt Etapa requer aprovação
        Srv->>I: Mostrar aviso "autorização necessária"
    else Etapa libera
        Srv->>I: Liberar execução da etapa
    end
    
    A->>I: Iniciar execução (registrar atividade)
    A->>Srv: Registrar TaskStarted + marca inicial
    Srv->>Db: Inserir evento TaskStarted
    Db-->>Srv: Confirm
    Srv->>A: Confirmar execução liberada
    A->>I: Executar atividades + checklist + evidências
    A->>I: Concluir etapa + registrar notes
    I->>Srv: AplicarStageCompletion (próxima etapa ou escolha de transição)
    Srv->>Db: Inserir evento STAGE_COMPLETED + último transition
    Db-->>Srv: Confirm
    Srv->>I: Atualizar stage + progresso + timer
    I-->>A: Mostrar próxima etapa ou decisão de fluxo
```

### 3. Solicitação e recebimento de informações

```mermaid
sequenceDiagram
    participant A as Analista Técnico Atlantic
    participant S as Solicitante
    participant I as Interface OpIntel
    participant Srv as Service OpIntel
    participant Db as Banco de Dados
    participant N as Notificação
    
    A->>I: Identificar necessidade de informação adicional
    A->>Srv: Registrar InformationRequested
    Srv->>Db: Inserir evento + marcar caso Aguardando Informação
    Db-->>Srv: Confirm
    Srv->>N: Enviar notificação ao solicitante
    N-->>S: Enviar e-mail/SMS/WhatsApp
    
    Note over S: Solicitante recebe notificação e acessa ticket
    
    S->>I: Acessar ticket e visualizar solicitação
    S->>I: Preencher resposta/ Informação solicitada
    S->>Srv: Submeter resposta
    Srv->>Db: Atualizar caso + registrar InformationReceived + remover marca Aguardando Informação
    Db-->>Srv: Confirm
    Srv->>I: Atualizar interface - liberar execução
    Srv->>N: Notificar analista sobre resposta recebida
    N-->>A: Enviar notificação
    
    alt Problema resolvido
        A->>I: Confirmar que problema foi resolvido
    else Problema persistir
        A->>I: Indicar necessidade de retrabalho
    end
```

### 4. Aprovação do supervisor

```mermaid
sequenceDiagram
    participant A as Analista Técnico Atlantic
    participant Su as Supervisor SPPREV
    participant I as Interface OpIntel
    participant Srv as Service OpIntel
    participant Db as Banco de Dados
    
    A->>I: Concluir etapa que requer aprovação
    I->>Srv: Verificar se stage possui approval=true
    alt Stage requer aprovação
        Srv->>I: Bloquear avanço + mostrar solicitação de aprovação
        Srv->>Db: Registrar ApprovalRequested + marcar Aguardando Aprovação
        Db-->>Srv: Confirm
        Srv->>Su: Enviar notificação de solicitação pendente
        Su-->>Srv: Receber solicitação (via dashboard/email)
        
        Su->>I: Acessar solicitação de aprovação
        Su->>I: Revisar etapa e justificativa
        alt Aprovar
            Su->>Srv: Aprovar (registrar decisão)
            Srv->>Db: Inserir ApprovalGranted + remover marca Aguardando Aprovação
            Db-->>Srv: Confirm
            Srv->>I: Liberar etapa + avançar workflow
            I-->>A: Continuar execução
        else Rejeitar
            Su->>Srv: Rejeitar (registrar decisão e motivo)
            Srv->>Db: Inserir ApprovalRejected + marcar fluxo alternativo (Retrabalho ou outro caminho)
            Db-->>Srv: Confirm
            Srv->>I: Manter bloqueado ou direcionar para retrabalho
            I-->>A: Informar rejeição e próximo passo
        end
    else Stage não requer aprovação
        Srv->>I: Liberar avanço normalmente
        I-->>A: Prosseguir execução
    end
```

### 5. Encaminhamento e delegação

```mermaid
sequenceDiagram
    participant A as Analista Técnico Atlantic
    participant R as Novo Responsável
    participant O as Analista Original
    participant I as Interface OpIntel
    participant Srv as Service OpIntel
    participant Db as Banco de Dados
    
    alt Cenário 1 - Delegação por ausência
        A->>I: Solicitar delegação por ausência
        A->>Srv: Registrar TaskReassigned + novo responsável
        Srv->>Db: Inserir evento + atualizar responsáveis
        Db-->>Srv: Confirm
        Srv->>I: Atualizar interface - novo analista assume
        Srv->>O: Notificar análise original sobre reatribuição (histórico preservado)
        O-->>Srv: Confirmar recebimento
    
    alt Cenário 2 - Encaminhamento por especialização
        A->>I: Solicitar encaminhamento a equipe especializada
        A->>Srv: Registrar DependencyOpened + tipo especialização
        Srv->>Db: Inserir evento + alterar estado para Aguardando Dependência
        Db-->>Srv: Confirm
        Srv->>I: Mostrar encaminhamento + contexto encaminhado
        Srv->>R: Encaminhar ticket + todo histórico
        R-->>Srv: Confirmar recebimento
    end
```

### 6. Dependência de RDM/deploy

```mermaid
sequenceDiagram
    participant A as Analista Técnico Atlantic
    participant D as Equipe Deploy/RDM
    participant I as Interface OpIntel
    participant Srv as Service OpIntel
    participant Db as Banco de Dados
    
    A->>I: Identificar dependência externa (deploy/RDM)
    A->>Srv: Registrar DependencyOpened + tipo + referência
    Srv->>Db: Inserir evento + alterar estado para Aguardando Dependência
    Db-->>Srv: Confirm
    Srv->>I: Mostrar dependência ativa + prazo esperado
    D->>Srv: Realizar atividade externa (deploy/RDM)
    D->>Srv: Registrar DependencyResolved + resultado
    Srv->>Db: Inserir evento + alterar estado para Em Execução
    Db-->>Srv: Confirm
    Srv->>I: Esconder indicação de dependência + liberar execução
    A->>I: Continuar execução da etapa
```

### 7. Registro e validação da solução

```mermaid
sequenceDiagram
    participant A as Analista Técnico Atlantic
    participant S as Solicitante
    participant I as Interface OpIntel
    participant Srv as Service OpIntel
    participant Db as Banco de Dados
    participant N as Notificação
    
    A->>I: Concluir atividade técnica
    A->>Srv: Registrar SolutionRegistered + evidências + resultado testes
    Srv->>Db: Inserir evento + marcar Solução Registrada
    Db-->>Srv: Confirm
    Srv->>I: Mostrar tela de validação para solicitante
    Srv->>N: Enviar notificação a solicitante
    N-->>S: Notificar solicitante (e-mail/link ticket)
    
    Note over S: Solicitante acessa ticket
    
    S->>I: Acessar ticket e visualizar solução
    S->>I: Avaliar se problema foi resolvido
    alt Confirmar resolução
        S->>Srv: Registrar SolutionValidated (positivo)
        Srv->>Db: Atualizar caso + inserir evento SolutionValidated + mudar status para Concluído
        Db-->>Srv: Confirm
        Srv->>I: Atualizar interface - mostrar conclusão
        Srv->>N: Notificar encerramento
        N-->>S: Confirm encerramento
    else Problema persistir
        S->>Srv: Registrar SolutionValidated (negativo/retrabalho)
        Srv->>Db: Inserir evento + marcar Retrabalho + reiniciar ciclo Execução
        Db-->>Srv: Confirm
        Srv->>I: Mostrar opção de novo ciclo de solução
        Srv->>N: Notificar necessidade de retrabalho
        N-->>A: Notificar analista
    end
```

### 8. Retrabalho

```mermaid
sequenceDiagram
    participant A as Analista Técnico Atlantic
    participant S as Solicitante
    participant I as Interface OpIntel
    participant Srv as Service OpIntel
    participant Db as Banco de Dados
    
    alt Cenário 1 - Primeira tentativa de retrabalho
        alt Com problema identificado na validação
            A->>I: Identificar insuficiência da solução
            A->>Srv: Registrar ReworkStarted + motivo + tentativa 1 + solução anterior
            Srv->>Db: Inserir evento + mudar status para Retrabalho
            Db-->>Srv: Confirm
            Srv->>I: Liberar nova execução do ciclo
            I-->>A: Mostrar nova etapa inicial
        else Solicitante solicita novo ciclo
            S->>Srv: Solicitar novo ciclo de solução
            Srv->>Db: Inserir ReworkStarted + registrar solicitação
            Db-->>Srv: Confirm
            Srv->>I: Iniciar novo ciclo mantendo histórico
        end
    
    alt Cenário 2 - Múltiplas tentativas (exceção E10)
        A->>Srv: Incrementar attemptNumber
        Srv->>Db: Atualizar ReworkStarted + novo attemptNumber
        Db-->>Srv: Confirm
        if attemptNumber >= 3
            Srv->>I: Alertar sobre limite de tentativas
            I-->>A: Sugerir criação de novo ticket (A11)
        else
            Srv->>I: Liberar nova execução
            I-->>A: Mostrar próxima tentativa
        end
    end
```

### 9. Fechamento automático

```mermaid
sequenceDiagram
    participant Srv as Service OpIntel (scheduler)
    participant I as Interface OpIntel
    participant Db as Banco de Dados
    participant T as KPIs/Indicadores
    
    note over Srv: Agendado diário às 18:50
    
    Srv->>Db: Consultar casos satisfeitos: status=Concluído + solução registrada + 19h sem nova movimentação
    Db-->>Srv: Retornar lista de casos elegíveis
    Srv->>Db: Inserir CaseClosedAutomatically + evento + tipo fechamento "automático"
    Db-->>Srv: Confirm
    Srv->>I: Atualizar interface - marcar casos fechados automaticamente
    Srv->>T: Atualizar indicadores (casos fechados automáticos, tempo ciclo)
    T-->>Srv: Confirm update
    
    note over Srv: Cada caso gera: CaseClosedAutomatically event, KPI increment, histórico preservado
```

### 10. Retorno após 14 dias e criação de ticket relacionado

```mermaid
sequenceDiagram
    participant S as Solicitante
    participant I as Interface OpIntel
    participant Srv as Service OpIntel
    participant Db as Banco de Dados
    participant T as Equipe de Suporte
    
    S->>I: Acessar sistema e registrar nova demanda relacionada
    S->>Srv: Verificar caso anterior + data fechamento
    alt Caso anterior fechado há ≤ 14 dias
        Srv->>Db: Reabrir caso original + mudar status para Em Execução
        Db-->>Srv: Confirm
        Srv->>I: Mostrar caso reaberto com histórico
        T-->>S: Retomar atendimento no caso original
    alt Caso anterior fechado há > 14 dias
        Srv->>Db: Criar novo ticket + link parentCaseId + registrar CaseCreated + CaseLinked
        Db-->>Srv: Confirm new ticket
        Srv->>I: Exibir novo ticket + indicar relação com anterior
        T-->>S: Atender novo ticket como caso independente
    else Sem histórico anterior
        Srv->>Db: Criar novo ticket sem link + registrar CaseCreated
        Db-->>Srv: Confirm
        Srv->>I: Criar ticket fresh
    end
```

---

## 6.10 Correspondência com o protótipo atual

| Tela Atual do OpIntel | Etapa do Fluxo SPPREV | Caso de Uso Relacionado | Ajuste Necessário |
|----------------------|----------------------|------------------------|-------------------|
| Visão Geral (Dashboard) | Várias (todas) | Monitoramento de indicadores, filtros, status geral | Manter; adaptar filtros para categorias/criticidade SIGEPREV |
| Minhas Tarefas (Dashboard) | Etapa 7-8 (Execução/Atribuição) | Lista de tarefas atribuídas ao técnico | Manter lista + adicionar filtro por status de aprovação/dependência |
| Detalhes do Atendimento | Etapa 2-9 (Triagem-Execução) | Visualizar ticket, histórico, dados do caso | Manter estrutura + adicionar campos: categoria SIGEPREV, dependências, aprovação pendente |
| Identificação do Equipamento | Etapa 1 (Abertura) | Registro de ativo/equipamento relacionado | Adaptar para cadastro de patrimônio SIGEPREV; vincular ao checklist |
| Checklist Inicial | Etapa 2-3 (Triagem/Classificação) | Checklist de abertura e condições iniciais | Estender checklist com itens SIGEPREV; manter campos obrigatórios |
| Execução da Manutenção | Etapa 8-10 (Execução+Info) | Executar etapas, registrar checklist, evidências | Adaptar stages/transitions para fluxo SIGEPREV; adicionar aprovação gerencial onde houver |
| Encaminhamento | Etapa 5 (Encaminhamento) | Delegar/encaminhar a outra equipe | Manter estrutura; adicionar campos: motivo encaminhamento, dependências, preservar histórico |
| Testes Finais | Etapa 11 (Validação) | Registrar resultados testes | Adaptar checklist de testes para validar solução SIGEPREV; conectar com validação solicitante |
| Registro da Solução | Etapa 9-10 (Solução) | Descrever solução, procedimentos | Adaptar campos para descrição solução SIGEPREV; evidências técnicas; conectar validação |
| Confirmação de Conclusão | Etapa 12-13 (Fechamento) | Confirmar conclusão, finalizar | Manter estrutura; adicionar tipo de fechamento (manual/automático); registrar motivo; SLA |
| Histórico de Eventos | Todas as etapas | Registros cronológicos auditáveis | Manter; garantir que todos os eventos RN-10 sejam incluídos (Type, Atactor, timestamps, justification) |
| Notificações | Várias (E5, E6, E7, etc.) | Notificações de solicitações, respostas, aprovações | Manter estrutura; adicionar tipos: InformationReceived, ApprovalGranted/Rejected, DependencyResolved, ReworkStarted |
| Gestão de Casos (Gestor) | Várias (todas) | Filtros, ações em lote, indicadores | Estender filtros por: categoria SIGEPREV, status de aprovação, dependência; ações em lote com justificativa obrigatória |
| Fluxos de Trabalho | Construtor | Configurar workflows, stages, aprovação, evidência, checklist | Adaptar construtor para aceitar transitions condicionais (como s-diag); adicionar campos aprovação por stage; evidência por stage |
| Solicitações Gerenciais | NOVA tela (v4) | Autorizações, esclarecimentos, escalonamentos | Implementar completamente; integrar com RN-04, RN-07; badge reqBadge na navbar; tela g-solicitacoes |

### Observações sobre a correspondência

1. O protótipo V4 já possui estrutura para `transitions` em stages (s-diag com tr-diag-backup/install/config) - pode ser reutilizado como modelo para transitions SIGEPREV.

2. O `reqBadge` e tela `g-solicitacoes` (adicionados na V4) são essenciais para gerenciar as aprovações (RN-04, RN-07) e solicitações de prioridade (RN-03).

3. O `openCaseExecution` (botão em renderCaso) permite que o fluxo seja iniciado a partir de qualquer case na gestão, conectando o caso de uso ao técnico.

4. A marcação `markEvidence(input)` agora armazena `{name, size, type, at}` - necessária para registrar evidências técnicas do SIGEPREV.

5. O timer com `TIME_SCALE=60` e timestamps de início/pausa/resumo (activeMinutes/pausedMinutes) é essencial para o SLA (RN-05) e exceções de tempo (E8, E9).

6. O `CASES.forEach(c=>runFor(c))` inicialização garante que todos os tickets tenham instância de execução ativa, conforme requisito de unificação do modelo.

---

## 6.11 Critérios de Aceite

- [ ] Fluxo completo de abertura a fechamento de ticket documentado com todas as 12 etapas do ciclo de vida
- [ ] Todas as exceções E1-E11 mapeadas com comportamentos esperados, atores, eventos e consequências de SLA
- [ ] 10 regras de negócio (RN-01 a RN-10) definidas e verificáveis
- [ ] Tabela completa de estados e transições cobrindo todas as transições críticas (T1-T7)
- [ ] 18 eventos de auditoria identificados com campos mínimos de registro
- [ ] 10 diagramas de sequência cobrindo os cenários principais de interação
- [ ] Tabela de correspondência protótipo↔caso de uso preenchida com 22 linhas identificando ajustes necessários
- [ ] Documentação estruturada seguindo o modelo solicitado (seções 6.1 a 6.10)
- [ ] Marcações **[PENDENTE DE VALIDAÇÃO COM SPPREV / ATLANTIC]** em todos os itens que requerem confirmação com o negócio
- [ ] Rastreabilidade comprovada com requisitos funcionais do OpIntel (pelo menos 80% dos RFs mapeados)

---

## 6.12 Pendências de Validação

| ID | Item | Decisão Necessária | Responsável |
|----|------|-------------------|-------------|
| P1 | Validação da regra de reabertura (≥ 14 dias vs ≤ 14 dias) | Confirmar se a regra de 14 dias é fixa ou pode ser parametrizada pelo negócio | SPPREV/Atlantic |
| P2 | Criticidade ajustada pela matriz de SLA - quais critérios exatos definem quando a criticidade do usuário difere da matriz | Definir regras de prioridade para cada categoria SIGEPREV | SPPREV |
| P3 | Definição dos tipos de dependência externa (RDM, deploy, mudança de infra, fornecedor) | Catalogar tipos de dependência e seus respectivos responsáveis e prazos | Atlantic/Infra |
| P4 | Regra de fechamento automático às 19h - quais critérios de elegibilidade (ex: só se solução registrada? se não houver reclamação?) | Confirmar política de fechamento automático | SPPREV/Gestão |
| P5 | Limite de tentativas de retrabalho (exceção E10: após 3 ciclos criar novo ticket) | Definir se 3 é o limite ou pode ser configurado | SPPREV/Atlantic |
| P6 | Política de notificações: canal, frequência e conteúdo para cada tipo de evento (InformationRequested, ApprovalGranted, etc.) | Definir regras de comunicação com solicitante e equipes | Gestão/Comunicação |
| P7 | Campos obrigatórios mínimos no formulário de abertura de ticket (além dos já previstos) | Confirmar quais dados são essenciais para triagem SIGEPREV | SPPREV |
| P8 | Integração com Help360: quais campos do ticket devem ser sincronizados com o sistema legado | Definir dados que permaneçam em Help360 e quais são gerenciados no OpIntel | Atlantic/IT |
| P9 | Definição dos KPIs e indicadores a serem monitorados (tempo ciclo, tempo espera, taxa de retrabalho, fechamento automático %) | Definir quais métricas serão exibidas nos dashboards | Gestão/Analytics |
| P10 | Validacão da regra RN-10 sobre vinculação de tickets (parentCaseId, SLA próprio a partir da criação) | Confirmar modelo de dados para tickets relacionados | Banco de Dados/Arquitetura |