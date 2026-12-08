/* ==========================================================================
   OpIntel — Mapa de telas, perfis e navegação do protótipo
   ========================================================================== */
(function () {
  "use strict";

  var ROLES = {
    solicitante: { label: "Solicitante", name: "Mariana Costa", roleLabel: "Solicitante · SPPREV", initials: "MC", avatar: "", defaultScreen: "HELP-01" },
    atendente: { label: "Atendente", name: "Ana Beatriz Lima", roleLabel: "Atendente · N1", initials: "AB", avatar: "avatar-green", defaultScreen: "HELP-06" },
    gestor: { label: "Gestor", name: "Carlos Mendes", roleLabel: "Gestor · Atendimento", initials: "CM", avatar: "avatar-violet", defaultScreen: "MGR-01" },
    config: { label: "Configurador", name: "Roberto Alves", roleLabel: "Configurador · OpIntel", initials: "RA", avatar: "avatar-amber", defaultScreen: "CFG-01" },
    admin: { label: "Administrador", name: "Helena Duarte", roleLabel: "Administradora · SPPREV", initials: "HD", avatar: "avatar-teal", defaultScreen: "ADM-01" }
  };

  var ALL = ["solicitante", "atendente", "gestor", "config", "admin"];

  var SCREENS = {
    "AUTH-01": { file: "frames/auth/login.html", title: "Login", module: "Acesso", crumb: ["Acesso", "Login"], roles: ALL, icon: "lock",
      desc: "Entrada na plataforma com credenciais, validação e recuperação de senha.", group: "Acesso" },
    "AUTH-02": { file: "frames/auth/recover-password.html", title: "Recuperação de senha", module: "Acesso", crumb: ["Acesso", "Recuperação de senha"], roles: ALL, icon: "help",
      desc: "Solicitação segura de instruções de recuperação, sem revelar cadastro.", group: "Acesso" },
    "AUTH-03": { file: "frames/auth/select-system.html", title: "Seleção de ambiente", module: "Acesso", crumb: ["Acesso", "Seleção de ambiente"], roles: ALL, icon: "layers",
      desc: "Escolha da organização, sistema Helpdesk, área e perfil de atuação.", group: "Acesso" },

    "HELP-01": { file: "frames/helpdesk/dashboard.html", title: "Meu painel", module: "Meu espaço", crumb: ["Meu espaço", "Meu painel"], roles: ["solicitante", "atendente", "gestor"], icon: "home", group: "Solicitante",
      desc: "Indicadores, solicitações recentes e ações rápidas do solicitante." },
    "HELP-02": { file: "frames/helpdesk/service-catalog.html", title: "Catálogo de serviços", module: "Meu espaço", crumb: ["Meu espaço", "Catálogo de serviços"], roles: ["solicitante", "atendente", "gestor"], icon: "book", group: "Solicitante",
      desc: "Serviços configurados, categorias, prazos e área responsável." },
    "HELP-03": { file: "frames/helpdesk/create-ticket.html", title: "Nova solicitação", module: "Meu espaço", crumb: ["Meu espaço", "Nova solicitação"], roles: ["solicitante", "atendente", "gestor"], icon: "plus", group: "Solicitante",
      desc: "Abertura de ticket com formulário dinâmico, anexos, SLA e workflow." },
    "HELP-04": { file: "frames/helpdesk/my-tickets.html", title: "Minhas solicitações", module: "Meu espaço", crumb: ["Meu espaço", "Minhas solicitações"], roles: ["solicitante", "atendente", "gestor"], icon: "ticket", group: "Solicitante",
      desc: "Consulta completa das solicitações com filtros e ações." },
    "HELP-05": { file: "frames/helpdesk/ticket-details.html", title: "Detalhes da solicitação", parent: "HELP-04", module: "Meu espaço", crumb: ["Meu espaço", "Minhas solicitações", "TKT-2026-01482"], roles: ["solicitante", "atendente", "gestor"], icon: "ticket", group: "Solicitante",
      desc: "Resumo, histórico, mensagens, anexos e fluxo do ticket." },
    "HELP-06": { file: "frames/helpdesk/agent-dashboard.html", title: "Painel do atendente", module: "Atendimento", crumb: ["Atendimento", "Painel do atendente"], roles: ["atendente", "gestor"], icon: "headset", group: "Atendente",
      desc: "Fila pessoal, pendências e atalhos operacionais do atendente." },
    "HELP-07": { file: "frames/helpdesk/agent-queue.html", title: "Fila de atendimento", module: "Atendimento", crumb: ["Atendimento", "Fila de atendimento"], roles: ["atendente", "gestor"], icon: "inbox", group: "Atendente",
      desc: "Tickets da equipe, SLA, responsáveis e ações em lote." },
    "HELP-08": { file: "frames/helpdesk/ticket-attendance.html", title: "Atendimento do ticket", parent: "HELP-07", module: "Atendimento", crumb: ["Atendimento", "Fila de atendimento", "TKT-2026-01482"], roles: ["atendente", "gestor"], icon: "headset", group: "Atendente",
      desc: "Workspace operacional: mensagens, checklist, SLA, workflow e ações." },
    "HELP-09": { file: "frames/helpdesk/ticket-forward.html", title: "Encaminhar ticket", parent: "HELP-08", module: "Atendimento", crumb: ["Atendimento", "TKT-2026-01482", "Encaminhar"], roles: ["atendente", "gestor"], icon: "move-right", group: "Atendente",
      desc: "Transferência rastreável para outra área, equipe ou responsável." },
    "HELP-10": { file: "frames/helpdesk/ticket-return.html", title: "Solicitar retorno", parent: "HELP-08", module: "Atendimento", crumb: ["Atendimento", "TKT-2026-01482", "Solicitar retorno"], roles: ["atendente", "gestor"], icon: "corner-down-left", group: "Atendente",
      desc: "Devolução para complementação com prazo, responsável e motivo." },

    "MGR-01": { file: "frames/manager/dashboard.html", title: "Visão geral", module: "Gestão", crumb: ["Gestão", "Visão geral"], roles: ["gestor"], icon: "chart", group: "Gestor",
      desc: "Indicadores, gráficos, gargalos e alertas da operação." },
    "MGR-02": { file: "frames/manager/queues.html", title: "Filas e distribuição", module: "Gestão", crumb: ["Gestão", "Filas e distribuição"], roles: ["gestor"], icon: "layers", group: "Gestor",
      desc: "Distribuição de trabalho, tickets sem responsável, atrasos e bloqueios." },
    "MGR-03": { file: "frames/manager/teams.html", title: "Equipes", module: "Gestão", crumb: ["Gestão", "Equipes"], roles: ["gestor"], icon: "users", group: "Gestor",
      desc: "Equipes, gestores, carga de trabalho e cumprimento de SLA." },
    "MGR-04": { file: "frames/manager/users.html", title: "Usuários operacionais", module: "Gestão", crumb: ["Gestão", "Usuários operacionais"], roles: ["gestor"], icon: "user", group: "Gestor",
      desc: "Atendentes, perfis, equipes e produtividade." },
    "MGR-05": { file: "frames/manager/workflow-monitor.html", title: "Monitor de workflows", module: "Gestão", crumb: ["Gestão", "Monitor de workflows"], roles: ["gestor"], icon: "activity", group: "Gestor",
      desc: "Execução das versões publicadas, etapas e gargalos." },
    "MGR-06": { file: "frames/manager/reports.html", title: "Relatórios", module: "Gestão", crumb: ["Gestão", "Relatórios"], roles: ["gestor"], icon: "file", group: "Gestor",
      desc: "Relatórios gerenciais, exportação e comparação de períodos." },

    "CFG-01": { file: "frames/configuration/systems.html", title: "Sistemas Helpdesk", module: "Configuração", crumb: ["Configuração", "Sistemas Helpdesk"], roles: ["config", "admin"], icon: "grid", group: "Configuração",
      desc: "Sistemas operacionais da organização, status, versão e publicação." },
    "CFG-02": { file: "frames/configuration/system-editor.html", title: "Criar / editar sistema", parent: "CFG-01", module: "Configuração", crumb: ["Configuração", "Sistemas Helpdesk", "Novo sistema"], roles: ["config", "admin"], icon: "settings", group: "Configuração",
      desc: "Assistente em cinco etapas: identificação, estrutura, operação, permissões e publicação." },
    "CFG-03": { file: "frames/configuration/categories.html", title: "Catálogos e tipos", module: "Configuração", crumb: ["Configuração", "Catálogos e tipos"], roles: ["config", "admin"], icon: "tag", group: "Configuração",
      desc: "Tipos de ticket, categorias, SLA e workflows associados." },
    "CFG-04": { file: "frames/configuration/form-builder.html", title: "Construtor de formulários", module: "Configuração", crumb: ["Configuração", "Construtor de formulários"], roles: ["config", "admin"], icon: "form", group: "Configuração",
      desc: "Campos, validações, ordem e visibilidade condicional." },
    "CFG-05": { file: "frames/configuration/sla.html", title: "Políticas de SLA", module: "Configuração", crumb: ["Configuração", "Políticas de SLA"], roles: ["config", "admin"], icon: "clock", group: "Configuração",
      desc: "Prazos por prioridade, calendário, pausas e escalonamento." },
    "CFG-06": { file: "frames/configuration/routing-rules.html", title: "Regras de encaminhamento", module: "Configuração", crumb: ["Configuração", "Regras de encaminhamento"], roles: ["config", "admin"], icon: "route", group: "Configuração",
      desc: "Roteamento automático por condição, categoria e prioridade." },

    "WF-01": { file: "frames/workflows/workflow-list.html", title: "Workflows", module: "Workflow", crumb: ["Workflow", "Workflows"], roles: ["gestor", "config", "admin"], icon: "workflow", group: "Workflow",
      desc: "Biblioteca de definições, versões publicadas e rascunhos." },
    "WF-02": { file: "frames/workflows/workflow-editor.html", title: "Editor visual", parent: "WF-01", module: "Workflow", crumb: ["Workflow", "Fluxo de folha de pagamento", "Editor"], roles: ["gestor", "config", "admin"], icon: "workflow", group: "Workflow",
      desc: "Canvas de etapas, transições condicionais e painel de propriedades." },
    "WF-03": { file: "frames/workflows/stage-editor.html", title: "Configuração de etapa", parent: "WF-01", module: "Workflow", crumb: ["Workflow", "Fluxo de folha de pagamento", "Etapa Análise documental"], roles: ["gestor", "config", "admin"], icon: "settings", group: "Workflow",
      desc: "Responsáveis, prazo, checklist, campos e ações da etapa." },
    "WF-04": { file: "frames/workflows/workflow-publish.html", title: "Publicação e versionamento", parent: "WF-01", module: "Workflow", crumb: ["Workflow", "Fluxo de folha de pagamento", "Publicação"], roles: ["gestor", "config", "admin"], icon: "rocket", group: "Workflow",
      desc: "Validação estrutural, versões imutáveis e comparação." },

    "OPS-01": { file: "frames/operations/cases.html", title: "Casos operacionais", module: "Operação", crumb: ["Operação", "Casos operacionais"], roles: ["gestor"], icon: "layers", group: "Operação",
      desc: "Instâncias de workflow em execução, etapa atual, prazo e responsável." },
    "OPS-02": { file: "frames/operations/case-details.html", title: "Detalhes do caso", parent: "OPS-01", module: "Operação", crumb: ["Operação", "Casos operacionais", "CASE-2026-0417"], roles: ["gestor"], icon: "workflow", group: "Operação",
      desc: "Histórico de transições, tarefas, evidências e prazos." },
    "OPS-03": { file: "frames/operations/my-tasks.html", title: "Minhas tarefas", module: "Operação", crumb: ["Operação", "Minhas tarefas"], roles: ["atendente", "gestor"], icon: "tasks", group: "Operação",
      desc: "Tarefas atribuídas, prioridade, prazo e status." },
    "OPS-04": { file: "frames/operations/task-execution.html", title: "Execução de tarefa", parent: "OPS-03", module: "Operação", crumb: ["Operação", "Minhas tarefas", "TSK-2026-0912"], roles: ["atendente", "gestor"], icon: "play", group: "Operação",
      desc: "Checklist, campos, evidências e conclusão da tarefa." },
    "OPS-05": { file: "frames/operations/approvals.html", title: "Aprovações", module: "Operação", crumb: ["Operação", "Aprovações"], roles: ["atendente", "gestor"], icon: "shield", group: "Operação",
      desc: "Solicitações de aprovação, ajuste e justificativa." },

    "ADM-01": { file: "frames/administration/organization.html", title: "Organização", module: "Administração", crumb: ["Administração", "Organização"], roles: ["admin"], icon: "building", group: "Administração",
      desc: "Dados cadastrais, identidade visual e sistemas associados." },
    "ADM-02": { file: "frames/administration/areas.html", title: "Áreas", module: "Administração", crumb: ["Administração", "Áreas"], roles: ["admin"], icon: "sitemap", group: "Administração",
      desc: "Áreas, gestores, equipes e sistemas vinculados." },
    "ADM-03": { file: "frames/administration/users.html", title: "Usuários", module: "Administração", crumb: ["Administração", "Usuários"], roles: ["admin"], icon: "users", group: "Administração",
      desc: "Usuários, vínculos, perfis e status de acesso." },
    "ADM-04": { file: "frames/administration/permissions.html", title: "Perfis e permissões", module: "Administração", crumb: ["Administração", "Perfis e permissões"], roles: ["admin"], icon: "key", group: "Administração",
      desc: "Matriz granular por perfil, escopo e ação." },

    "SYS-01": { file: "frames/system/audit.html", title: "Auditoria", module: "Sistema", crumb: ["Sistema", "Auditoria"], roles: ["gestor", "admin"], icon: "history", group: "Sistema",
      desc: "Eventos rastreáveis, autor, entidade e dados alterados." },
    "SYS-02": { file: "frames/system/notifications.html", title: "Notificações", module: "Sistema", crumb: ["Sistema", "Notificações"], roles: ALL, icon: "bell", group: "Sistema",
      desc: "Atribuições, prazos, aprovações e alterações relevantes." },
    "SYS-03": { file: "frames/system/profile.html", title: "Meu perfil", module: "Sistema", crumb: ["Sistema", "Meu perfil"], roles: ALL, icon: "user", group: "Sistema",
      desc: "Dados pessoais, preferências, segurança e aparência." },

    "AST-01": { file: "frames/assets/assets-list.html", title: "Ativos", module: "Administração", crumb: ["Administração", "Ativos"], roles: ["atendente", "gestor", "admin"], icon: "monitor", group: "Ativos",
      desc: "Equipamentos, localização, responsável, status e QR Code." },
    "AST-02": { file: "frames/assets/asset-details.html", title: "Detalhes do ativo", parent: "AST-01", module: "Administração", crumb: ["Administração", "Ativos", "PC-1045"], roles: ["atendente", "gestor", "admin"], icon: "qr", group: "Ativos",
      desc: "Identificação por QR Code, histórico, tickets e manutenção." }
  };

  var NAV_GROUPS = [
    {
      title: "Meu espaço",
      roles: ["solicitante", "atendente", "gestor"],
      items: [
        { screen: "HELP-01" },
        { screen: "HELP-02" },
        { screen: "HELP-03" },
        { screen: "HELP-04" }
      ]
    },
    {
      title: "Atendimento",
      roles: ["atendente", "gestor"],
      items: [
        { screen: "HELP-06" },
        { screen: "HELP-07", badge: "6" },
        { screen: "OPS-03", badge: "4", badgeSoft: true },
        { screen: "OPS-05", badge: "2" }
      ]
    },
    {
      title: "Gestão",
      roles: ["gestor"],
      items: [
        { screen: "MGR-01" },
        { screen: "MGR-02" },
        { screen: "MGR-03" },
        { screen: "MGR-04" },
        { screen: "OPS-01" },
        { screen: "MGR-05" },
        { screen: "MGR-06" }
      ]
    },
    {
      title: "Configuração",
      roles: ["config", "admin"],
      items: [
        { screen: "CFG-01" },
        { screen: "CFG-03" },
        { screen: "CFG-04" },
        { screen: "CFG-05" },
        { screen: "CFG-06" },
        { screen: "WF-01" }
      ]
    },
    {
      title: "Administração",
      roles: ["admin"],
      items: [
        { screen: "ADM-01" },
        { screen: "ADM-02" },
        { screen: "ADM-03" },
        { screen: "ADM-04" },
        { screen: "SYS-01" },
        { screen: "AST-01" }
      ]
    },
    {
      title: "Sistema",
      roles: ALL,
      items: [
        { screen: "SYS-02", badge: "4" },
        { screen: "SYS-03" }
      ]
    }
  ];

  var MAP_GROUPS = [
    { title: "Acesso", icon: "lock", screens: ["AUTH-01", "AUTH-02", "AUTH-03"] },
    { title: "Solicitante", icon: "ticket", screens: ["HELP-01", "HELP-02", "HELP-03", "HELP-04", "HELP-05"] },
    { title: "Atendente", icon: "headset", screens: ["HELP-06", "HELP-07", "HELP-08", "HELP-09", "HELP-10"] },
    { title: "Gestor", icon: "chart", screens: ["MGR-01", "MGR-02", "MGR-03", "MGR-04", "MGR-05", "MGR-06"] },
    { title: "Configuração Helpdesk", icon: "settings", screens: ["CFG-01", "CFG-02", "CFG-03", "CFG-04", "CFG-05", "CFG-06"] },
    { title: "Workflow", icon: "workflow", screens: ["WF-01", "WF-02", "WF-03", "WF-04"] },
    { title: "Operação", icon: "layers", screens: ["OPS-01", "OPS-02", "OPS-03", "OPS-04", "OPS-05"] },
    { title: "Administração", icon: "building", screens: ["ADM-01", "ADM-02", "ADM-03", "ADM-04"] },
    { title: "Sistema", icon: "bell", screens: ["SYS-01", "SYS-02", "SYS-03"] },
    { title: "Ativos e QR Code", icon: "qr", screens: ["AST-01", "AST-02"] }
  ];

  window.OpIntel = {
    SCREENS: SCREENS,
    NAV_GROUPS: NAV_GROUPS,
    MAP_GROUPS: MAP_GROUPS,
    ROLES: ROLES,
    ROLE_ORDER: ALL,
    total: Object.keys(SCREENS).length
  };
})();
