# ADR-001 - Versionamento imutável de workflows

## Status

Aceito.

## Contexto

O protótipo V4 usava um número de versão (`workflowVersion`) e um índice de
etapa (`stageIndex`). Isso impedia caminhos condicionais e permitia que uma
alteração no fluxo afetasse casos já em andamento.

## Decisão

- `WorkflowDefinition` é o rascunho editável.
- A publicação valida o rascunho e gera uma `WorkflowVersion` imutável.
- O caso fixa `workflowVersionId` na abertura.
- A execução referencia a etapa por `currentStageId`, não por índice.
- Alterações estruturais exigem novo rascunho e nova versão.

## Consequências

- Casos em andamento permanecem estáveis.
- Várias organizações podem ter versões com números sobrepostos.
- A API e a UI passam a trabalhar com `workflowVersionId` e `currentStageId`.
- Consultas de versão precisam considerar `workflowDefinitionId` + `versionNumber`.
