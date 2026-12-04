# Instalação (ambiente de desenvolvimento)

Estão implementados a infraestrutura local, o site institucional (Fase 3) e a base da API com o banco (Fase 4). A Academy e os demais domínios da API ainda não existem.

## Requisitos

- Node.js 22.18 ou superior e npm 10 ou superior (o site institucional executa TypeScript diretamente)
- Docker e Docker Compose
- Git

## Passos

1. Clone o repositório.
2. Copie as variáveis de ambiente e ajuste ao menos `POSTGRES_PASSWORD` e `DATABASE_URL`:
   ```bash
   cp .env.example .env
   ```
3. Suba a infraestrutura:
   ```bash
   docker compose up -d
   ```
   - PostgreSQL em `127.0.0.1:5432`
   - Mailpit (SMTP em `127.0.0.1:1025`, interface em http://127.0.0.1:8025)
4. Verifique:
   ```bash
   docker compose ps
   ```

## Site institucional (Fase 3)

```bash
cd apps/corporate-web
npm install        # ferramentas de desenvolvimento
npm run build      # gera dist/
npm run serve      # http://127.0.0.1:4173
npm test
```

Variáveis e detalhes em [`apps/corporate-web/README.md`](../apps/corporate-web/README.md).

## API e banco de dados (Fase 4)

Requer a infraestrutura acima rodando (PostgreSQL).

```bash
# na raiz do repositório
npm install                                   # instala as dependências do backend (primeira vez)
npm run prisma:generate -w @zinidtech/backend # gera o Prisma Client
npm run db:migrate:deploy -w @zinidtech/backend  # aplica as migrações SQL no banco do DATABASE_URL
npm run backend:dev                           # API em http://localhost:3000  (Swagger em /api/docs)
npm run backend:test                          # testes
npm run backend:typecheck
```

**Importante:** o CLI do Prisma (`prisma:validate`, `prisma:generate`, `db:migrate:deploy`) **não lê o `.env` da raiz**. Exporte `DATABASE_URL` no terminal (ou copie o `.env` para `apps/backend/.env`, que também é ignorado pelo Git). O `backend:dev` lê o `.env` da raiz normalmente.

Pelo Docker (perfil `api`, migra e sobe a API): `npm run docker:api`.

Testes de banco: exigem um PostgreSQL acessível pelas variáveis padrão `PGHOST`, `PGPORT`, `PGUSER` (e `PGPASSWORD`), com permissão de criar bancos temporários, e o cliente `psql` no PATH. Por exemplo, com o PostgreSQL do `docker compose up`: `PGHOST=127.0.0.1 PGPORT=5432 PGUSER=zinidtech PGPASSWORD=<sua senha> npm run backend:test`. Sem isso, os testes de banco são **pulados** (e aparecem como pulados no relatório).

**Primeira execução:** a Fase 4 foi escrita sem acesso à rede, então `npm install`, `prisma generate`, `prisma validate`, os testes da camada Express e o `docker build` **nunca rodaram**. Rode nesta ordem e relate o primeiro erro que aparecer: `npm install`, `npm run prisma:validate -w @zinidtech/backend`, `npm run prisma:generate -w @zinidtech/backend`, `npm run backend:typecheck`, `npm run backend:test`. Versione o `package-lock.json` gerado.

Detalhes em [`apps/backend/README.md`](../apps/backend/README.md).

## Segurança

Não versione o `.env`. Use senhas diferentes em cada ambiente.
