# 0002 — Academy separada em `zinidtech-academy`

- **Data:** 2026-12-10 (separação) e 2026-12-11 (limpeza deste repositório)
- **Situação:** aprovada e executada

## Decisão

A Academy (aplicação do aluno, painel, API e banco) passou a viver em `zinidtech-academy`, com API e banco só dela. Este repositório removeu o código antigo da Academy e ficou só com o institucional.

## Como foi feito

1. A Academy foi copiada e ajustada no repositório próprio (ver `docs/SEPARACAO.md` lá).
2. O estado deste repositório antes da limpeza foi guardado na branch `backup/pre-limpeza-academy` (commit `9cd032a`). Nada se perdeu: qualquer arquivo antigo pode ser recuperado dela.
3. Foram removidos daqui `apps/academy-web`, os módulos da Academy na API (autenticação, cursos, avaliações, pedidos, pagamentos, certificados, painel), as migrações e a documentação técnica da Academy, e os pacotes vazios `shared-types` e `shared-config`.
4. A parte institucional da API antiga virou `apps/corporate-api`, com banco novo de 3 tabelas.

## Consequências

- Os dois sistemas não compartilham código, banco, segredos, login nem dados.
- O banco institucional começa vazio; nada foi migrado de dados porque nenhum dos dois sistemas foi implantado.
