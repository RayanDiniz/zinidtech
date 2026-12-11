# API institucional ZinidTech (servida em /api no mesmo endereço do site).
# Contexto de build: a RAIZ do monorepositório.   docker build -f apps/corporate-api/Dockerfile -t zinidtech-corporate-api .
# ATENÇÃO: este Dockerfile ainda NÃO foi construído nem executado (sem daemon Docker nem rede no ambiente
# de desenvolvimento). Teste `docker compose --profile api up --build` e relate qualquer erro.
# Recomendado: rodar `npm install` na raiz e versionar o package-lock.json (o build usa `npm ci` quando ele existe).
FROM node:22-bookworm-slim

# OpenSSL é exigido pelo motor do Prisma.
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json* ./
COPY apps/corporate-api/package.json apps/corporate-api/package.json
# Instala as dependências do workspace da API (inclui o CLI do Prisma, usado em `migrate deploy`).
RUN if [ -f package-lock.json ]; then npm ci --workspace @zinidtech/corporate-api --include-workspace-root=false --include=dev; \
    else npm install --workspace @zinidtech/corporate-api --include-workspace-root=false --include=dev; fi

COPY apps/corporate-api/prisma apps/corporate-api/prisma
COPY apps/corporate-api/src apps/corporate-api/src
RUN npx prisma generate --schema apps/corporate-api/prisma/schema.prisma

# Processo sem privilégios de administrador.
USER node
EXPOSE 3000
ENV API_PORT=3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.API_PORT||3000)+'/api/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "apps/corporate-api/src/server.ts"]
