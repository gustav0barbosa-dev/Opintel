# Requisitos Funcionais

## Organização e acesso

- **RF-01** Cadastrar, consultar e atualizar organizações (tenants).
- **RF-02** Autenticar usuários e emitir/renovar sessão.
- **RF-03** Gerenciar membros e permissões por organização.
- **RF-04** Garantir que toda operação de negócio ocorra no contexto da organização ativa.

## Workflows

- **RF-05** Criar e editar definições de workflow em rascunho.
- **RF-06** Configurar etapas com SLA, equipe, aprovação, evidência e checklist.
- **RF-07** Configurar transições com condição estruturada e requisitos.
- **RF-08** Validar o rascunho e publicar uma versão imutável.
- **RF-09** Consultar versões publicadas e seus snapshots.
- **RF-10** Impedir alteração estrutural de versão publicada.

## Casos e execução

- **RF-11** Abrir caso vinculado a uma versão publicada do workflow.
- **RF-12** Iniciar e acompanhar a instância de execução do caso.
- **RF-13** Avançar etapa validando condição, permissões, aprovação, evidência e checklist.
- **RF-14** Pausar e retomar a execução, acumulando tempo de pausa.
- **RF-15** Registrar solução, validação do solicitante e fechamento.
- **RF-16** Cancelar caso e registrar justificativa.
- **RF-17** Relacionar casos (pai/filho) preservando o histórico.

## Tarefas e aprovações

- **RF-18** Criar, atribuir, iniciar, concluir, retornar e reatribuir tarefas.
- **RF-19** Listar as tarefas do usuário logado no contexto da organização.
- **RF-20** Solicitar, aprovar e rejeitar aprovações gerenciais.
- **RF-21** Registrar dependências externas e resolver/confirmar sua conclusão.
- **RF-22** Criar e resolver solicitações gerenciais (`authorization`, `clarification`, `escalation`).

## Comunicação e evidências

- **RF-23** Trocar mensagens públicas e internas no caso.
- **RF-24** Anexar e remover arquivos/evidências.
- **RF-25** Registrar evidência com nome, tamanho, tipo e data/hora.

## Gestão e auditoria

- **RF-26** Exibir painel de solicitações pendentes para o gestor.
- **RF-27** Exibir indicadores de SLA, carga, tempo médio e retrabalho.
- **RF-28** Filtrar casos e tarefas por período, equipe, workflow, status e prioridade.
- **RF-29** Registrar eventos de domínio tipados.
- **RF-30** Registrar eventos de auditoria para compliance.
- **RF-31** Exportar relatórios em JSON/CSV.
