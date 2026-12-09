# API Routes - OpIntel Plataforma

> **Status:** as rotas das seções 1 (workflows), 7 (tickets/casos, expostas em
> `/cases`), 8 (auth/cadastro) e a administração de Helpdesk em
> `/operational-systems` estão implementadas. As demais seções são contrato
> planejado para as próximas fases. Consulte
> [roadmap](../desenvolvimento/roadmap.md) e
> [backlog](../desenvolvimento/backlog.md) para a ordem de entrega.

## Rotas implementadas

```http
POST   /api/v1/auth/register                     # Cadastra organização + OWNER e abre sessão (público)
POST   /api/v1/auth/login                        # Login por sessão (público)
GET    /api/v1/auth/me                           # Sessão atual
POST   /api/v1/auth/logout                       # Encerra a sessão

GET    /api/v1/operational-systems              # Helpdesks da organização
POST   /api/v1/operational-systems              # Cria Helpdesk em Rascunho
GET    /api/v1/operational-systems/{id}         # Detalhe do Helpdesk
PUT    /api/v1/operational-systems/{id}         # Edita dados e estado do Helpdesk

GET    /api/v1/workflows                        # Workflows da organização
POST   /api/v1/workflows                        # Cria definição em Rascunho
GET    /api/v1/workflows/{id}                   # Definição + versão corrente
PUT    /api/v1/workflows/{id}/draft             # Salva etapas/transições do rascunho
POST   /api/v1/workflows/{id}/publish           # Publica versão imutável
GET    /api/v1/workflows/{id}/versions          # Lista versões
GET    /api/v1/workflows/{id}/versions/{vid}    # Versão específica

GET    /api/v1/cases                            # Tickets da organização
POST   /api/v1/cases                            # Abre ticket em um Helpdesk com workflow publicado
```

> Nenhum contrato aceita `organizationId`: a organização vem da sessão via
> `CurrentUserService`. A abertura de ticket exige que Helpdesk e workflow
> pertençam à mesma organização e que o workflow tenha versão `Publicado`.


## 1. Administração de Fluxos (Workflows)

```http
POST   /api/v1/workflows                    # Criar novo fluxo (sempre em Rascunho)
GET    /api/v1/workflows                    # Listar fluxos da organização cliente
GET    /api/v1/workflows/{id}               # Obter definição de um fluxo específico
PUT    /api/v1/workflows/{id}               # Atualizar definição (apenas se status=Rascunho)
POST   /api/v1/workflows/{id}/publish       # Validar rascunho e publicar → gera versão imutável
# NÃO: POST /api/v1/workflow-versions/{id}/stages  (versão publicada não recebe alterações estruturais)
# Em vez disso, para alterar versão publicada: criar novo rascunho ou nova versão
```

### Lógica de Publicação:
1. Valida o rascunho atual (verificação de etapas, transições, SLA, aprovações)
2. Gera uma versão imutável com snapshot da configuração
3. Define a versão como "Publicado" 
4. Retorna o identificador da versão publicada
5. Tickets/Instâncias já em andamento continuam vinculados à versão antiga

---

## 2. Versões de Workflow (apenas leitura após publicação)

```http
GET    /api/v1/workflows/{id}/versions        # Listar todas as versões (rascunho + publicadas)
GET    /api/v1/workflows/{id}/versions/{versionId}  # Obter versão específica
GET    /api/v1/workflows/{id}/versions/{versionId}/stages  # Listar etapas de uma versão
# A rota de stages após publicação apenas leitura;
# para alterações, criar nova versão a partir do rascunho
```

---

## 3. Etapas e Transições (apenas edição de rascunho/novas versões)

```http
PUT    /api/v1/workflow-versions/{versionId}/stages    # Atualizar etapas (apenas se versão em Rascunho)
POST   /api/v1/workflow-versions/{versionId}/stages   # Adicionar nova etapa (apenas se versão em Rascunho)
PUT    /api/v1/workflow-versions/{versionId}/transitions # Atualizar transições (apenas se versão em Rascunho)
```

**Regra:** Após publicação, a versão fica imutável. Qualquer alteração requer:
- Criar novo rascunho a partir da versão publicada, ou
- Criar nova versão incrementando a numeração

---

## 4. Tarefas

```http
GET    /api/v1/tasks                            # Listar tarefas com escopo organizacional
GET    /api/v1/tasks/my-tasks                   # Listar tarefas do usuário logado (com scope)
POST   /api/v1/tasks                            # Criar nova tarefa (dentro de contexto de workflow/etapa)
GET    /api/v1/tasks/{id}                       # Obter tarefa específica
POST   /api/v1/tasks/{id}/assign                # Atribuir tarefa a usuário/equipe
POST   /api/v1/tasks/{id}/start                 # Iniciar execução da tarefa
POST   /api/v1/tasks/{id}/complete              # Concluir tarefa e potencialmente avançar etapa
POST   /api/v1/tasks/{id}/return                # Retornar tarefa para etapa anterior ou reatribuir
```

