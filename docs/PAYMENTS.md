# Pedidos, pagamentos e matrículas (Fase 8)

**Estado:** o **núcleo neutro de gateway** está implementado em `apps/backend`: pedidos, registro de pagamentos, webhooks idempotentes, reembolso total, cancelamento, expiração e matrículas (por pagamento e por liberação administrativa). **Nenhum gateway real está implementado.** Enquanto não houver adaptador, gerar pagamento responde **503** e o webhook responde **404**; nenhum pagamento real é possível. O adaptador do **Banco Inter** (PIX e boleto) é uma etapa futura, a escrever a partir da documentação oficial e a validar no sandbox do Inter pelo responsável pelo projeto.

As regras, as rotas e as funções SQL (em PostgreSQL 16 real) são testadas. **Não foram executados** neste desenvolvimento: o repositório Prisma (`src/infra/prisma/order-repositories.ts`), a camada Express, o SMTP, o Argon2 e o Docker. Veja [O que não foi verificado](#o-que-não-foi-verificado).

## O que existe e o que não existe

| Existe | Não existe (e por quê) |
|---|---|
| Pedido de 1 a 10 cursos; preço calculado no servidor (`effectivePrice`, o mesmo da vitrine, com promoção) e fixado no pedido | **Gateway real / adaptador Inter**: etapa futura, depende de certificado mTLS e credenciais OAuth do Inter e de validação em sandbox |
| Interface `PaymentGateway` (criar cobrança, consultar, cancelar, reembolsar, validar webhook) e registro de adaptadores | **Cartão de crédito**: o Inter provavelmente oferece só PIX e boleto (não verificado); o método existe no contrato, sem adaptador que o atenda |
| Webhook idempotente por (provedor, id do evento), confirmando **sempre por consulta ao gateway** | **Reembolso parcial**: só reembolso total (sem tabela de reembolsos) |
| Pedido gratuito (total 0): pago e matriculado na hora | **Expiração por tarefa agendada**: a expiração é "preguiçosa" (acontece quando o próprio aluno consulta/cria pedido); não há cron |
| Reembolso total (gateway primeiro, depois o banco), cancelamento de pedido pendente, expiração (`ORDER_TTL_HOURS`, padrão 48 h) | **Política de reembolso / direito de arrependimento (CDC, 7 dias)**: não aplicada automaticamente; reembolso é decisão do administrador |
| Matrículas: por pagamento e por liberação administrativa (vitalícia ou temporária 30/90/180/365/personalizada), suspensão, reativação e cancelamento, tudo auditado | Status `EXPIRED` automático: uma matrícula ativa vencida **não dá acesso** (`hasAccess=false`), e é marcada `EXPIRED` quando o aluno volta a comprar |
| Histórico: `GET /me/orders` (aluno) e `GET /admin/orders` (admin) | Certificados: Fase 9 (não autorizada ainda) |

## Regras de negócio

**O acesso nunca vem do frontend.** Só se libera matrícula quando o gateway confirma o pagamento. O endpoint de pagar apenas gera a cobrança; nada nele libera acesso.

**O corpo do webhook não decide nada.** Fluxo: (1) o adaptador valida a autenticidade (`verifyWebhook`); sem autenticidade → **401** e o evento **não** é gravado; (2) o evento é gravado em `payment_webhook_events` (idempotência por provedor + id do evento; repetido e já processado → 200 sem refazer); (3) o estado real do pagamento é **consultado no gateway** (`fetchPayment`); (4) o resultado é aplicado por `payment_apply`, atômica no banco. Falha ao consultar o gateway → **502** e o evento fica `RECEIVED`: a próxima entrega reprocessa.

**Resultados problemáticos** (valor pago diferente do pedido, pagamento duplicado, pedido já cancelado): o evento fica `FAILED`, a resposta é 200 (evita reenvio infinito) e o log registra `payments.needs_review`. Pagamento desconhecido: `IGNORED`.

**Pagamento tardio.** Em pedido `EXPIRED`, o pagamento confirmado **ainda libera** o acesso (o aluno pagou). Em pedido `CANCELLED`, só confirma o pagamento e sinaliza para **reembolso manual**.

**Pedidos.** Um pagamento `PENDING` por pedido (índice único parcial, só no SQL) e um pedido pendente por aluno e curso. Quem já tem matrícula em aberto no curso não compra de novo. O cliente informa só os cursos; o total vem do servidor. Valores em **centavos**.

**Matrículas.** Uma em aberto (`ACTIVE`/`SUSPENDED`) por aluno e curso. Transições do administrador: `ACTIVE → SUSPENDED|CANCELLED`, `SUSPENDED → ACTIVE|CANCELLED`; `CANCELLED` e `EXPIRED` são definitivas (libera-se uma nova). Reembolso cancela as matrículas do pedido. Liberação administrativa grava quem liberou e entra na auditoria; `accessType`/`accessDays` sobrescrevem o padrão do curso (temporário exige prazo).

**Privacidade.** O CPF do pagador é descriptografado só no momento da chamada ao gateway e **nunca** é registrado em log. Aos alunos não são expostos ids do gateway; as instruções de pagamento (PIX copia e cola, linha digitável) só aparecem enquanto o pagamento está pendente. Credenciais ficam só em variáveis de ambiente/arquivos fora do repositório.

## Rotas

Aluno: `POST/GET /api/v1/me/orders`, `GET /me/orders/:id`, `POST /me/orders/:id/payments` (201 novo, 200 já existente), `POST /me/orders/:id/cancel`. Webhook: `POST /api/v1/webhooks/payments/:provider` (sem autenticação de usuário, CORS desativado). Administração: `GET /admin/orders`, `GET /admin/orders/:id`, `POST /admin/orders/:id/cancel`, `POST /admin/orders/:id/refund`, `GET/POST /admin/enrollments`, `GET/PATCH /admin/enrollments/:id`. Detalhes no Swagger (`/docs`) e em [`API.md`](API.md).

## Decisões do projeto (não vêm da especificação)

- Gateway neutro agora, adaptador Inter depois (a conta do responsável é Banco Inter PJ; Asaas e Mercado Pago não serão usados).
- Prazo de pedido pendente: 48 h (`ORDER_TTL_HOURS`, de 1 a 720).
- Reembolso apenas total; expiração preguiçosa; pagamento tardio em pedido vencido libera acesso.

## O que não foi verificado

- Nenhuma chamada real a gateway. O **formato do webhook e a verificação de autenticidade do Inter não foram verificados**; o adaptador deve ser escrito conforme a documentação oficial e validado no sandbox. O `FakeGateway` dos testes existe só em `test/` e não faz parte do produto.
- O repositório Prisma (`order-repositories.ts`) não foi executado: as funções SQL que ele chama foram testadas em PostgreSQL real, e um teste confere os nomes e tipos do SQL bruto e dos campos contra o banco e o `schema.prisma`.
- Camada Express (captura do corpo bruto `rawBody` para assinaturas), Argon2, SMTP e Docker não executados.
- Política de reembolso e direito de arrependimento (CDC) são questões jurídicas/comerciais em aberto.
