# Roadmap

Cada etapa só começa com autorização explícita. Ao final: testes executados, documentação atualizada e commit.

O roteiro de fases da Academy (Fases 4 a 12) mudou para o repositório `zinidtech-academy` junto com o código dela.

## Feito neste repositório

| Data | Etapa | Resultado |
|---|---|---|
| 2026-12 | Arquitetura inicial e identidade visual (Fases 1 e 2) | Marca, logotipos, tokens e manual |
| 2026-12 | Site institucional (Fase 3) | Site estático pronto; faltam os textos da empresa |
| 2026-12-10 | Separação da Academy | Academy em `zinidtech-academy`, com API e banco próprios |
| 2026-12-11 | Limpeza e API institucional | Código da Academy removido; `apps/corporate-api` em `/api` com banco só institucional; branch principal `main` |
| 2026-12-11 | Documentação corporativa | Estrutura `docs/empresa`, `marca`, `produtos`, `estrategia`, `engenharia`, com pendências marcadas |

## Próximas etapas

| Etapa | Entrega | Depende de |
|---|---|---|
| Primeira execução | `npm install`, `prisma generate/validate`, testes da camada Express, `docker build` | Máquina com rede |
| Conteúdo | História, missão, visão, valores, serviços, contatos e Política de Privacidade no site | Textos da empresa |
| Painel institucional | Cadastrar serviços e configurações, ler mensagens de contato | Aprovação |
| Site lendo a API | Serviços e conteúdo vindos de `/api/v1/site/*` | Decisão: no build ou no navegador |
| Implantação | Proxy, HTTPS, banco institucional, monitoramento | Hospedagem escolhida |

## Convenção de commits

Conventional Commits: `feat(corporate)`, `feat(corporate-api)`, `feat(branding)`, `docs`, `chore`, `fix`, `test`.
