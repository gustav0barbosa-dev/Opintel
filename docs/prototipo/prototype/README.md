# OpIntel — Protótipo navegável

Protótipo visual de alta fidelidade da plataforma **OpIntel**, construído em HTML, CSS e JavaScript puros, sem backend, autenticação real ou dependências externas. O objetivo é validar navegação, hierarquia de informação e os principais fluxos operacionais antes da implementação em React.

## Como abrir

Abra `index.html` diretamente no navegador (duplo clique) ou, preferencialmente, sirva a pasta localmente para evitar restrições de iframe em alguns navegadores:

```powershell
cd docs/prototipo/prototype
python -m http.server 8080
# acesse http://localhost:8080
```

O protótipo inicia na tela de login (`AUTH-01`). Use qualquer matrícula/e-mail e senha para entrar, ou clique em **Ir para o protótipo** para pular a autenticação.

## Estrutura

```
prototype/
├─ index.html                 Shell: sidebar, header, breadcrumb, iframe, status bar
├─ assets/
│  ├─ css/
│  │  ├─ design-system.css    Tokens, componentes, tabelas, badges, formulários
│  │  ├─ layout.css           Shell, topbar, grids, page head, painéis laterais
│  │  └─ frames.css           Estilos específicos das telas (workspace, builder, ativos…)
│  └─ js/
│     ├─ navigation.js        Mapa autoritativo das 43 telas, menus e perfis
│     ├─ prototype.js         Roteamento por hash, busca global, mapa, troca de perfil
│     ├─ frame.js             Helpers das telas (navegação, toast, modal, tabs, filtros)
│     └─ icons.js             Biblioteca de ícones SVG inline
└─ frames/
   ├─ auth/                   AUTH-01..03
   ├─ helpdesk/               HELP-01..10
   ├─ manager/                MGR-01..06
   ├─ configuration/          CFG-01..06
   ├─ workflows/              WF-01..04
   ├─ operations/             OPS-01..05
   ├─ administration/         ADM-01..04
   ├─ system/                 SYS-01..03
   └─ assets/                 AST-01..02
```

Cada tela é um documento independente carregado no iframe do shell e referencia os assets com caminhos relativos `../../assets/...`. O shell permanece fixo; apenas o conteúdo do iframe muda.

## Perfis de demonstração

Use o seletor **Visualizar como** na sidebar para alternar entre cinco personas. O menu lateral, o breadcrumb, os atalhos e o escopo de cada tela se adaptam ao perfil.

| Perfil | Persona | Tela inicial |
|---|---|---|
| Solicitante | Mariana Costa | `HELP-01` — Meu painel |
| Atendente | Ana Beatriz Lima | `HELP-06` — Painel do atendente |
| Gestor | Carlos Mendes | `MGR-01` — Visão geral |
| Configurador | Roberto Alves | `CFG-01` — Sistemas Helpdesk |
| Administrador | Helena Duarte | `ADM-01` — Organização |

## Mapa das 43 telas

| Grupo | Telas |
|---|---|
| Acesso | AUTH-01 Login · AUTH-02 Recuperação de senha · AUTH-03 Seleção de ambiente |
| Solicitante | HELP-01 Meu painel · HELP-02 Catálogo · HELP-03 Nova solicitação · HELP-04 Minhas solicitações · HELP-05 Detalhes da solicitação |
| Atendente | HELP-06 Painel do atendente · HELP-07 Fila · HELP-08 Atendimento · HELP-09 Encaminhar · HELP-10 Solicitar retorno |
| Gestão | MGR-01 Visão geral · MGR-02 Filas · MGR-03 Equipes · MGR-04 Usuários operacionais · MGR-05 Monitor de workflows · MGR-06 Relatórios |
| Configuração | CFG-01 Sistemas · CFG-02 Editor de sistema · CFG-03 Catálogos e tipos · CFG-04 Formulários · CFG-05 SLA · CFG-06 Regras de encaminhamento |
| Workflow | WF-01 Workflows · WF-02 Editor visual · WF-03 Configuração de etapa · WF-04 Publicação e versionamento |
| Operação | OPS-01 Casos · OPS-02 Detalhes do caso · OPS-03 Minhas tarefas · OPS-04 Execução de tarefa · OPS-05 Aprovações |
| Administração | ADM-01 Organização · ADM-02 Áreas · ADM-03 Usuários · ADM-04 Perfis e permissões |
| Sistema | SYS-01 Auditoria · SYS-02 Notificações · SYS-03 Meu perfil |
| Ativos | AST-01 Ativos · AST-02 Detalhes do ativo (QR Code) |

## Recursos de navegação

- **Rotas por hash:** `index.html#HELP-08` abre diretamente a tela desejada.
- **Busca global:** pesquisa por nome, descrição ou identificador da tela.
- **Mapa do protótipo:** overlay com todas as 43 telas agrupadas por módulo.
- **Comunicação shell ↔ frame:** `postMessage` para navegação, troca de perfil e abertura do mapa.
- **Deep links internos:** botões com `data-go="OPS-05"` navegam entre telas do iframe.
- **Estados de interface:** toasts, modais de confirmação com justificativa, tabs, switches, filtros de tabela, seleção em lote e validação de formulários.
- **Matriz de permissões interativa:** em ADM-04, selecionar um perfil atualiza a matriz, o escopo efetivo, os membros e o total de permissões.
- **Busca e filtros locais:** ADM-02 filtra áreas por nome, gestor ou equipe; demais telas usam filtros de tabela e chips.

## Persona e escopo por perfil

- **Solicitante:** acesso ao próprio espaço, catálogo, abertura e acompanhamento de solicitações, notificações e perfil.
- **Atendente:** fila, atendimento, encaminhamento, retorno, tarefas, aprovações, ativos e perfil.
- **Gestor:** visão operacional, filas, equipes, usuários, workflows, relatórios, casos, aprovações e auditoria.
- **Configurador:** sistemas Helpdesk, catálogos, formulários, SLA, regras de encaminhamento e workflows.
- **Administrador:** configuração completa, organização, áreas, usuários, permissões, auditoria e ativos.

## Observações

- Todos os dados são fictícios e servem apenas à demonstração visual.
- Não há persistência: recarregar a página reinicia o estado.
- A troca de perfil não implementa autorização real; apenas adapta a navegação e o conteúdo exibido.
- O layout é responsivo, mas foi otimizado para desktop (1280 px ou superior), coerente com o uso operacional da plataforma.
- Os arquivos da versão anterior do protótipo (`docs/prototipo/OpIntel_prototipo_completo.html` e demais arquivos v4) foram preservados.
