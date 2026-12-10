# Roadmap de desenvolvimento

Cada fase só começa após autorização explícita. Ao final de cada fase: testes executados, documentação atualizada, relatório e commit.

| Fase | Entrega | Status |
|---|---|---|
| 1 | Arquitetura e estrutura do monorepositório | Concluída |
| 2 | Identidade visual, logotipos e design system | Concluída |
| 3 | Site institucional ZinidTech | Concluída, aguardando revisão (falta conteúdo da empresa; a API de contato existe desde a Fase 4, mas o site ainda não foi testado contra ela) |
| 4 | Backend e banco de dados | Concluída em parte, aguardando revisão: banco e núcleo da API testados; Express, Prisma Client, SMTP e Docker ainda não executados (ver `docs/API.md`) |
| 5 | Autenticação e usuários | Concluída em parte, aguardando revisão: lógica, JWT, rotação de tokens, RBAC e funções SQL testados; Argon2 real, repositórios Prisma, Express e SMTP ainda não executados (ver `docs/AUTHENTICATION.md`). Faltam a política de privacidade (texto da empresa) e as telas da Academy (Fase 10) |
| 6 | Cursos, módulos, aulas e progresso | Concluída em parte, aguardando revisão: regras, rotas e funções SQL testadas; repositórios Prisma, Express e SMTP ainda não executados; sem envio de arquivos nem vídeo (provedores não escolhidos); matrículas ficam para a Fase 8 (ver `docs/COURSES.md`) |
| 7 | Avaliações | Concluída em parte, aguardando revisão: regras, rotas e correção (SQL) testadas, o SQL em PostgreSQL real; repositório Prisma, Express e SMTP ainda não executados; sem sorteio de subconjunto do banco de questões; matrículas ficam para a Fase 8 (ver `docs/EXAMS.md`) |
| 8 | Pagamentos e matrículas | Concluída em parte, aguardando revisão: núcleo neutro de gateway (pedidos, webhooks idempotentes, reembolso total, matrículas) com regras, rotas e funções SQL testadas; adaptador do Banco Inter **só PIX, escrito mas nunca executado contra o Inter** (validação no sandbox pendente; sem boleto nem cartão); repositório Prisma e Express não executados (ver `docs/PAYMENTS.md`) |
| 9 | Certificados e autenticação por QR Code | Concluída em parte, aguardando revisão: emissão (SQL atômico, testado em PostgreSQL real), PDF com QR Code próprio (decodificado com OpenCV), validação pública e revogação testados; repositório Prisma e Express não executados; sem textos oficiais, assinatura nem carimbo da empresa; tela de validação fica na Fase 10 (ver `docs/CERTIFICATES.md`) |
| 10 | Frontend ZinidTech Academy | Concluída em parte, aguardando revisão: aplicação estática em TypeScript sem framework (decisão registrada), 112 testes e 26 verificações em Chrome real contra o núcleo HTTP da API em memória; sem vídeo, sem anexos, só PIX; não testada contra Express/PostgreSQL reais nem em outros navegadores (ver `docs/ACADEMY-WEB.md`) |
| 11 | Painel administrativo | Concluída em parte, aguardando revisão: painel (números e relatório de vendas em SQL testado em PostgreSQL real), cursos/aulas/avaliações, pedidos, matrículas, certificados, usuários, serviços, mensagens, configurações e auditoria, dentro da Academy em `/admin`, com 506 testes no backend, 180 na Academy e 42 verificações em Chrome real contra o núcleo HTTP em memória; repositórios Prisma do painel, Express e SMTP não executados; o site institucional ainda não lê os serviços da API (ver `docs/ADMIN.md`) |
| 12 | Segurança, testes e implantação | Pendente |

## Convenção de commits

`feat(branding)`, `feat(corporate)`, `feat(academy)`, `feat(auth)`, `feat(courses)`, `feat(payments)`, `feat(certificates)`, além de `docs`, `chore`, `fix` e `test` quando couber.
