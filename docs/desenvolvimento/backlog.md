# OpIntel — Backlog de Desenvolvimento

> O backlog é ordenado por fase. Itens só saem de "pendente" quando código,
> migração e testes existem. Protótipos e documentos servem de referência, não
> como prova de entrega.

---

## Fase 0 — Fundação (concluída)

Registro do que foi entregue e verificado:

- [x] Backend Spring Boot 4.2 com perfis `dev`, `test` e `prod`.
- [x] PostgreSQL alvo; H2 em modo PostgreSQL para testes de integração.
- [x] Flyway com migrações V1–V3 e Hibernate em `ddl-auto=validate`.
- [x] Contrato de erro (`ApiError`), validação e tratamento global de exceções.
- [x] Health check público, `X-Request-Id`, OpenAPI/Swagger.
- [x] Segurança base com 401/403 padronizados e rotas públicas restritas.
- [x] Auditoria (`created_at`, `updated_at`, `created_by`, `updated_by`) e
      exclusão lógica (`deleted_at`).
- [x] Chaves estrangeiras, constraints e índices principais.
- [x] Frontend com roteamento, layout, páginas, componentes, hooks e cliente HTTP.
- [x] `AuthContext` e `RequireAuth` preparados, sem login simulado.
- [x] Build do backend (9 testes) e do frontend verdes.

---

## Fase 1 — Próxima (cadastros estruturais e workflows)

### Alta prioridade

- [ ] **Autenticação real**
  - Endpoint de login e logout.
  - Senha com hash forte (BCrypt já configurado).
  - Sessão/token com expiração e renovação.
  - Bloqueio de rotas no backend e redirecionamento no frontend.

- [ ] **Organização ativa**
  - Resolver a organização a partir da sessão, nunca de um campo enviado pelo
    cliente.
  - Filtrar todas as consultas de negócio por `organizationId`.
  - Testar que um usuário não acessa dados de outra organização.

- [ ] **Usuários, papéis e permissões**
  - Cadastro de usuários e vínculo com a organização.
  - Papéis com permissões nomeadas.
  - Verificação no backend por operação (não apenas esconder botões na UI).
  - Auditoria de criação, alteração e desativação.

- [ ] **Equipes**
  - Cadastro de equipes e membros.
  - Uso das equipes na atribuição de etapas e tarefas.

- [ ] **Categorias e prioridades**
  - Cadastros por organização, com status e ordenação.
  - Validação de uso em workflows e casos.

- [ ] **WorkflowDefinition**
  - CRUD do rascunho com validação.
  - Etapas ordenadas, checklist, SLA, evidência e aprovação.
  - Transições com condição declarativa validada no backend.

- [ ] **Publicação de WorkflowVersion**
  - Publicação gera versão imutável e congela o snapshot.
  - Bloquear alteração estrutural de versão publicada (409).
  - Nova mudança exige novo rascunho e nova versão.

- [ ] **Telas da Fase 1**
  - Organização, usuários, papéis, equipes, categorias e prioridades.
  - Editor de workflow e histórico de versões.
  - Feedback de erro usando o contrato da API.

### Critérios de aceite da Fase 1

- Um usuário autenticado só vê e altera dados da própria organização.
- Uma versão publicada não pode ser modificada por nenhum endpoint.
- Permissões são verificadas no backend e cobertas por testes.
- O frontend exibe os cadastros e reage a 401, 403, 404, 409 e 422.
- `mvnw verify` e `npm run build` continuam verdes.

---

## Fase 2 — Execução operacional

- [ ] Abertura de caso com versão publicada fixada.
- [ ] `WorkflowInstance` com `currentStageId`.
- [ ] Tarefas: assign, start, complete, return.
- [ ] Aprovações: approve/reject com permissão por etapa.
- [ ] Dependências externas: abrir, acompanhar e resolver.
- [ ] Timer `TIME_SCALE=60` no backend e no frontend, com pausa/retomada.
- [ ] Eventos de domínio e auditoria para cada mudança relevante.
- [ ] Exceções E1–E11 implementadas e testadas.

---

## Fase 3 — Gestão

- [ ] Dashboards de SLA, carga, espera e retrabalho.
- [ ] Filtros por período, equipe, workflow, status e prioridade.
- [ ] Ações em lote.
- [ ] Permissões granulares por etapa e ação.
- [ ] Relatórios exportáveis em JSON/CSV.
- [ ] Integração com Help360 e outros sistemas.

---

## Fase 4 — Evolução

- [ ] Editor visual de workflows.
- [ ] Predição de gargalos e tempos.
- [ ] Sugestões assistidas por IA.
- [ ] PWA/mobile para técnicos.
- [ ] Notificações push.
- [ ] Multiempresa avançada.

---

## Definição de pronto (DoD)

Para cada história ou funcionalidade:

- [ ] Código implementado, com migração quando houver mudança de esquema.
- [ ] Testes automatizados cobrindo o caminho feliz e os erros relevantes.
- [ ] Autorização verificada no backend.
- [ ] Contrato de API documentado quando criado ou alterado.
- [ ] Documentação atualizada sem contradizer o código.
- [ ] `mvnw verify` e `npm run build` passando.
- [ ] Revisão por pull request antes do merge.

### Verificações críticas (quando a funcionalidade existir)

- [ ] Fluxo SPPREV mapeado e executável.
- [ ] Timer `TIME_SCALE=60` funcionando de ponta a ponta.
- [ ] Exceções E1–E11 documentadas e validadas.
- [ ] Regras RN-01 a RN-10 implementáveis e testáveis.
- [ ] Auditoria registrando ator, data/hora, estado anterior/posterior e
      justificativa.
