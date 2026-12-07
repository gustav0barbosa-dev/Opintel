# ADR-002 — Identificadores como strings com prefixo

## Status

Aceito.

## Contexto

O domínio usa identificadores legíveis em demonstrações, seeds e URLs
(`org-demo`, `CASE-1038`, `wf-spprev-demo`). Um `BIGSERIAL` opaco dificultaria
testes, suporte e integração com dados existentes.

## Decisão

- Todas as entidades usam `id VARCHAR(64)` como chave primária.
- O identificador é gerado na aplicação ou definido explicitamente em seeds.
- Prefixos indicam o tipo: `org-`, `wf-`, `wfv-`, `stg-`, `trn-`, `CASE-`.
- Chaves estrangeiras usam o mesmo tipo `VARCHAR(64)`.

## Consequências

- IDs são legíveis e estáveis entre ambientes de demonstração.
- A aplicação é responsável por gerar IDs únicos; o banco não usa sequência.
- O tamanho de 64 caracteres limita formatos futuros e deve ser respeitado.
- Índices e joins continuam simples, com custo de armazenamento maior que um
  inteiro.
