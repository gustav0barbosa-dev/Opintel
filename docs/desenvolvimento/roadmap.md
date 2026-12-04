# OpIntel - Roadmap de Desenvolvimento

## Visão Geral
Roadmap estruturado em 8 fases para evolução da plataforma OpIntel de V3 para V4 com núcleo operacional unificado e integração SPPREV.

---

## Fase 1 - Base (Sprints 1-2) ✅
```text
[√] Estrutura de pastas e configurações principais
[√] Modelos de dados (WorkflowDefinition, WorkflowStage, Case, Request)
[√] API REST básica (CRUD de fluxos e tickets)
[√] Autenticação simulada (login/demo)
[√] Protótipo HTML V4 funcional
[√] Integração com caso de uso SPPREV
```
**Entregáveis:**
- Pastas definidas em docs/arquitetura/
- Classes TypeScript criadas (WorkflowDefinition, Case, Request, Task, ExternalDependency, Approval, WorkflowStage, WorkflowTransition, WorkflowInstance)
- API routes configuradas
- Protótipo V4 com núcleo operacional
- Documentação completa (MODELO_DE_DADOS_v4.md, LEIA-ME_v4.md, caso_uso_SIGEPREV.md, Opintel_Estrutura_principal_plataforma.md)

---

## Fase 2 - Core (Sprints 3-4) 🔄
```text
[ ] Motor de workflow versionado
[ ] Tarefas e atribuição (assign/start/complete/return)
[ ] Aprovações gerenciais
[ ] Dependências externas
[ ] Timer e indicadores de SLA
[ ] Histórico de eventos e auditoria
```
**Objetivos Principais:**
- Implementar motor que gerencia instâncias de workflow vinculadas a tickets
- API completa de tarefas (assign, start, complete, return)
- Sistema de aprovações com validação por etapa
- Integração de dependências externas (RDM, deploy, etc.)
- Timer temporal com TIME_SCALE=60 implementado nos frontend e backend
- Auditoria completa de eventos (quando, quem, o que mudou)

**Dependencies:** Fase 1 concluída

---

## Fase 3 - Gerencial (Sprints 5-6) 📋
```text
[ ] Dashboards de indicadores
[ ] Filtros avançados (período, equipe, workflow)
[ ] Ações em lote
[ ] Permissões granulares por etapa
[ ] Relatórios exportáveis (JSON/CSV)
[ ] Integração com sistemas externos (Help360)
```
**Objetivos Principais:**
- Dashboards com indicadores de carga, SLA, espera, retrabalho
- Filtros por período, equipe, workflow status
- Ações em lote em tickets e tarefas
- Permissões granulares configuráveis por etapa e ação
- Exportação de relatórios em JSON e CSV
- Webhooks/integração com Help360 e outros sistemas

**Dependencies:** Fase 2 concluída

---

## Fase 4 - Evolução (Sprints 7-8) 🚀
```text
[ ] Editor visual de workflows (node-based lite)
[ ] Machine learning para predição de gargalos
[ ] Integração com IA para sugestão de próximos passos
[ ] Aplicativo mobile para técnicos
[ ] Notificações push
[ ] Multi-tenant (múltiplas organizações)
```
**Objetivos Principais:**
- Editor arrastar-soltar para criação visual de workflows
- Algoritmos de predição de tempos e gargalos
- Sugestões baseadas em IA do próximo passo recomendado
- Aplicativo mobile nativo ou PWA
- Notificações push para mudanças de etapa e aprovações
- Suporte a múltiplas organizações (tenancy)

**Dependencies:** Fase 3 concluída

---

## Índice de Progresso Geral

| Fase | Status | Sprint Inicial | Sprint Final |
|------|--------|----------------|--------------|
| 1 - Base | ✅ Concluída | Sprint 1 | Sprint 2 |
| 2 - Core | 🔄 Em andamento | Sprint 3 | Sprint 4 |
| 3 - Gerencial | ⏳ Pendente | Sprint 5 | Sprint 6 |
| 4 - Evolução | ⏳ Pendente | Sprint 7 | Sprint 8 |