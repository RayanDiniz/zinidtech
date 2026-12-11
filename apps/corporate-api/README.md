# apps/corporate-api

API do site institucional da ZinidTech, servida em **`zinidtech.com.br/api`**, no mesmo endereço do site. Tem banco próprio, separado do banco da Academy.

Nasceu em 2026-12-11 a partir da parte institucional da antiga API compartilhada (`apps/backend`): saúde, serviços e conteúdo do site, e formulário de contato. Login, cursos, pedidos, certificados e painel ficaram na Academy.

**Stack:** Node.js 22.18+ (executa TypeScript direto), Express 5, Prisma 6, PostgreSQL 16, Zod, Helmet, Nodemailer, Swagger UI.

## Rotas

| Método | Caminho | Uso |
|---|---|---|
| GET | `/api/v1/health` | Processo no ar (não consulta o banco) |
| GET | `/api/v1/health/ready` | Banco respondendo |
| GET | `/api/v1/site/services` | Serviços publicados (paginado) |
| GET | `/api/v1/site/services/:slug` | Um serviço publicado |
| GET | `/api/v1/site/content` | Conteúdo público (`company_settings` com chave `public.*`) |
| POST | `/api/v1/contact` | Formulário de contato |
| GET | `/api/v1/openapi.json`, `/api/docs` | Documentação (só fora de produção, por padrão) |

Contrato completo em [`docs/site/API.md`](../../docs/site/API.md).

## O que foi e o que não foi executado

| Parte | Situação |
|---|---|
| Núcleo HTTP: rotas, limites, erros, CORS, contato, OpenAPI, escopo só institucional | Testado (repositórios em memória) |
| Regras do contato idênticas às do navegador | Testado (comparação direta com `validation.js` do site) |
| Migração SQL e paridade com `schema.prisma` | Testados em PostgreSQL 16 real |
| Formulário do site → `/api/v1/contact` no mesmo endereço | Testado no Chrome, pelo repasse de `/api` do `npm run serve`, com o núcleo real e repositórios em memória |
| Camada Express (`src/app.ts`) e `test/express/` | **Não executados** (Express não instalado no ambiente) |
| Prisma Client / repositórios (`src/infra/prisma`) | **Não executados** (conferidos contra o `schema.prisma`) |
| SMTP, `Dockerfile`, `prisma validate/generate/migrate deploy` | **Não executados** |

## Comandos

```bash
npm install                                         # na raiz do monorepositório
npm run prisma:generate -w @zinidtech/corporate-api
npm run db:migrate:deploy -w @zinidtech/corporate-api
npm run api:dev                                     # http://127.0.0.1:3000 (Swagger em /api/docs)
npm run api:test
npm run api:typecheck
```

Testes de banco precisam de `psql` e de um PostgreSQL acessível por `PGHOST`/`PGPORT`/`PGUSER`; sem isso são pulados e o relatório diz que foram pulados.

## Variáveis de ambiente

Ver `.env.example` na raiz. Obrigatória: `DATABASE_URL`. Com `SMTP_HOST` definido, `CONTACT_TO` também é obrigatório. A API se recusa a iniciar com configuração inválida. O CLI do Prisma não lê o `.env` da raiz: exporte `DATABASE_URL` no terminal.

## Como acrescentar uma rota

1. Crie o módulo em `src/modules/<dominio>/`, com a lógica dependendo de portas (`src/ports.ts`), não do Prisma.
2. Declare a rota com caminho começando em `/api/v1/` e inclua-a em `src/routes.ts`. A documentação OpenAPI sai da mesma tabela.
3. Escreva os testes com os repositórios falsos de `test/helpers/fakes.ts`. O teste de OpenAPI falha se a rota ficar sem documentação, e o de escopo falha se a rota sair de `/api/v1/`.
