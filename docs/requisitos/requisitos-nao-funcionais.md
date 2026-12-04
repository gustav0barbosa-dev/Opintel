# Requisitos Não Funcionais

## Arquitetura e manutenção

- **RNF-01** Backend em Java 21 + Spring Boot; frontend em React + TypeScript + Vite.
- **RNF-02** Monólito modular, com separação clara entre domínio, repositórios e API.
- **RNF-03** Pacote raiz único `com.opintel`; sem pacotes divergentes.
- **RNF-04** Configuração única por ambiente (sem `application.properties` e `application.yml` concorrentes).

## Multiempresa e segurança

- **RNF-05** `organizationId` obrigatório em entidades de negócio.
- **RNF-06** Filtro de organização aplicado no backend, nunca apenas na UI.
- **RNF-07** Permissões validadas no backend por etapa e ação.
- **RNF-08** Dados sensíveis e credenciais fora do repositório (`.env`).

## Desempenho e escalabilidade

- **RNF-09** Listagens paginadas para casos, tarefas e eventos.
- **RNF-10** Índices por `organization_id`, `status`, `case_id` e `assigned_to`.
- **RNF-11** `WorkflowInstance` sem coleções pesadas; consultas separadas por repositório.
- **RNF-12** SLA calculado apenas em tempo ativo, desconsiderando pausas.

## Qualidade

- **RNF-13** Build reproduzível com Maven Wrapper e `npm`.
- **RNF-14** Cobertura de testes unitários ≥ 80% para regras de negócio.
- **RNF-15** Testes de integração para APIs críticas.
- **RNF-16** CI para backend e frontend em cada pull request.
- **RNF-17** Código formatado conforme `.editorconfig`.

## Observabilidade e operação

- **RNF-18** Health check em `/api/v1/health`.
- **RNF-19** Logs estruturados com identificador de organização e caso.
- **RNF-20** Migrações de banco versionadas (Flyway) quando habilitadas.
- **RNF-21** Ambiente local reproduzível via Docker Compose.

## Internacionalização

- **RNF-22** Estados persistidos como códigos estáveis; tradução na interface.
- **RNF-23** Interface em português (pt-BR).
