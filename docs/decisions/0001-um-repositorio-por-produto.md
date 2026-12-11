# 0001 — Um repositório por produto

- **Data:** 2026-12-10
- **Situação:** aprovada pelo responsável pela ZinidTech

## Contexto

O repositório `zinidtech` nasceu com site institucional, Academy e uma API compartilhada. A ZinidTech pretende ter vários produtos SaaS (Academy, ISP e outros) que evoluem em ritmos diferentes.

## Decisão

Cada produto tem repositório próprio, com nome `zinidtech-<produto>`. O `zinidtech` fica com o site institucional, a API institucional, a marca oficial e a documentação corporativa.

## Alternativas consideradas

- **Um monorepositório para tudo:** mais fácil de compartilhar código, mas mistura acessos, deploys e histórico de produtos diferentes.

## Consequências

- Cada produto implanta, versiona e dá acesso sem afetar os outros.
- A marca é copiada para cada produto, com versão anotada; atualizar é decisão do produto.
