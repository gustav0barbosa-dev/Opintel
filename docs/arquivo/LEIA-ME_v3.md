# OpIntel · Protótipo V3

Evolução do protótipo navegável com foco no **Construtor de Workflows** e na integração entre a configuração do gestor e a execução do técnico.

Arquivo principal: `OpIntel_prototipo_completo.html`  
Versão anterior preservada em: `OpIntel_prototipo_v2_backup.html`

## Como abrir

1. Abra o arquivo HTML diretamente no navegador (Chrome, Edge ou Firefox).
2. Use o seletor **Técnico / Gestor** no topo da barra lateral para alternar entre os perfis.
3. A tela de login é demonstrativa e pode ser exibida pelo console com `showLogin()`; não é necessária para navegar.

Não há servidor, build ou instalação. Os dados de demonstração são carregados em memória; workflows publicados e filtros salvos ficam no `localStorage` do navegador.

## Roteiro de demonstração

### 1. Gestor configura e publica um workflow

1. Entre como **Gestor**.
2. Abra **Fluxos de trabalho**.
3. Selecione **Manutenção de computador** e clique em **Abrir construtor**.
4. Altere o nome de uma etapa, o SLA, a equipe, o checklist ou marque **Exige autorização gerencial** / **Exige evidência**.
5. Clique em **Validar** para ver erros e avisos.
6. Clique em **Publicar vN** (a próxima versão) e confirme. A versão publicada torna-se imutável.
7. Use **Ver versão publicada** para conferir exatamente o que o técnico receberá.

> Casos já iniciados continuam na versão com que foram abertos. A nova versão vale para novos casos.

### 2. Técnico executa a versão publicada

1. No construtor, clique em **▶ Testar versão**. O sistema cria um caso de teste (`CASE-11xx`) e abre a execução no perfil do técnico.
2. Percorra as etapas. Cada etapa mostra:
   - instrução configurada pelo gestor;
   - checklist obrigatório;
   - exigência de evidência, quando marcada;
   - bloqueio por autorização gerencial, quando marcada.
3. Conclua as etapas. Ao final, o sistema abre os **Testes finais** com o checklist da última etapa publicada.
4. Aprove os testes, registre a solução e confirme a conclusão.
5. Abra **Histórico de eventos** para ver os eventos auditáveis do caso, com tipo, ator, estado anterior/posterior e justificativa. Use **Exportar JSON** para baixar o registro.

### 3. Gestor acompanha o caso

1. Volte ao perfil **Gestor**.
2. Em **Visão geral**, os indicadores, gráficos, gargalos e alertas são recalculados a partir dos casos.
3. Use os filtros de **período**, **equipe** e **workflow**; todos os blocos são recalculados.
4. Abra **Tarefas e atendimentos** para:
   - ordenar por qualquer coluna;
   - paginar em 5, 10 ou 20 linhas;
   - selecionar vários casos e executar ações em lote;
   - aplicar filtros prontos ou salvar um filtro no navegador.
5. Abra um caso para ver o workflow e a versão fixada, o histórico completo e as ações gerenciais com justificativa obrigatória.

### 4. Demonstrar autorização

1. Na etapa **Instalação de sistemas** (workflow de manutenção), o técnico clica em **Solicitar autorização ao gestor**.
2. A etapa fica bloqueada e o caso vai para **Aguardando autorização**.
3. Como gestor, abra o caso em **Tarefas e atendimentos** e use **Autorizar etapa**, informando a justificativa.
4. Volte ao técnico: a etapa é liberada e a decisão aparece no histórico.

## Escopo implementado

- Biblioteca de workflows com rascunho, versão publicada, duplicação e restauração da demo.
- Construtor visual com etapas ordenáveis, configuração de equipe, SLA, aprovação, evidência e checklist.
- Validação antes da publicação e histórico de versões.
- Publicação imutável e execução fixada à versão de abertura do caso.
- Execução do técnico guiada pela versão publicada, com checklist dinâmico, evidência e bloqueio por aprovação.
- Caso de teste criado a partir do construtor para demonstrar o fluxo ponta a ponta.
- Dashboard gerencial calculado a partir dos dados, com filtros de período, equipe e workflow.
- Tabela de casos com ordenação, paginação, seleção múltipla, ações em lote e filtros salvos.
- Histórico auditável com tipo de evento, ator, estado anterior/posterior, justificativa e exportação JSON.
- Indicadores de equipe derivados dos casos, com recomendações baseadas em carga, espera e retrabalho.

## Observações técnicas

- Chaves de `localStorage`:
  - `opintel.workflows.v3` — workflows, rascunhos e versões publicadas;
  - `opintel.filters.v1` — filtros salvos da tabela de casos.
- **Restaurar demo** em Fluxos de trabalho substitui os workflows salvos pela demonstração original.
- Casos de teste e eventos de sessão ficam em memória e são perdidos ao recarregar a página.
- Uploads de evidência são simulados; nenhum arquivo é enviado ou armazenado.
- O protótipo não usa backend, autenticação real ou persistência de casos.

## Limitações conhecidas

- As telas iniciais do técnico (detalhes, scanner, checklist inicial) ainda usam o caso demonstrativo `CASE-1045`. O fluxo de teste do construtor entra diretamente na execução do novo caso.
- Os casos criados por **Testar versão** não são persistidos entre recarregamentos.
- A ocupação da equipe é uma estimativa demonstrativa, não um ranking de produtividade.
