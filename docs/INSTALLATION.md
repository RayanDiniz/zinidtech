# Instalação (ambiente de desenvolvimento)

Na Fase 1 existe apenas a infraestrutura local; as aplicações ainda não foram implementadas.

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

Instruções de instalação, migrations e execução das demais aplicações serão acrescentadas nas fases correspondentes.

## Segurança

Não versione o `.env`. Use senhas diferentes em cada ambiente.
