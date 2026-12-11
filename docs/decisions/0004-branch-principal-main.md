# 0004 — Branch principal `main`

- **Data:** 2026-12-11
- **Situação:** aprovada pelo responsável pela ZinidTech

## Decisão

A branch principal deste repositório é `main` (antes `master`), o padrão atual do GitHub e o mesmo nome a usar nos repositórios novos.

## Como foi feito

1. `main` foi criada a partir de `master` com a limpeza da Academy.
2. A branch padrão do repositório no GitHub é trocada para `main` em Settings → Branches.
3. Depois disso, `master` é apagada. O estado anterior continua em `backup/pre-limpeza-academy`.

## Consequências

Clones antigos precisam de: `git fetch origin && git checkout main && git branch -D master`.
