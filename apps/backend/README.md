# apps/backend

API REST centralizada (`api.zinidtech.com.br`), compartilhada pelo site institucional e pela Academy.

**Estado (Fase 4):** base da API e banco de dados. Implementados: configuração, formato de resposta e erros, CORS, limite de requisições, paginação, OpenAPI/Swagger, saúde, leitura pública do site institucional e contato. **Não existem ainda:** autenticação e todos os domínios de negócio (usuários, cursos, matrículas, provas, pedidos, pagamentos, certificados, admin).

**Stack:** Node.js 22.18+ (executa TypeScript direto), Express 5, Prisma 6, PostgreSQL 16, Zod, Helmet, Nodemailer, Swagger UI.

## O que foi e o que não foi executado

| Parte | Situação |
|---|---|
| Banco (migração SQL em PostgreSQL 16 real, 49 testes de integridade) | testado |
| Paridade `schema.prisma` x banco (leitor próprio) | testada |
| Núcleo da API: config, rotas, CORS, limites, erros, contato, OpenAPI (71 testes) | testado |
| Regras do contato idênticas às do navegador | testado (comparação direta com `validation.js`) |
| Checagem de tipos | passou, **com stubs** no lugar de Express, Helmet, Swagger UI, Nodemailer e Prisma Client (não instalados no ambiente) |
| Camada Express (`src/app.ts`) e seus testes (`test/express/`) | **não executados** |
| Prisma Client / repositórios (`src/infra/prisma`) | **não executados** (conferidos só contra o `schema.prisma`) |
| `prisma validate` / `generate` / `migrate deploy` | **não executados** |
| Envio de e-mail (SMTP) | **não executado** |
| `Dockerfile` e perfil `api` do compose | **não construídos**; o `docker-compose.yml` foi só validado sintaticamente |

## Comandos

```bash
npm install                                   # na raiz do monorepositório
npm run prisma:validate -w @zinidtech/backend
npm run prisma:generate -w @zinidtech/backend
npm run db:migrate:deploy -w @zinidtech/backend
npm run backend:dev                           # http://localhost:3000, Swagger em /api/docs
npm run backend:test
npm run backend:typecheck
```

Testes de banco precisam de `psql` e de um PostgreSQL acessível por `PGHOST`/`PGPORT`/`PGUSER` (ver `docs/INSTALLATION.md`); sem isso são pulados e o relatório diz que foram pulados.

## Variáveis de ambiente

O servidor (`dev`/`start`) lê o `.env` da raiz do monorepositório. O **CLI do Prisma não**: exporte `DATABASE_URL` no terminal (ou use `apps/backend/.env`) antes de `prisma:validate`, `prisma:generate` e `db:migrate:deploy`.


Ver `.env.example` (seção Backend e E-mail). Obrigatória: `DATABASE_URL`. Com `SMTP_HOST` definido, `CONTACT_TO` também é obrigatório. A API se recusa a iniciar com configuração inválida.

## Estrutura

Ver a seção "Backend (Fase 4)" em [`docs/ARCHITECTURE.md`](../../docs/ARCHITECTURE.md). Endpoints em [`docs/API.md`](../../docs/API.md); banco em [`docs/DATABASE.md`](../../docs/DATABASE.md).

## Como acrescentar uma rota

1. Crie o módulo em `src/modules/<dominio>/` com a lógica dependendo de portas (`src/ports.ts`), não do Prisma.
2. Declare a rota (método, caminho, CORS, `doc`) e inclua-a em `src/routes.ts`: a documentação OpenAPI sai da mesma tabela.
3. Escreva os testes com os repositórios falsos de `test/helpers/fakes.ts`. O teste de OpenAPI falha se a rota ficar sem documentação.
