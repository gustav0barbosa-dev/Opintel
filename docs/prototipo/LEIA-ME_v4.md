# OpIntel · Protótipo V4

Evolução do protótipo com modelo de execução unificado, solicitações gerenciais e transições condicionais.

Arquivo principal: `OpIntel_prototipo_completo.html`
Versão anterior preservada em: `../arquivo/OpIntel_prototipo_v2_backup.html` (histórico)

## Novidades da V4

### Prioridade 1: Unificação do modelo de execução
- **Todo caso agora usa instância de workflow** — elimina a dependência especial do CASE-1045.
- `startWorkflow()` sempre começa na primeira etapa da versão fixada.
- `runFor(c)` cria `visited`, `startedAt`, `pausedMs`, `pausedAt`, `completedAt`, `requestId`, `lastTransition`.
- `CASES.forEach(c=>runFor(c))` inicializa runs para todos os casos no startup.

### Prioridade 2: Correção do ciclo de execução
- Início correto, avanço de etapas, autorização, pausa, retomada, encaminhamento, retrabalho e conclusão.
- Timer usa `TIME_SCALE=60` (1s real = 1min simulado) com timestamps de início/pausa/resumo/conclusão.
- `activeMinutes(c)` e `pausedMinutes(c)` calculam tempo a partir de marcos temporais.

### Prioridade 3: Transições e condições
- Etapas podem ter `transitions` configurados: `{id, when, target}`.
- Ao concluir uma etapa com transições, técnico escolhe o caminho em modal.
- Transições registradas no histórico com `lastTransition`.
- Stage config no construtor permite marcar `approval`, `evidence`, `checklist` por etapa.

### Prioridade 4: Painel de solicitações gerenciais
- Nova navegação **Solicitações** no perfil do gestor (`g-solicitacoes`).
- Lista solicitações pendências de autorização, esclarecimento e escalonamento.
- Ações: Aprovar, Rejeitar, Marcar como respondida, Aprovar encaminhamento, Devolver ao técnico.
- `reqBadge` na navbar mostra contador de solicitações pendentes.
- `openRequestDecision(id, decision)` abre modal com justificativa.

### Prioridade 5: Preparação de persistência
- Documento `MODELO_DE_DADOS_v4.md` com entidades e contratos.
- Dados em `localStorage` (workflows/filtros) e em memória (casos/eventos/execução).
- "Restaurar demo" substitui workflows pelo seed original.

## Como abrir

1. Abra o arquivo HTML diretamente no navegador (Chrome, Edge ou Firefox).
2. Use o seletor **Técnico / Gestor** no topo da barra lateral para alternar entre perfis.
3. Tela de login é demonstrativa; não é necessária para navegar.

Não há servidor, build ou instalação. Os dados de demonstração são carregados em memória; workflows publicados e filtros salvos ficam no `localStorage` do navegador.

## Roteiro de demonstração

### 1. Gestor configura e publica um workflow

1. Entre como **Gestor**.
2. Abra **Fluxos de trabalho**.
3. Selecione um workflow (ex: **Manutenção de computador**) e clique em **Abrir construtor**.
4. Altere o nome de uma etapa, o SLA, a equipe, o checklist, marque **Exige autorização gerencial** / **Exige evidência**.
5. Configure transições condicionais na etapa (ex: "Se for falha física → encaminhar para assistência").
6. Clique em **Validar** para ver erros e avisos.
7. Clique em **Publicar vN** e confirme. A versão publicada torna-se imutável.
8. Use **Ver versão publicada** para conferir exatamente o que o técnico receberá.

> Casos já iniciados continuam na versão com que foram abertos. A nova versão vale para novos casos.

### 2. Técnico executa a versão publicada

1. No construtor, clique em **▶ Testar versão**. O sistema cria um caso de teste (`CASE-11xx`) e abre a execução no perfil do técnico.
2. Percorra as etapas. Cada etapa mostra:
   - instrução configurada pelo gestor;
   - checklist obrigatório;
   - exigência de evidência, quando marcada;
   - bloqueio por autorização gerencial, quando marcada;
   - **decisião de fluxo**, quando a etapa tem transições configuradas — ao concluir, escolha um dos caminhos.
