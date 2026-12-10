# OpIntel — Roadmap de Desenvolvimento

> **Roadmap de 8 fases:** a evolução acordada (fundação configurável → módulos
> operacionais → consolidação) está documentada nas entregas
> [Fase 1 — Desacoplamento Helpdesk × Workflow](fase-1-desacoplamento.md) e
> [Fase 2 — Personalização da organização](fase-2-personalizacao.md).
> As fases 0–4 abaixo registram o histórico técnico já entregue.

## Visão geral

Evolução da plataforma em fases incrementais. Cada fase entrega uma base
verificável antes de avançar: primeiro a fundação técnica, depois os cadastros e
workflows versionados, em seguida a execução operacional e, por fim, a camada
gerencial e as evoluções.

> **Critério de status:** um item só é marcado como concluído quando existe
> código, migração e teste correspondentes. Tela, protótipo ou documento de
> referência **não** contam como funcionalidade implementada.

---

## Fase 0 — Fundação (concluída)

```text
[✓] Backend Spring Boot com perfis dev, test e prod
[✓] PostgreSQL como banco alvo e H2 para testes de integração
[✓] Flyway como fonte do esquema; Hibernate apenas com ddl-auto=validate
[✓] Migrações V1 (esquema), V2 (constraints/índices) e V3 (seed)
[✓] Contrato único de erros da API + Bean Validation
[✓] Health check, logs com X-Request-Id e OpenAPI/Swagger
[✓] Segurança base: rotas públicas restritas, 401/403 padronizados
[✓] Auditoria padrão e exclusão lógica nas entidades de negócio
[✓] Frontend React/TypeScript com roteamento, layout e componentes compartilhados
[✓] Cliente HTTP único, sessão preparada e proteção de rota preparada
[✓] Build do backend (9 testes) e do frontend verdes
[✓] Documentação alinhada ao estado real
```

**Entregáveis**

- Backend que inicia de forma previsível, aplica migrações e valida o esquema.
- Banco com organizações, workflows, casos, tarefas, aprovações, dependências e
  eventos; seed `org-demo` com workflow SPPREV de demonstração.
- Frontend com shell, navegação, páginas de visão geral/workflows/casos/
  configurações/login e biblioteca de componentes.
- Segurança e autorização com a barreira no backend; a UI ainda não possui
  login real.

**Fora do escopo da Fase 0**

- CRUD de negócio, motor de workflow, login real, usuários, papéis e permissões.
- Qualquer autenticação simulada apresentada como se estivesse concluída.

---

## Fase 1 — Cadastros estruturais e workflows versionados (concluída)

```text
[✓] Autenticação real (cadastro, login, sessão por cookie e logout)
[✓] Organização ativa e isolamento por organização nas consultas
[✓] Usuários, papéis e permissões verificados no backend
[✓] Equipes, categorias e prioridades
[✓] CRUD de WorkflowDefinition
[✓] Editor de etapas e transições do rascunho (API)
[✓] Publicação de WorkflowVersion imutável
[✓] Telas de cadastro e listagem no frontend (exceto editor visual de workflow)
[✓] Testes de autorização, validação e versionamento
```

**Objetivo**

Ter a estrutura organizacional e os workflows configurados de ponta a ponta,
com autorização real e versionamento imutável.

**Dependência:** Fase 0 concluída.

> **Pendência conhecida:** `WorkflowsPage` ainda é um placeholder. O backend já
> cria, versiona e publica workflows, mas a criação/publicação pela interface
> entra como primeiro item da próxima fase.

---

## Fase 2 — Execução operacional (parcial)

```text
[✓] Abertura de caso fixando a versão publicada do workflow
[✓] WorkflowInstance com etapa atual por id
[✓] Ticket nasce dentro de um Helpdesk da organização (V7)
[ ] Tarefas: atribuir, iniciar, concluir e devolver
[ ] Aprovações com validação por etapa
[ ] Dependências externas (RDM, deploy, infraestrutura, fornecedor)
[ ] Timer com TIME_SCALE=60 e pausa/retomada
[ ] Eventos de domínio e auditoria de cada transição
[ ] Tratamento das exceções E1–E11
```

**Objetivo**

Executar o fluxo operacional completo, com histórico auditável e SLA
transparente.

**Dependência:** Fase 1 concluída.

> **Concluído nesta fase:** `POST /api/v1/cases` valida Helpdesk e workflow na
> organização da sessão, exige versão `Publicado` e grava a primeira tarefa da
> etapa inicial. A UI `/casos` já lista e abre tickets.

---

## Fase 3 — Gestão e indicadores

```text
[ ] Dashboards de carga, SLA, espera e retrabalho
[ ] Filtros por período, equipe, workflow, status e prioridade
[ ] Ações em lote
[ ] Permissões granulares por etapa e ação
[ ] Relatórios exportáveis (JSON/CSV)
[ ] Integração com sistemas externos (Help360)
```

**Dependência:** Fase 2 concluída.

---

## Fase 4 — Evolução

```text
[ ] Editor visual de workflows
[ ] Predição de gargalos e tempos
[ ] Sugestões assistidas por IA
[ ] Aplicativo mobile / PWA para técnicos
[ ] Notificações push
[ ] Multiempresa avançada (domínio próprio, configuração por tenant)
```

**Dependência:** Fase 3 concluída.

---

## Índice de progresso

| Fase | Status | Escopo principal |
|------|--------|------------------|
| 0 — Fundação | ✅ Concluída | Base técnica, banco, segurança e shell |
| 1 — Cadastros e workflows | ✅ Concluída | Auth, organização, usuários, papéis, workflows (UI do editor pendente) |
| 2 — Execução | 🟡 Parcial | Abertura de ticket e instância; execução de tarefas pendente |
| 3 — Gestão | ⏳ Pendente | Dashboards, filtros, relatórios, integrações |
| 4 — Evolução | ⏳ Pendente | Editor visual, IA, mobile, notificações |
