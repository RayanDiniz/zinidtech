# ZinidTech

Ecossistema digital da **ZinidTech**, empresa de tecnologia, e de sua unidade de educação, a **ZinidTech Academy**.

> **Status:** Fases 1 (arquitetura), 2 (identidade visual e design tokens) e 3 (site institucional) concluídas. Fases 4 (backend e banco), 5 (autenticação e usuários), 6 (cursos, módulos, aulas e progresso), 7 (avaliações), 9 (certificados com PDF e QR Code), 10 (Academy do aluno) e 8 (pedidos, pagamentos e matrículas; adaptador Inter só PIX, ainda não validado no Inter) entregues em parte: banco de dados e núcleo da API testados; a camada Express, o Prisma Client, o SMTP, o Argon2 e o Docker da API ainda não foram executados (ver `docs/API.md`, `docs/AUTHENTICATION.md`, `docs/COURSES.md`, `docs/EXAMS.md`, `docs/PAYMENTS.md` e `docs/CERTIFICATES.md` e `docs/ACADEMY-WEB.md`). O painel administrativo (Fase 11) foi entregue em parte, dentro da Academy em `/admin` (ver `docs/ADMIN.md`).

## Componentes

| Componente | Caminho | Domínio planejado | Fase |
|---|---|---|---|
| Site institucional (estático) | `apps/corporate-web` | zinidtech.com.br | 3 (pronto) |
| API REST | `apps/backend` | api.zinidtech.com.br | 4 (base), 5 (autenticação), 6 (cursos) em diante |
| Plataforma Academy | `apps/academy-web` | cursos.zinidtech.com.br | 10 |
| Tipos compartilhados | `packages/shared-types` | n/a | 4 |
| Configuração compartilhada | `packages/shared-config` | n/a | 4 |
| Design tokens e (futuros) componentes de UI | `packages/ui` | n/a | 2 (tokens), 3 em diante (componentes) |

Os domínios são planejados; este repositório não assume que estejam registrados ou configurados (ver `docs/DEPLOYMENT.md`).

## Documentação

- [Arquitetura](docs/ARCHITECTURE.md)
- [Banco de dados](docs/DATABASE.md)
- [API](docs/API.md)
- [Autenticação e proteção de dados](docs/AUTHENTICATION.md)
- [Cursos, aulas e progresso](docs/COURSES.md)
- [Avaliações](docs/EXAMS.md)
- [Instalação](docs/INSTALLATION.md)
- [Pagamentos](docs/PAYMENTS.md)
- [Certificados](docs/CERTIFICATES.md)
- [Academy (aplicação do aluno)](docs/ACADEMY-WEB.md)
- [Implantação](docs/DEPLOYMENT.md)
- [Roadmap de desenvolvimento](docs/DEVELOPMENT-ROADMAP.md)
- [Identidade visual](docs/BRAND-GUIDELINES.md)

## Início rápido (infraestrutura local)

```bash
cp .env.example .env      # ajuste as senhas locais
docker compose up -d      # PostgreSQL e Mailpit
```

Detalhes em [docs/INSTALLATION.md](docs/INSTALLATION.md).

## Segurança

Nunca versione `.env` ou credenciais. Apenas `.env.example`, com valores fictícios, faz parte do repositório.
