# Implantação do site e da API institucionais

**Estado:** plano. Nada foi implantado, e a hospedagem ainda não foi escolhida. A Academy tem plano próprio no repositório `zinidtech-academy`.

## Endereços

| Endereço | Serve |
|---|---|
| `zinidtech.com.br` | Site institucional (arquivos estáticos de `apps/corporate-web/dist`) |
| `zinidtech.com.br/api/*` | API institucional (`apps/corporate-api`), repassada pelo proxy |
| `www.zinidtech.com.br` | Redireciona (301) para `zinidtech.com.br` |

Não há subdomínio de API ([ADR 0003](../decisions/0003-api-no-mesmo-endereco.md)). Cada produto segue a mesma regra no próprio endereço. Nenhum domínio é assumido como registrado ou configurado.

## DNS

| Registro | Nome | Destino |
|---|---|---|
| A/AAAA | `@` | servidor do site |
| CNAME | `www` | `zinidtech.com.br` |

Registros de e-mail (SPF, DKIM, DMARC) conforme o provedor de e-mail escolhido.

## Proxy

Um proxy com HTTPS automático (Caddy ou Nginx) entrega o site e repassa `/api` para o container da API, sem tirar o prefixo `/api` do caminho. Exemplo, **não testado**, em [`deploy/Caddyfile.example`](../../deploy/Caddyfile.example).

- Configure a API com `TRUST_PROXY=1`, para o limite por IP enxergar o visitante e não o proxy.
- Sirva `404.html` com status 404 para caminhos inexistentes e `index.html` para diretórios.
- Cache: CSS com `?v=<hash>` pode ter cache longo; páginas HTML, cache curto; `/api`, o que a API mandar (`no-store` por padrão).
- Cabeçalhos de segurança no site: Content-Security-Policy (`default-src 'self'`; como a API está no mesmo endereço, `connect-src 'self'` basta), X-Content-Type-Options, Referrer-Policy, HSTS.

## Build do site

`CORPORATE_URL=https://zinidtech.com.br` (libera a indexação) e `ACADEMY_URL` com o endereço da Academy. Não existe `API_URL`: o formulário usa `/api/v1/contact`.

## API

1. Provisionar o PostgreSQL institucional (separado do banco da Academy), com backups.
2. Construir a imagem (`apps/corporate-api/Dockerfile`, **ainda não construída nem testada**) e rodar `prisma migrate deploy`.
3. Em produção: `NODE_ENV=production`, `CORPORATE_URL=https://zinidtech.com.br`, `TRUST_PROXY=1`, SMTP e `CONTACT_TO` configurados, Swagger desligado (padrão).
4. Monitorar `GET /api/v1/health` (processo) e `GET /api/v1/health/ready` (banco).