3. Conclua as etapas. Ao final, o sistema abre os **Testes finais** com o checklist da última etapa publicada.
4. Aprove os testes, registre a solução e confirme a conclusão.
5. Abra **Histórico de eventos** para ver os eventos auditáveis do caso, com tipo, ator, estado anterior/posterior e justificativa. Use **Exportar JSON** para baixar o registro.

### 3. Técnico solicita autorização ao gestor

1. Na etapa que exigir aprovação, o técnico clica em **Solicitar autorização ao gestor**.
2. A etapa fica bloqueada e o caso vai para **Aguardando autorização**.
3. Como gestor, abra **Solicitações gerenciais** (`g-solicitacoes`).
4. Veja a solicitação pendente, informe a justificativa e **Aprove** ou **Rejeite**.
5. Volte ao técnico: a etapa é liberada (ou caso vai para Retrabalho) e a decisão aparece no histórico.

### 4. Gestor acompanha o caso

1. Volte ao perfil **Gestor**.
2. Em **Visão geral**, os indicadores, gráficos, gargalos e alertas são recalculados a partir dos casos.
3. Use os filtros de **período**, **equipe** e **workflow**; todos os blocos são recalculados.
4. Abra **Tarefas e atendimentos** para:
   - ordenar por qualquer coluna;
   - paginar em 5, 10 ou 20 linhas;
   - selecionar vários casos e executar ações em lote;
   - aplicar filtros prontos ou salvar um filtro no navegador.
5. Abra um caso para ver o workflow e a versão fixada, o histórico completo e as ações gerenciais com justificativa obrigatória.

### 5. Demonstrar encaminhamento e escalonamento

1. Na execução do técnico, use **Encaminhar** para enviar caso a outra equipe.
2. Como gestor, use **Escalar caso** para marcar prioridade alta e acompanhamento da gestão.
3. Solicitações de escalonamento aparecem no painel **Solicitações gerenciais**.

## Escopo implementado v4

- Biblioteca de workflows com rascunho, versão publicada, duplicação e restauração da demo.
- Construtor visual com etapas ordenáveis, configuração de equipe, SLA, aprovação, evidência, checklist e **transições condicionais**.
- Validação antes da publicação e histórico de versões.
- Publicação imutável e execução fixada à versão de abertura do caso.
- Execução do técnico guiada pela versão publicada, com checklist dinâmico, evidência, bloqueio por aprovação e **decisião de fluxo**.
- Caso de teste criado a partir do construtor para demonstrar o fluxo ponta a ponta.
- Dashboard gerencial calculado a partir dos dados, com filtros de período, equipe e workflow.
- Tabela de casos com ordenação, paginação, seleção múltipla, ações em lote e filtros salvos.
- Histórico auditável com tipo de evento, ator, estado anterior/posterior, justificativa e exportação JSON.
- Indicadores de equipe derivados dos casos, com recomendações baseadas em carga, espera e retrabalho.
- **Painel de solicitações gerenciais** para autorizações, esclarecimentos e escalonamentos.
- **MODELO_DE_DADOS_v4.md** com entidades e contratos.

## Observações técnicas

- Chaves de `localStorage`:
  - `opintel.workflows.v3` — workflows, rascunhos e versões publicadas;
  - `opintel.filters.v1` — filtros salvos da tabela de casos.
- **Restaurar demo** em Fluxos de trabalho substitui os workflows salvos pela demonstração original.
- Casos de teste e eventos de sessão ficam em memória e são perdidos ao recarregar a página.
- Uploads de evidência são simulados; nenhum arquivo é enviado ou armazenado.
- O protótipo não usa backend, autenticação real ou persistência de casos.
- `TIME_SCALE=60` (1s real = 1min simulado); timestamps de início/pausa/resumo/conclusão alimentam o timer e indicadores.

## Limitações conhecidas

- A ocupação da equipe é uma estimativa demonstrativa, não um ranking de produtividade.
- Fluxos condicionais são gerenciados no modelo de dados; ainda não há editor visual de nós e conexões.
- Solicitações gerenciais são gerenciadas em memória local; recarregar a página lose as solicitações pendentes.
- Casos já iniciados não recebem automaticamente as transições de um workflow reaberto para edição.