**Escopo Organizacional:**
- `GET /api/v1/tasks` consulta tarefas dentro do contexto da organização ativa do usuário logado
- Filtros disponíveis: status, prioridade, etapa, workflow, responsavel, período
- **Nunca** retorna tarefas de outras organizações (isolamento no backend)

---

## 5. Execução do Workflow

```http
GET    /api/v1/tickets/{id}/workflow            # Obter instância de workflow associada ao ticket
POST   /api/v1/workflow-instances/{id}/transition  # Avançar para próxima etapa (valida permissões, SLA, aprovações, condições)
GET    /api/v1/workflow-instances/{id}/history  # Obter histórico de eventos/transições do workflow
```

**Validação na transição:**
- Verificar etapa atual do workflow instance
- Validar permissões do usuário por etapa e ação
- Verificar campos obrigatórios da etapa
- Validar condições da transição (structural conditions)
- Verificar aprovações pendentes
- Verificar dependências externas
- Atualizar timestamps (paused/resume, SLA)

---

## 6. Aprovações e Dependências

```http
POST   /api/v1/approvals                        # Criar nova solicitação de aprovação
POST   /api/v1/approvals/{id}/approve           # Aprovar solicitação gerencial
POST   /api/v1/approvals/{id}/reject            # Rejeitar solicitação gerencial
POST   /api/v1/dependencies                       # Criar nova dependência externa
PATCH  /api/v1/dependencies/{id}/resolve        # Resolver/confirmar dependência externa
```

---

## 7. Tickets / Casos

```http
GET    /api/v1/tickets                          # Listar tickets com filtros (escopo organizacional)
GET    /api/v1/tickets/{id}                     # Obter detalhes de um ticket específico
PATCH  /api/v1/tickets/{id}/fechar              # Fechar ticket (respectar permissões e tipoFechamento)
PATCH  /api/v1/tickets/{id}/cancelar            # Cancelar ticket
POST   /api/v1/tickets/{id}/relacionar          # Criar relação de vinculação entre tickets (pai/filho)
POST   /api/v1/tickets                          # Criar novo ticket (associa instância de workflow)
PATCH  /api/v1/tickets/{id}/atualizar           # Editar ticket (respectar permissões de etapa e campos protegidos)
```

---

## 8. Administração de Organização (Novas rotas essenciais)

```http
POST   /api/v1/organizations                    # Cadastro de nova organização
GET    /api/v1/organizations                    # Listar organizações (admin)
GET    /api/v1/organizations/{id}               # Obter organização específica
POST   /api/v1/organizations/{id}/members       # Conceder acesso a membro/usuário
PATCH  /api/v1/organizations/{id}/members/{userId}  # Atualizar permissões de membro
DELETE /api/v1/organizations/{id}/members/{userId}  # Remover membro
GET    /api/v1/users                            # Listar usuários da organização ativa
POST   /api/v1/auth/login                       # Autenticação de usuário
POST   /api/v1/auth/refresh                     # Atualizar token de sessão
```

---

## 9. Gestão de Equipes e Departamentos

```http
GET    /api/v1/organizations/{id}/departments     # Listar departamentos da organização
POST   /api/v1/organizations/{id}/departments     # Criar novo departamento
GET    /api/v1/departments/{id}                 # Obter departamento específico
PATCH  /api/v1/departments/{id}                 # Atualizar departamento
DELETE /api/v1/departments/{id}                 # Excluir departamento (se sem dependências)

GET    /api/v1/organizations/{id}/teams           # Listar equipes da organização
POST   /api/v1/organizations/{id}/teams           # Criar nova equipe
GET    /api/v1/teams/{id}                       # Obter equipe específica
PATCH  /api/v1/teams/{id}                       # Atualizar equipe
```

---

## 10. Mensagens e Anexos

```http
GET    /api/v1/tickets/{id}/messages            # Listar mensagens do ticket
POST   /api/v1/tickets/{id}/messages            # Enviar nova mensagem
GET    /api/v1/tickets/{id}/anexos              # Listar anexos do ticket
POST   /api/v1/tickets/{id}/anexos              # Fazer upload de novo anexo
PATCH  /api/v1/tickets/{id}/anexos/{anexoId}    # Remover anexo
```

---

## 11. Permissões e Perfis de Usuário

```http
GET    /api/v1/permissions/meu-perfil           # Permissões do usuário logado
GET    /api/v1/permissions/etapa/{stageId}       # Permissões por etapa (o que o usuário pode fazer)
POST   /api/v1/permissions/atualizar            # Atualizar perfil de permissões (admin)
```

---