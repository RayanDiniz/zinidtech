# Estratégia da API

**Estado:** plano da Fase 1. Nenhum endpoint existe ainda.

## Princípios

- REST, JSON, versionada por prefixo: `/api/v1`.
- Backend independente dos frontends, consumido por `corporate-web` e `academy-web`.
- Validação de entrada com Zod em todas as rotas; autenticação JWT; autorização por RBAC.
- Documentação OpenAPI/Swagger gerada junto com o código; endpoint não documentado não é considerado pronto.
- Paginação, filtros e ordenação padronizados em listagens.
- Tratamento global de erros com o mesmo formato de resposta.

## Rotas por domínio

```
/api/v1/auth          /api/v1/users         /api/v1/courses
/api/v1/modules       /api/v1/lessons       /api/v1/enrollments
/api/v1/progress      /api/v1/exams         /api/v1/orders
/api/v1/payments      /api/v1/certificates  /api/v1/admin
```

As rotas públicas do site institucional para serviços e conteúdo serão definidas na Fase 4 (hoje o site lê arquivos JSON). O contrato do formulário de contato está abaixo.

## Formato de resposta

```json
{
  "success": true,
  "message": "Operação realizada com sucesso",
  "data": {},
  "meta": {}
}
```

Em erro: `success: false`, `message` legível, `data: null` e, quando aplicável, `meta.errors` com detalhes de validação. Em listagens, `meta` traz `page`, `pageSize` e `total`.

## Segurança da API

- Rate limiting (mais restrito em login, recuperação de senha e contato).
- Helmet e CORS restrito às origens configuradas.
- Webhooks de pagamento validados e idempotentes; nunca confiar em confirmação vinda do frontend.
- Ações administrativas gravam registro de auditoria.

## Contato do site institucional (contrato planejado, Fase 4)

**Não implementado.** O formulário do site (`apps/corporate-web`) já envia neste formato; a API deve implementá-lo.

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

- `service`: slug de um serviço publicado ou `geral`. O servidor deve rejeitar slugs desconhecidos.
- `phone`: `+55` mais DDD e número (10 ou 11 dígitos).
- `website`: campo-armadilha; se vier preenchido, responder como sucesso sem gravar nem enviar e-mail.
- `startedAt`: instante (ms) em que a página foi aberta; o servidor pode rejeitar envios rápidos demais.
- **Validação no servidor:** repetir as regras de `apps/corporate-web/public/js/validation.js` (tamanhos, e-mail, telefone, consentimento). A validação do navegador não é suficiente.
- **Respostas:** `201` sucesso; `422` erros de validação em `meta.errors`; `429` limite de tentativas. O site mostra mensagens genéricas ao visitante, sem repassar detalhes do servidor.
- **Efeitos:** gravar em `contact_messages`, enviar e-mail à equipe, aplicar rate limit por IP, aceitar CORS só de `CORPORATE_URL`, e não registrar dados pessoais em logs.
