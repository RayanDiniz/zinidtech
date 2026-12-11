# Governança dos repositórios

**Situação:** um repositório por produto, a separação da Academy, a API em `/api` e a branch `main` estão aprovados; o resto é sugestão.

## Repositórios

| Repositório | Responsabilidade | Visibilidade sugerida |
|---|---|---|
| `zinidtech` | Site e API institucionais, marca oficial, documentação corporativa, ADRs da companhia | Privado (o site publicado continua público) |
| `zinidtech-academy` | Plataforma de ensino | Privado |
| `zinidtech-isp` (a criar) | ERP para provedores | Privado |

Nome sempre `zinidtech-<produto>`, em minúsculas.

## Estrutura mínima de um repositório de produto

`README.md`, `docs/` (com `ARCHITECTURE`, `SECURITY`, `DEPLOYMENT` e `decisions/`), `.env.example` sem segredos, `deploy/`, `.github/` com CI, e uma cópia versionada dos tokens e logotipos da marca.

## O que se compartilha

| Item | Compartilha? | Como |
|---|---|---|
| Logotipos, tokens, fonte | Sim | Cópia em cada produto, com a versão da marca anotada |
| Diretrizes (código, segurança, documentação) | Sim | Documentos deste repositório |
| Componentes de interface | Ainda não | Só quando 2 produtos usarem o mesmo componente na prática |
| Código de backend | Não | Duplicar pouco sai mais barato que acoplar |
| Banco, segredos, dados de clientes | Não | Um de cada por produto |

## Regras

- `main` protegida: mudanças por pull request, CI passando antes de juntar.
- Tags `vX.Y.Z` a cada implantação em produção.
- Varredura de segredos e de dependências no CI.
- Decisões em ADRs.
