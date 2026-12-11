# API institucional

A API do site institucional fica em **`zinidtech.com.br/api`**, no mesmo endereço do site, e tem banco próprio. Código em `apps/corporate-api`. O núcleo é testado; a camada Express, o Prisma Client e o SMTP ainda não foram executados (ver [Limitações](#limitações)).

A Academy tem API e banco próprios no repositório `zinidtech-academy`. As duas não compartilham código, banco, segredos nem dados.

## Princípios

- REST, JSON, versionada por prefixo: `/api/v1`.
- **Mesmo endereço do site:** o proxy na frente do site repassa `/api/*` para a API ([ADR 0003](../decisions/0003-api-no-mesmo-endereco.md)). O site chama caminhos relativos (`/api/v1/contact`), então o navegador não usa CORS.
- Validação de entrada com Zod no servidor.
- Documentação OpenAPI gerada da mesma tabela de rotas; rota sem documentação reprova nos testes.
- Tratamento global de erros com o mesmo formato de resposta.

## Formato de resposta

```json
{
  "success": true,
  "message": "Operação realizada com sucesso",
  "data": {},
  "meta": {}
}
```

Em erro: `success: false`, `message` legível, `data: null`, `meta.code` (código estável), `meta.requestId` e, quando aplicável, `meta.errors` com as mensagens por campo. Em listagens, `meta` traz `page`, `pageSize`, `total` e `totalPages`. Toda resposta carrega o cabeçalho `X-Request-Id`.

Códigos: `BAD_REQUEST` (400), `NOT_FOUND` (404), `METHOD_NOT_ALLOWED` (405), `PAYLOAD_TOO_LARGE` (413), `UNSUPPORTED_MEDIA_TYPE` (415), `VALIDATION_ERROR` (422), `RATE_LIMITED` e `TOO_FAST` (429), `INTERNAL_ERROR` (500), `SERVICE_UNAVAILABLE` (503). Erros 500 nunca expõem a causa.

## Endpoints

| Método e caminho | Função |
|---|---|
| `GET /api/v1/health` | Processo no ar (não consulta o banco) |
| `GET /api/v1/health/ready` | Consulta o PostgreSQL; 503 se indisponível |
| `GET /api/v1/site/services` | Serviços **publicados**, paginado (`page`, `pageSize`; padrão 50, máximo 100); cache público de 60 s |
| `GET /api/v1/site/services/:slug` | Um serviço publicado; 404 se inexistente ou rascunho |
| `GET /api/v1/site/content` | Configurações `public.*` (vazio enquanto nada for cadastrado) |
| `POST /api/v1/contact` | Formulário de contato (contrato abaixo) |
| `GET /api/v1/openapi.json` | Especificação OpenAPI 3.0 (só com Swagger habilitado) |
| `GET /api/docs` | Swagger UI (só com Swagger habilitado; padrão: fora de produção) |

Não existe login nem painel nesta API. Cadastrar serviços, configurações e ler as mensagens de contato hoje exige acesso direto ao banco; um painel institucional é um passo futuro (ver roadmap).

## Contato

`POST /api/v1/contact` com `Content-Type: application/json`:

```json
{
  "name": "Maria Souza",
  "email": "maria@exemplo.com.br",
  "phone": "+5598912345678",
  "company": "",
  "service": "geral",
  "message": "Gostaria de um orçamento.",
  "consent": true,
  "website": "",
  "startedAt": 1700000000000
}
```

- `service`: slug de um serviço **publicado em `company_services`** ou `geral`. Slug desconhecido gera 422. Enquanto os serviços existirem só nos JSON do site, **apenas `geral` é aceito**.
- `phone`: telefone brasileiro com DDD, com ou sem `+55`; gravado normalizado como `+55` mais 10 ou 11 dígitos.
- `website`: campo-armadilha. Preenchido, a API responde `201` idêntico ao de sucesso **sem gravar nem enviar e-mail**.
- `startedAt`: instante (ms) em que a página foi aberta. Envio em menos de `ANTISPAM_MIN_FILL_MS` (padrão 2000) responde `429` com `meta.code = TOO_FAST`. Sem `startedAt`, a checagem não é feita. Captcha **não** foi implementado (provedor não escolhido).
- **Validação:** as mesmas regras de `apps/corporate-web/public/js/validation.js`. Um teste executa os dois validadores sobre mais de 60 entradas e exige resultado idêntico.
- **Respostas:** `201` sucesso; `400` corpo que não é objeto JSON; `415` sem `application/json`; `422` erros por campo; `429` limite por IP (padrão 5 por 15 minutos) ou envio rápido demais.
- **Efeitos:** grava em `contact_messages` (com a data do consentimento) e envia e-mail em texto puro para `CONTACT_TO`. Se o e-mail falhar, a mensagem continua salva e a resposta é `201`.
- **Logs:** nunca registram nome, e-mail, telefone, mensagem nem IP (há teste que procura esses valores nos logs).

## Segurança

- Limite por IP: global e mais restrito no contato. **Em memória**, por instância. Atrás de proxy, configure `TRUST_PROXY=1`, senão o IP visto é o do proxy.
- Helmet; corpo JSON limitado (`BODY_LIMIT_KB`); logs em JSON sem dados pessoais.
- CORS: em produção, só a origem de `CORPORATE_URL` recebe cabeçalhos de CORS (e no mesmo endereço eles nem são usados). Fora de produção, também as origens de `CORS_ALLOWED_ORIGINS`.

## Limitações

- A camada Express (`src/app.ts`), o Prisma Client, o SMTP, o Helmet e o Swagger UI **não foram executados**: o ambiente de desenvolvimento não tinha esses pacotes. Os testes de `test/express/` foram escritos e são pulados até o `npm install`.
- O formulário do site foi testado no Chrome chegando à API pelo endereço do próprio site, com o núcleo real e repositórios em memória. Não foi testado contra PostgreSQL via Prisma.
- O site ainda lê os serviços dos arquivos JSON no build; religá-lo a `GET /api/v1/site/*` depende de decidir entre ler no build ou no navegador.
