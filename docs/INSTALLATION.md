# Instalação (ambiente de desenvolvimento)

Estão implementados a infraestrutura local, o site institucional (Fase 3) a base da API com o banco (Fase 4), a autenticação (Fase 5), os cursos e o progresso (Fase 6) as avaliações (Fase 7) pedidos e matrículas (Fase 8, adaptador Inter PIX ainda não validado) certificados (Fase 9) e a aplicação do aluno da Academy (Fase 10, estática). O painel administrativo (Fase 11) existe em `/admin` na Academy (ver `ADMIN.md`).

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

## API e banco de dados (Fases 4 a 7)

Requer a infraestrutura acima rodando (PostgreSQL).

**Antes de subir a API**, gere os segredos de autenticação e coloque no `.env` (a API recusa subir sem eles; ver `.env.example`):

```bash
node -e "console.log('JWT_ACCESS_SECRET='+require('crypto').randomBytes(48).toString('base64url'))"
node -e "console.log('JWT_REFRESH_SECRET='+require('crypto').randomBytes(48).toString('base64url'))"
node -e "console.log('CPF_ENCRYPTION_KEY='+require('crypto').randomBytes(32).toString('base64'))"
node -e "console.log('CPF_HASH_KEY='+require('crypto').randomBytes(32).toString('base64'))"
```

Guarde cópia segura da `CPF_ENCRYPTION_KEY` (sem ela os CPFs gravados não podem ser lidos). Depois de migrar, crie o primeiro administrador: `ADMIN_NAME="..." ADMIN_EMAIL=... ADMIN_PASSWORD='...' npm run create-admin -w @zinidtech/backend`.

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

**Primeira execução:** as Fases 4 a 7 foram escritas sem acesso à rede, então `npm install` (inclusive o pacote nativo `argon2`), `prisma generate`, `prisma validate`, os testes da camada Express e o `docker build` **nunca rodaram**. Rode nesta ordem e relate o primeiro erro que aparecer: `npm install`, `npm run prisma:validate -w @zinidtech/backend`, `npm run prisma:generate -w @zinidtech/backend`, `npm run backend:typecheck`, `npm run backend:test`. Versione o `package-lock.json` gerado.

Detalhes em [`apps/backend/README.md`](../apps/backend/README.md).

## Segurança

Não versione o `.env`. Use senhas diferentes em cada ambiente.
