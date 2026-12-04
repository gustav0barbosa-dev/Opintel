# OpIntel - Backlog de Desenvolvimento

## Prioridades Atuais (Sprint 3-4 - Core)

### High Priority
- [ ] Implementar motor de workflow versionado
  - Criar service que gerencia WorkflowInstance por caseId
  - Versionamento: workflowVersion fixado na criação do ticket
  - Published version imutável para tickets em andamento
  
- [ ] API de tarefas completa
  - GET /api/v1/tasks/meu-tasks
  - POST /api/v1/tasks/{id}/assign
  - POST /api/v1/tasks/{id}/start
  - POST /api/v1/tasks/{id}/complete
  - POST /api/v1/tasks/{id}/return

- [ ] Sistema de aprovações gerenciais
  - POST /api/v1/approvals/{id}/approve
  - POST /api/v1/approvals/{id}/reject
  - Validação de permissões por etapa

- [ ] Dependências externas
  - POST /api/v1/dependencies
  - PATCH /api/v1/dependencies/{id}/resolve
  - Tipos: RDM, deploy, mudança_infra, fornecedor, outro

- [ ] Timer temporal TIME_SCALE=60
  - Implementar no backend: conversão de timestamps
  - Implementar no frontend: display timer atualizado
  - Pausa/retomada de cronômetro por workflow instance

- [ ] Histórico de eventos e auditoria
  - Registrar todo transition/approval/task change
  - Formato: {id, tipo, descricao, at, ator, antes/depois, justificativa}
  - Filtro e exportação de histórico

---

## Backlog da Sprint 5-6 (Gerencial)

### Medium Priority
- [ ] Dashboards de indicadores
  - SLA por etapa (cumprimento/atrraso)
  - Carga de trabalho por analista
  - Tempo médio por etapa
  - Retrabalho e exceções

- [ ] Filtros avançados
  - Filtro por período (data criação, data fechamento)
  - Filtro por equipe/responsavel
  - Filtro por workflow/categoria
  - Filtro por status e prioridade

- [ ] Ações em lote
  - Reatribuir múltiplas tarefas
  - Alterar prioridade em lote
  - Fechar/cancelar lote de tickets

- [ ] Permissões granulares por etapa
  - Configuração por papel (role) por etapa
  - API para definir permissões customizadas
  - Validação no backend (não apenas UI)

- [ ] Relatórios exportáveis
  - JSON/CSV de histórico de tickets
  - Relatório de SLA por workflow
  - Relatório de carga de trabalho

- [ ] Integração Help360
  - Webhooks para sincronização
  - Mapeamento de campos existentes
  - Migração de dados legacy

---

## Backlog da Sprint 7-8 (Evolução)

### Low Priority
- [ ] Editor visual de workflows (node-based lite)
  - Interface arrastar-soltar
  - Configuração de etapas e transições visual
  - Preview e validação antes de publicar

- [ ] Machine learning para predição de gargalos
  - Modelo preditor de tempos de etapa
  - Alertas de risco de atraso
  - Sugestões de alocação de recursos

- [ ] Integração com IA para sugestão de próximos passos
  - Recomendação de próxima etapa baseada em histórico
  - Sugestão de responsável baseado em carga

- [ ] Aplicativo mobile para técnicos
  - PWA ou app nativo
  - Visualização de tarefas atribuídas
  - Registro de atividades e evidências mobile

- [ ] Notificações push
  - Notificação de nova tarefa atribuída
  - Lembrete de SLA prestes a expirar
  - Aprovação/rejeição remota

- [ ] Multi-tenant (múltiplas organizações)
  - Isolamento de dados por organização
  - API tenant-aware
  - Configuração de domínio próprio

---

## Definição de Pronto (Definition of Done)

### Para cada história/feature:
- [ ] Código implementado e testado
- [ ] Documentação atualizada
- [ ] Testes unitários cobertura ≥ 80%
- [ ] Testes de integração passando
- [ ] Código revisado (pull request)
- [ ] Deploy em ambiente de homologação
- [ ] Feedback do usuário/documentação técnica

### Critical Checks (46 checks do harness)
- [ ] Todos os checks válidos após implementação
- [ ] REQUESTS model operacional
- [ ] Timer TIME_SCALE=60 funcionando
- [ ] Fluxo SPPREV 12 etapas mapeado
- [ ] Exceções E1-E11 documentadas e validáveis
- [ ] Regras RN-01 a RN-10 implementáveis