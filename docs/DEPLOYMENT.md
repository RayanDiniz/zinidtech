# Plano de implantação

**Estado:** plano da Fase 1; detalhado e validado na Fase 12. Nada aqui foi implantado.

## Pré-requisitos (não assumidos)

- Registro do domínio `zinidtech.com.br` ativo.
- Hospedagem escolhida (VPS, PaaS ou outra), ainda não definida.
- Contas nos serviços externos: gateway de pagamento, e-mail transacional, armazenamento e vídeo.

## DNS (a configurar no provedor do domínio)

| Registro | Nome | Destino |
|---|---|---|
| A/AAAA ou CNAME | `@` (zinidtech.com.br) | site institucional |
| CNAME | `www` | domínio principal (redirect 301) |
| A/AAAA ou CNAME | `cursos` | Academy |
| A/AAAA ou CNAME | `api` | backend |
| A/AAAA ou CNAME | `docs` | opcional |

Também serão necessários registros de e-mail (SPF, DKIM, DMARC) conforme o provedor escolhido.

## SSL

Certificados TLS válidos para todos os subdomínios (por exemplo, emitidos automaticamente pelo provedor ou via Let's Encrypt), com HTTPS obrigatório e HSTS.

## Ambientes

- **Local:** Docker Compose (PostgreSQL, Mailpit).
- **Homologação** e **produção:** variáveis de ambiente próprias; segredos fora do repositório.

## Site institucional (corporate-web)

O resultado de `npm run build` é a pasta `apps/corporate-web/dist/`, 100% estática; qualquer hospedagem de arquivos estáticos serve.

- Definir `CORPORATE_URL`, `ACADEMY_URL` e `API_URL` no build de produção. Só com `CORPORATE_URL=https://zinidtech.com.br` a indexação é liberada.
- Servir `404.html` para caminhos inexistentes (com status 404) e `index.html` para diretórios.
- Redirecionar `www.zinidtech.com.br` para o domínio principal (301) e forçar HTTPS.
- Cache: o CSS usa `?v=<hash>`, então pode ter cache longo; as páginas HTML devem ter cache curto.
- Cabeçalhos de segurança recomendados na hospedagem (Content-Security-Policy, X-Content-Type-Options, Referrer-Policy, HSTS). O site carrega apenas recursos do próprio domínio e envia o formulário para `API_URL`, que precisa estar liberada em `connect-src`.
- Se o conteúdo passar a vir da API (rotas `GET /api/v1/site/*` já existem), definir como o site é reconstruído após cada alteração no painel. Hoje o site lê os JSON.

## Etapas previstas

1. Provisionar banco PostgreSQL gerenciado ou em servidor próprio, com backups.
2. Implantar o backend (container, `apps/backend/Dockerfile`; **ainda não construído nem testado**) e executar as migrações (`prisma migrate deploy`). Em produção: `NODE_ENV=production`, `TRUST_PROXY` conforme os proxies reais, `CORPORATE_URL` e `ACADEMY_URL` em https, SMTP e `CONTACT_TO` configurados, Swagger desligado (padrão), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CPF_ENCRYPTION_KEY` e `CPF_HASH_KEY` próprios do ambiente (gerados novos, guardados em cofre de segredos, com cópia segura da chave de CPF). Sem SMTP configurado, os e-mails de confirmação e de recuperação de senha **não saem** e ninguém consegue ativar a conta.
3. Implantar `corporate-web` e `academy-web` como aplicações estáticas ou containers.
4. Configurar DNS, SSL, CORS e variáveis de ambiente.
5. Configurar webhooks do gateway apontando para a API.
6. Monitoramento, logs e rotina de backup.
