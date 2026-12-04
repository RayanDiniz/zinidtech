# Modelagem inicial do banco de dados

PostgreSQL com Prisma. **Este documento é o plano da Fase 1**: o schema Prisma e as migrations serão criados na Fase 4 e refinados nas fases seguintes.

## Separação lógica

Um único banco, dois grupos de entidades, para facilitar evolução e eventual separação futura:

| Grupo | Entidades |
|---|---|
| Institucional | `company_services`, `company_settings`, `contact_messages` |
| Identidade e acesso | `users`, `user_sessions`, `roles`, `permissions` |
| Educacional | `instructors`, `categories`, `courses`, `course_modules`, `lessons`, `lesson_attachments`, `enrollments`, `lesson_progress`, `exams`, `exam_questions`, `exam_options`, `exam_attempts`, `exam_answers`, `certificates`, `certificate_events` |
| Comercial | `orders`, `order_items`, `payments`, `payment_webhook_events` |
| Transversal | `audit_logs` |

## Relacionamentos principais

- `users` 1—N `user_sessions` (refresh tokens guardados como hash, com rotação).
- `roles` N—N `permissions`; `users` possuem um papel: SUPER_ADMIN, ADMIN, INSTRUCTOR ou STUDENT.
- `instructors` pode se vincular a `users`; `courses` pertencem a uma `categories` e a um instrutor.
- `courses` 1—N `course_modules` 1—N `lessons` 1—N `lesson_attachments`.
- `enrollments` liga `users` a `courses` (uma matrícula ativa por usuário e curso), com modalidade vitalícia ou temporária, data de início e de expiração, e origem (pagamento ou liberação administrativa).
- `lesson_progress` liga `enrollments` a `lessons` (iniciada, concluída). O percentual é calculado no backend.
- `exams` 1—N `exam_questions` 1—N `exam_options`; `exam_attempts` 1—N `exam_answers`.
- `orders` 1—N `order_items`; `payments` pertence a um pedido; `payment_webhook_events` registra cada evento recebido.
- `certificates` referencia a matrícula e a tentativa aprovada; `certificate_events` registra emissão, revogação e consultas relevantes.
- `audit_logs` registra quem fez o quê (liberações administrativas, revogações, alterações de configuração).

## Constraints e índices previstos

- Únicos: `users.email`, `users.cpf` (armazenado de forma protegida), `certificates.code`, `categories.slug`, `courses.slug`, `company_services.slug`.
- Única matrícula ativa por (`user_id`, `course_id`).
- Idempotência de webhooks: único (`provider`, `provider_event_id`) em `payment_webhook_events`.
- Único por (`enrollment_id`, `lesson_id`) em `lesson_progress`.
- Índices em chaves estrangeiras e em campos de consulta frequente (status de pagamento, data de expiração da matrícula, código de certificado).
- Valores monetários em centavos (inteiro), nunca em ponto flutuante.
- Notas de 0 a 10 com restrição de faixa; limite de tentativas configurável por avaliação.

## Dados pessoais (LGPD)

- CPF: validado no cadastro, nunca exposto em respostas públicas nem na validação de certificados; armazenamento com proteção adicional (definida na Fase 5).
- E-mail e CPF nunca aparecem em `certificates` públicos.
- Política de retenção e exclusão será documentada na Fase 12.
