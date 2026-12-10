# Estratégia da API

**Estado (Fase 9):** a base da API (Fase 4), a **autenticação e usuários (Fase 5)**, **cursos, módulos, aulas e progresso (Fase 6)** **avaliações (Fase 7)** e **pedidos, pagamentos e matrículas (Fase 8, adaptador Inter só PIX ainda não validado no Inter)** e **certificados (Fase 9)** estão implementadas em `apps/backend`: formato de resposta, erros, CORS, limites de requisições, paginação, OpenAPI/Swagger, saúde, site institucional, contato, cadastro/login/sessões/recuperação de senha, perfil e administração de usuários, vitrine de cursos, administração do catálogo, progresso do aluno e avaliações. **O painel ainda não existe**; responde 404 até sua fase. O núcleo é testado; a camada Express, o acesso ao banco via Prisma e o Argon2 **não foram executados** (ver [Limitações](#limitações)). Detalhes de segurança em [`AUTHENTICATION.md`](AUTHENTICATION.md); catálogo e progresso em [`COURSES.md`](COURSES.md); avaliações em [`EXAMS.md`](EXAMS.md); pedidos e pagamentos em [`PAYMENTS.md`](PAYMENTS.md).

## Princípios

- REST, JSON, versionada por prefixo: `/api/v1`.
- Backend independente dos frontends, consumido por `corporate-web` e `academy-web`.
- Validação de entrada com Zod em todas as rotas; autenticação JWT; autorização por RBAC.
- Documentação OpenAPI/Swagger gerada junto com o código; endpoint não documentado não é considerado pronto.
- Paginação, filtros e ordenação padronizados em listagens.
- Tratamento global de erros com o mesmo formato de resposta.

## Rotas por domínio (planejadas)

Prefixos reservados para as próximas fases. `auth` e `users` (Fase 5), `courses` (Fase 6) e `exams` (Fase 7) e `orders`/`webhooks`/`enrollments` (Fase 8) existem; **os demais ainda não existem** (respondem 404). As rotas de administração ficam sob `/api/v1/admin/...` e as do aluno sob `/api/v1/me/...`.

```
/api/v1/auth          /api/v1/users         /api/v1/courses
/api/v1/modules       /api/v1/lessons       /api/v1/enrollments
/api/v1/progress      /api/v1/exams         /api/v1/orders
/api/v1/payments      /api/v1/certificates  /api/v1/admin
```

Rotas implementadas estão nas tabelas abaixo. O site institucional ainda lê os arquivos JSON no build; as rotas públicas de serviços e conteúdo já existem, mas o site **não foi religado** a elas (decisão pendente: ler a API no build ou no navegador).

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

Códigos: `BAD_REQUEST` (400), `UNAUTHORIZED` e `INVALID_CREDENTIALS` (401), `CONFLICT` (409), `FORBIDDEN` e `EMAIL_NOT_VERIFIED` (403), `INVALID_TOKEN` (400, link de e-mail inválido ou expirado), `NOT_FOUND` (404), `METHOD_NOT_ALLOWED` (405), `UNSUPPORTED_MEDIA_TYPE` (415), `PAYLOAD_TOO_LARGE` (413), `VALIDATION_ERROR` (422), `RATE_LIMITED` e `TOO_FAST` (429), `INTERNAL_ERROR` (500), `SERVICE_UNAVAILABLE` (503). Erros 500 nunca expõem a causa.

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

## Autenticação e usuários (Fase 5)

Rotas autenticadas usam `Authorization: Bearer <accessToken>`. Sem token ou com token inválido/expirado/de sessão encerrada: `401` com `WWW-Authenticate: Bearer`. Papel insuficiente: `403`. Todas as respostas destas rotas têm `Cache-Control: no-store`. CORS: origens do site, da Academy e extras.

| Método e caminho | Quem | Função |
|---|---|---|
| `POST /api/v1/auth/register` | público | Cadastro (`name`, `email`, `cpf`, `password`, `consent: true`). Resposta idêntica exista ou não a conta (201). |
| `POST /api/v1/auth/verify-email` | público | Confirma o e-mail (`token`, uso único). |
| `POST /api/v1/auth/resend-verification` | público | Reenvia a confirmação (202 genérico; 1 por minuto). |
| `POST /api/v1/auth/login` | público | `email` + `password` → `accessToken`, `refreshToken`, `user`. |
| `POST /api/v1/auth/refresh` | público | `refreshToken` → novo par (rotação; reuso encerra a sessão). |
| `POST /api/v1/auth/logout` | autenticado | Encerra a sessão atual. |
| `POST /api/v1/auth/logout-all` | autenticado | Encerra todas as sessões. |
| `POST /api/v1/auth/forgot-password` | público | Pede o e-mail de redefinição (202 genérico). |
| `POST /api/v1/auth/reset-password` | público | `token` + `password`; encerra todas as sessões. |
| `POST /api/v1/auth/change-password` | autenticado | `currentPassword` + `newPassword`; encerra as outras sessões. |
| `GET /api/v1/users/me` | autenticado | Perfil (CPF mascarado). |
| `PATCH /api/v1/users/me` | autenticado | Altera `name` e/ou `phone`. |
| `GET /api/v1/users/me/sessions` | autenticado | Histórico das últimas 50 sessões (dispositivo, IP, datas, motivo do encerramento). |
| `DELETE /api/v1/users/me/sessions/:id` | autenticado | Encerra uma sessão própria. |
| `GET /api/v1/users` | ADMIN, SUPER_ADMIN | Lista paginada; filtros `q`, `role`, `status`; `sort` (`createdAt`, `name`, `email`; `-` para decrescente). |
| `GET /api/v1/users/:id` | ADMIN, SUPER_ADMIN | Detalhe (sem CPF). |
| `PATCH /api/v1/users/:id/status` | ADMIN, SUPER_ADMIN | `ACTIVE` ou `SUSPENDED` (ADMIN só em INSTRUCTOR/STUDENT). |
| `PATCH /api/v1/users/:id/role` | SUPER_ADMIN | Altera o papel (não o próprio). |

Limites por IP: `RATE_LIMIT_LOGIN_MAX` (login) e `RATE_LIMIT_AUTH_MAX` (demais rotas de autenticação), além do global. Esquema de segurança `bearerAuth` documentado no OpenAPI.

## Cursos, módulos, aulas e progresso (Fase 6)

Regras completas em [`COURSES.md`](COURSES.md). Rotas de administração exigem `ADMIN` ou `SUPER_ADMIN`; as de `/me` exigem login **e matrícula ativa** no curso.

| Método e caminho | Quem | Função |
|---|---|---|
| `GET /api/v1/categories` | público | Categorias ativas |
| `GET /api/v1/courses` | público | Vitrine paginada: `q`, `category`, `level`, `sort` (`title`, `price`, `publishedAt`; `-` desc.) |
| `GET /api/v1/courses/:slug` | público | Detalhe e programa (só títulos e metadados das aulas publicadas) |
| `GET /api/v1/me/courses` | aluno | Matrículas ativas com progresso |
| `GET /api/v1/me/courses/:slug` | aluno matriculado | Módulos e aulas, progresso, aula de retomada |
| `GET /api/v1/me/lessons/:id` | aluno matriculado | Aula, anexos (metadados) e navegação anterior/próxima |
| `PUT /api/v1/me/lessons/:id/progress` | aluno matriculado | Inicia/salva posição (`positionSeconds`) |
| `POST` / `DELETE /api/v1/me/lessons/:id/complete` | aluno matriculado | Conclui / reabre; devolve progresso e `eligibleForExam` (≥ 80% das obrigatórias) |
| `GET`, `POST /api/v1/admin/categories`; `PATCH .../:id` | admin | Categorias (inclui ativar/desativar) |
| `GET`, `POST /api/v1/admin/instructors`; `PATCH .../:id` | admin | Instrutores |
| `GET`, `POST /api/v1/admin/courses`; `GET`, `PATCH .../:id` | admin | Lista (qualquer situação), cria, detalha (com módulos e aulas), altera |
| `POST /api/v1/admin/courses/:id/publish`, `/archive`, `/unarchive` | admin | Situação do curso |
| `POST /api/v1/admin/courses/:id/modules`; `PUT .../modules/order` | admin | Cria módulo; reordena |
| `PATCH`, `DELETE /api/v1/admin/modules/:id` | admin | Altera; apaga (recusado com progresso) |
| `POST /api/v1/admin/modules/:id/lessons`; `PUT .../lessons/order` | admin | Cria aula; reordena |
| `GET`, `PATCH`, `DELETE /api/v1/admin/lessons/:id` | admin | Aula completa; altera/publica; apaga (recusado com progresso) |
| `POST /api/v1/admin/lessons/:id/attachments`; `DELETE /api/v1/admin/attachments/:id` | admin | Registra/remove **metadados** de anexo (sem envio de arquivo) |

## Avaliações (Fase 7)

Regras completas em [`EXAMS.md`](EXAMS.md). Rotas de administração exigem `ADMIN` ou `SUPER_ADMIN`; as de `/me` exigem login e matrícula ativa no curso. A correção acontece **exclusivamente no servidor** e o gabarito nunca é enviado ao aluno.

| Método e caminho | Quem | Função |
|---|---|---|
| `GET`, `POST /api/v1/admin/courses/:id/exam` | admin | Vê (com gabarito) / cria a avaliação do curso (uma por curso; nasce em rascunho) |
| `PATCH /api/v1/admin/exams/:id` | admin | Altera; nota mínima e tempo limite travam depois da 1ª tentativa |
| `POST /api/v1/admin/exams/:id/publish`, `/unpublish` | admin | Publica (exige questões válidas) / volta a rascunho |
| `POST /api/v1/admin/exams/:id/questions` | admin | Adiciona questão (2 a 6 alternativas, exatamente 1 correta) |
| `PUT`, `DELETE /api/v1/admin/questions/:id` | admin | Substitui / apaga questão; recusado (409) depois da 1ª tentativa |
| `GET /api/v1/me/courses/:slug/exam` | aluno matriculado | Regras, elegibilidade (≥ 80%), tentativas usadas/restantes, melhor nota, histórico |
| `POST /api/v1/me/courses/:slug/exam/attempts` | aluno matriculado | Inicia (201) ou retoma (200) a tentativa; questões embaralhadas, sem gabarito |
| `GET /api/v1/me/exam-attempts/:id` | dono | Em andamento: questões, respostas salvas e tempo restante; encerrada: nota, aprovação e acertos |
| `PUT /api/v1/me/exam-attempts/:id/answers/:questionId` | dono | Salva/troca a resposta (`optionId`); não corrige |
| `POST /api/v1/me/exam-attempts/:id/submit` | dono | Envia e recebe a nota; idempotente |

### Pedidos, pagamentos e matrículas (Fase 8)

Sem as variáveis `INTER_*` (nenhum gateway registrado), gerar pagamento responde 503 e o webhook 404. Com o Inter configurado, só `PIX` é atendido (`BOLETO` e `CREDIT_CARD` respondem 503); o webhook é `POST /api/v1/webhooks/payments/inter?token=<segredo>`. Veja [`PAYMENTS.md`](PAYMENTS.md).

| Rota | Quem | O que faz |
|---|---|---|
| `POST /api/v1/me/orders` | aluno (e-mail confirmado) | Cria pedido (`courseIds`, 1 a 10); preço calculado no servidor; gratuito já nasce pago e matriculado |
| `GET /api/v1/me/orders`, `/me/orders/:id` | dono | Lista / detalha, com instruções do pagamento pendente |
| `POST /api/v1/me/orders/:id/payments` | dono | Gera a cobrança (`method`: PIX, BOLETO, CREDIT_CARD); 201 novo, 200 existente; 503 sem gateway |
| `POST /api/v1/me/orders/:id/cancel` | dono | Cancela pedido pendente |
| `POST /api/v1/webhooks/payments/:provider` | gateway | Autenticidade pelo adaptador; confirma por consulta ao gateway; idempotente |
| `GET /api/v1/admin/orders`, `/admin/orders/:id` | admin | Lista (filtros `status`, `userId`) / detalha, com ids do gateway |
| `POST /api/v1/admin/orders/:id/cancel`, `/refund` | admin | Cancela pendente / reembolso **total** (gateway primeiro), auditados |
| `GET/POST /api/v1/admin/enrollments`, `GET/PATCH /admin/enrollments/:id` | admin | Lista (filtros `userId`, `courseId`, `status`, `source`) / libera sem pagamento (vitalícia ou temporária) / suspende, reativa, cancela, auditados |

A especificação é **gerada da mesma tabela de rotas** que o servidor usa; um teste falha se houver rota sem documentação ou documentação de rota inexistente.

### Certificados (Fase 9)

Detalhes, regras e decisões em [`CERTIFICATES.md`](CERTIFICATES.md). Respostas de PDF usam `application/pdf` (fora do envelope).

| Rota | Quem | O que faz |
|---|---|---|
| `POST /api/v1/me/certificates` | aluno | Emite (`courseId`); 201 novo, 200 existente, 409 com `meta.errors.requirement` (`payment`, `progress`, `exam`) |
| `GET /api/v1/me/certificates`, `/me/certificates/:id` | dono | Lista / detalha |
| `GET /api/v1/me/certificates/:id/pdf` | dono | PDF com QR Code; revogado dá 409 |
| `GET /api/v1/certificates/verify/:code` | público | Autêntico (`VALID`/`REVOKED`) ou 404; sem CPF nem e-mail |
| `GET /api/v1/admin/certificates`, `/:id`, `/:id/pdf` | admin | Lista (filtros) / detalha / PDF |
| `POST /api/v1/admin/certificates/:id/revoke` | admin | Revoga com motivo, auditado |

### Mudanças feitas na Fase 10 (para o frontend)

- `GET /courses` e `GET /courses/:slug` trazem o `id` (UUID) do curso, exigido por `POST /me/orders`. Módulos e aulas continuam sem id público.
- `GET /me/courses` e `GET /me/courses/:slug` trazem `courseId`, exigido por `POST /me/certificates`.
- CORS: `Access-Control-Expose-Headers: Content-Disposition, X-Request-Id, Retry-After` (só para origens liberadas).

### Painel administrativo (Fase 11)

Detalhes e definições dos números em [`ADMIN.md`](ADMIN.md). Todas as rotas exigem `ADMIN` ou `SUPER_ADMIN`.

| Rota | O que faz |
|---|---|
| `GET /api/v1/admin/dashboard` | Alunos, cursos, matrículas, faturamento, vendas, pendentes, certificados, mais vendidos |
| `GET /api/v1/admin/reports/sales` | `from`, `to` (inclusivo), `groupBy=day\|month`; padrão últimos 30 dias |
| `GET /api/v1/admin/audit-logs` | Filtros `action`, `entityType`, `entityId`, `actorUserId`; somente leitura |
| `GET/POST /api/v1/admin/site/services`, `GET/PATCH/DELETE .../:id` | Serviços da empresa |
| `GET /api/v1/admin/contact-messages`, `PATCH .../:id` | Mensagens de contato |
| `GET /api/v1/admin/site/settings`, `PUT/DELETE .../:key` | Configurações `public.*` e `company.*` |

## Segurança da API

- Rate limiting por IP: global e mais restrito no contato, no login e nas demais rotas de autenticação. **Em memória**: cada instância da API conta separado; com várias instâncias é preciso um armazenamento compartilhado (Redis). Atrás de proxy, configure `TRUST_PROXY`, senão o IP visto é o do proxy.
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

## Limitações

- (Fase 4) A camada Express (`src/app.ts`), o Prisma Client, o SMTP (Nodemailer), o Helmet e o Swagger UI **não foram executados** no desenvolvimento desta fase: o ambiente não tinha esses pacotes. Os testes de `apps/backend/test/express/` foram escritos para rodar depois do `npm install` e foram pulados.
- Toda a lógica (configuração, roteamento, CORS, limites, erros, formato, validação, contato, OpenAPI) fica num núcleo independente do Express e **é testada**.
- Limite de requisições em memória (por instância).
- Fase 9: o repositório Prisma de certificados **não foi executado**; veja [`CERTIFICATES.md`](CERTIFICATES.md#o-que-não-foi-verificado). Sem eventos de consulta nem reemissão.
- Fase 8: o adaptador do Inter (PIX) **nunca foi executado contra o Inter**; o repositório Prisma de pedidos **não foi executado**; veja [`PAYMENTS.md`](PAYMENTS.md#o-que-não-foi-verificado).
- Fase 7: o repositório Prisma das avaliações **não foi executado**; veja [`EXAMS.md`](EXAMS.md#o-que-não-foi-verificado). Não há sorteio de subconjunto do banco de questões.
- Fase 6: os repositórios Prisma do catálogo e do aprendizado **não foram executados**; veja [`COURSES.md`](COURSES.md#o-que-não-foi-verificado). Vídeo privado e armazenamento de arquivos **não estão integrados**: não há reprodução nem download.
- Fase 5: o Argon2 (pacote `argon2`) e os repositórios Prisma de autenticação **não foram executados**; veja [`AUTHENTICATION.md`](AUTHENTICATION.md#o-que-não-foi-verificado). As funções SQL de autenticação foram testadas num PostgreSQL real.
- Fase 11: os repositórios Prisma do painel **não foram executados**; veja [`ADMIN.md`](ADMIN.md#o-que-não-foi-verificado). Um serviço publicado pelo painel passa a ser aceito no campo `service` do formulário de contato (a API consulta `company_services`).
