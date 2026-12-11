# Instalação (ambiente de desenvolvimento)

Este repositório tem o site institucional e a API institucional. A Academy se instala pelo repositório `zinidtech-academy`.

## Requisitos

- Node.js 22.18 ou superior e npm 10 ou superior (os apps executam TypeScript diretamente)
- Docker e Docker Compose
- Git

## Infraestrutura local

```bash
cp .env.example .env      # ajuste ao menos POSTGRES_PASSWORD e DATABASE_URL
docker compose up -d      # PostgreSQL em 127.0.0.1:5432 e Mailpit (http://127.0.0.1:8025)
```

## Site institucional

```bash
npm install                 # na raiz (ferramentas de desenvolvimento)
npm run corporate:build     # gera apps/corporate-web/dist
npm run corporate:serve     # http://127.0.0.1:4173
npm run corporate:test
```

O `corporate:serve` repassa tudo o que começa com `/api` para a API local (`API_DEV_URL`, padrão `http://127.0.0.1:3000`), igual ao que o proxy faz em produção. Sem a API rodando, o formulário mostra "Não foi possível enviar sua mensagem agora". Variáveis e detalhes em [`apps/corporate-web/README.md`](../../apps/corporate-web/README.md).

## API institucional

```bash
npm install                                          # instala Express, Prisma etc. (primeira vez)
export DATABASE_URL=postgresql://...                 # o CLI do Prisma não lê o .env da raiz
npm run prisma:generate -w @zinidtech/corporate-api
npm run db:migrate:deploy -w @zinidtech/corporate-api
npm run api:dev                                      # http://127.0.0.1:3000 (Swagger em /api/docs)
npm run api:test
npm run api:typecheck
```

Ou pelo Docker (migra e sobe a API): `npm run docker:api`.

Testes de banco exigem `psql` e um PostgreSQL acessível por `PGHOST`, `PGPORT`, `PGUSER` (e `PGPASSWORD`), com permissão de criar bancos temporários. Exemplo com o PostgreSQL do compose: `PGHOST=127.0.0.1 PGPORT=5432 PGUSER=zinidtech PGPASSWORD=<sua senha> npm run api:test`. Sem isso, os testes de banco são **pulados** e aparecem como pulados.

**Primeira execução:** `npm install`, `prisma generate`, `prisma validate`, os testes da camada Express e o `docker build` **nunca rodaram** neste repositório (o ambiente de desenvolvimento não tinha rede). Rode nesta ordem e relate o primeiro erro: `npm install`, `npm run prisma:validate -w @zinidtech/corporate-api`, `npm run prisma:generate -w @zinidtech/corporate-api`, `npm run api:typecheck`, `npm run api:test`. Versione o `package-lock.json` gerado.

## Segurança

Não versione o `.env`. Use senhas diferentes em cada ambiente.
