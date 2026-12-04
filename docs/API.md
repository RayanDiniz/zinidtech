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

As rotas públicas do site institucional (serviços, conteúdo, contato) serão definidas na Fase 3 e documentadas aqui.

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
