# Estratégia da API

**Estado (Fase 4):** a base da API está implementada em `apps/backend`: formato de resposta, erros, CORS, limite de requisições, paginação, documentação OpenAPI/Swagger, saúde, leitura pública do site institucional e contato. **Os domínios de negócio (auth, usuários, cursos, matrículas, provas, pedidos, pagamentos, certificados, admin) ainda não existem**; eles respondem 404 até suas fases. A parte de núcleo é testada; a camada Express e o acesso ao banco via Prisma **não foram executados** (ver [Limitações](#limitações-da-fase-4)).

## Princípios

- REST, JSON, versionada por prefixo: `/api/v1`.
- Backend independente dos frontends, consumido por `corporate-web` e `academy-web`.
- Validação de entrada com Zod em todas as rotas; autenticação JWT; autorização por RBAC.
- Documentação OpenAPI/Swagger gerada junto com o código; endpoint não documentado não é considerado pronto.
- Paginação, filtros e ordenação padronizados em listagens.
- Tratamento global de erros com o mesmo formato de resposta.

## Rotas por domínio (planejadas)

Prefixos reservados para as próximas fases. **Nenhum destes domínios existe ainda** (respondem 404).

```
/api/v1/auth          /api/v1/users         /api/v1/courses
/api/v1/modules       /api/v1/lessons       /api/v1/enrollments
/api/v1/progress      /api/v1/exams         /api/v1/orders
/api/v1/payments      /api/v1/certificates  /api/v1/admin
```

Rotas implementadas na Fase 4 estão na tabela abaixo. O site institucional ainda lê os arquivos JSON no build; as rotas públicas de serviços e conteúdo já existem, mas o site **não foi religado** a elas (decisão pendente: ler a API no build ou no navegador).

## Formato de resposta

```json
{
  "success": true,
  "message": "Operação realizada com sucesso",
  "data": {},
  "meta": {}
}
```

Em erro: `success: false`, `message` legível, `data: null`, `meta.code` (código estável, ex.: `VALIDATION_ERROR`), `meta.requestId` e, quando aplicável, `meta.errors` com as mensagens por campo. Em listagens, `meta` traz `page`, `pageSize`, `total` e `totalPages`. Toda resposta carrega o cabeçalho `X-Request-Id`.

Códigos: `BAD_REQUEST` (400), `NOT_FOUND` (404), `METHOD_NOT_ALLOWED` (405), `UNSUPPORTED_MEDIA_TYPE` (415), `PAYLOAD_TOO_LARGE` (413), `VALIDATION_ERROR` (422), `RATE_LIMITED` e `TOO_FAST` (429), `INTERNAL_ERROR` (500), `SERVICE_UNAVAILABLE` (503). Erros 500 nunca expõem a causa.

## Endpoints implementados (Fase 4)

| Método e caminho | Função | CORS |
|---|---|---|
| `GET /api/v1/health` | Processo no ar (não consulta o banco) | — |
| `GET /api/v1/health/ready` | Consulta o PostgreSQL; 503 se indisponível | — |
| `GET /api/v1/site/services` | Serviços **publicados**, paginado (`page`, `pageSize`; padrão 50, máximo 100) | site, Academy e origens extras |
| `GET /api/v1/site/services/:slug` | Um serviço publicado; 404 se inexistente ou rascunho | idem |
| `GET /api/v1/site/content` | Configurações `public.*` (vazio enquanto nada for cadastrado) | idem |
| `POST /api/v1/contact` | Formulário de contato (contrato abaixo) | só o site institucional |
| `GET /api/v1/openapi.json` | Especificação OpenAPI 3.0 (só com Swagger habilitado) | — |
| `GET /api/docs` | Swagger UI (só com Swagger habilitado; padrão: fora de produção) | — |

A especificação é **gerada da mesma tabela de rotas** que o servidor usa; um teste falha se houver rota sem documentação ou documentação de rota inexistente.

## Segurança da API

- Rate limiting por IP: global e mais restrito no contato (login e recuperação de senha entram na Fase 5). **Em memória**: cada instância da API conta separado; com várias instâncias é preciso um armazenamento compartilhado (Redis). Atrás de proxy, configure `TRUST_PROXY`, senão o IP visto é o do proxy.
- Helmet e CORS restrito às origens configuradas (nunca `*`, nunca credenciais).
- Corpo JSON limitado (`BODY_LIMIT_KB`); logs em JSON sem dados pessoais (chaves como e-mail, telefone, mensagem, IP e tokens são removidas).
- Webhooks de pagamento validados e idempotentes; nunca confiar em confirmação vinda do frontend.
- Ações administrativas gravam registro de auditoria.

## Contato do site institucional

**Implementado na Fase 4**, ainda sem execução de ponta a ponta com o site (ver Limitações). O formulário (`apps/corporate-web`) envia neste formato:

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

- `service`: slug de um serviço **publicado em `company_services`** ou `geral`. Slug desconhecido gera 422. Enquanto os serviços existirem só nos JSON do site e não no banco, **apenas `geral` é aceito**.
- `phone`: telefone brasileiro com DDD, com ou sem `+55`; é gravado normalizado como `+55` mais 10 ou 11 dígitos.
- `website`: campo-armadilha. Se vier preenchido, a API responde `201` idêntico ao de sucesso **sem gravar nem enviar e-mail** (mesmo que o resto do corpo seja inválido).
- `startedAt`: instante (ms) em que a página foi aberta. Envio em menos de `ANTISPAM_MIN_FILL_MS` (padrão 2000) responde `429` com `meta.code = TOO_FAST` e `Retry-After`. Sem `startedAt`, a checagem não é feita (um robô pode omiti-lo; é uma barreira fraca, não uma garantia). Captcha **não** foi implementado (provedor não escolhido).
- **Validação no servidor:** as mesmas regras de `apps/corporate-web/public/js/validation.js` (tamanhos, e-mail, telefone, consentimento, mensagens iguais). Um teste executa o validador do navegador e o da API sobre mais de 60 entradas e exige resultado idêntico. A API é mais estrita com tipos: valor que não seja texto/booleano é recusado.
- **Respostas:** `201` sucesso (`data: null`); `400` corpo que não é objeto JSON; `415` sem `application/json`; `422` erros por campo em `meta.errors`; `429` limite por IP (`RATE_LIMITED`, padrão 5 por 15 minutos) ou envio rápido demais. O site mostra mensagens genéricas ao visitante.
- **Efeitos:** grava em `contact_messages` (com a data do consentimento) e envia e-mail em texto puro à equipe (`CONTACT_TO`). **Se o envio falhar, a mensagem continua salva** e a resposta é `201`; a falha vai ao log só como tipo de erro (`email_sent_at` fica vazio, o que permite reenvio futuro). Sem SMTP configurado, a mensagem é gravada e um aviso vai ao log.
- **CORS:** só `CORPORATE_URL`. Fora de produção, também as origens de `CORS_ALLOWED_ORIGINS`. Defina `CORPORATE_URL` com a origem exata do site (esquema, host e porta).
- **Logs:** nunca registram nome, e-mail, telefone, mensagem nem IP (há teste que procura esses valores nos logs).

## Limitações da Fase 4

- A camada Express (`src/app.ts`), o Prisma Client, o SMTP (Nodemailer), o Helmet e o Swagger UI **não foram executados** no desenvolvimento desta fase: o ambiente não tinha esses pacotes. Os testes de `apps/backend/test/express/` foram escritos para rodar depois do `npm install` e foram pulados.
- Toda a lógica (configuração, roteamento, CORS, limites, erros, formato, validação, contato, OpenAPI) fica num núcleo independente do Express e **é testada**.
- Limite de requisições em memória (por instância).
- Sem autenticação: nenhuma rota exige login ainda (Fase 5). As rotas existentes são públicas por natureza.
