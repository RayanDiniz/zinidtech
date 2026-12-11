-- ZinidTech: migração inicial do banco INSTITUCIONAL (separado do banco da Academy).
-- Escrita à mão e validada em PostgreSQL 16 real (ver apps/corporate-api/test/db/).
-- Regras que o Prisma não expressa (CHECK, gatilhos) vivem aqui; o schema.prisma descreve tabelas e colunas.

-- ---------------------------------------------------------------------------
-- Tipos enumerados
-- ---------------------------------------------------------------------------
CREATE TYPE "publish_status" AS ENUM ('DRAFT', 'PUBLISHED');
CREATE TYPE "contact_status" AS ENUM ('NEW', 'READ', 'ANSWERED', 'SPAM');

-- ---------------------------------------------------------------------------
-- Função de apoio: atualiza updated_at em qualquer UPDATE
-- ---------------------------------------------------------------------------
CREATE FUNCTION "set_updated_at"() RETURNS trigger AS $$
BEGIN
  NEW."updated_at" = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ---------------------------------------------------------------------------
-- Serviços da empresa (página /servicos/ do site)
-- ---------------------------------------------------------------------------
CREATE TABLE "company_services" (
  "id"           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "slug"         text NOT NULL,
  "name"         text NOT NULL,
  "summary"      text NOT NULL,
  "description"  jsonb NOT NULL DEFAULT '[]',
  "benefits"     jsonb NOT NULL DEFAULT '[]',
  "applications" jsonb NOT NULL DEFAULT '[]',
  "status"       "publish_status" NOT NULL DEFAULT 'DRAFT',
  "sort_order"   integer NOT NULL DEFAULT 0,
  "created_at"   timestamptz NOT NULL DEFAULT now(),
  "updated_at"   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "company_services_slug_key" UNIQUE ("slug"),
  CONSTRAINT "company_services_slug_check" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND "slug" <> 'geral'),
  CONSTRAINT "company_services_summary_check" CHECK (char_length("summary") <= 300),
  CONSTRAINT "company_services_arrays_check" CHECK (
    jsonb_typeof("description") = 'array' AND jsonb_typeof("benefits") = 'array' AND jsonb_typeof("applications") = 'array'
  )
);
CREATE INDEX "company_services_status_sort_order_idx" ON "company_services"("status", "sort_order");

-- ---------------------------------------------------------------------------
-- Configurações e conteúdo público (chaves `public.*` saem em GET /api/v1/site/content)
-- ---------------------------------------------------------------------------
CREATE TABLE "company_settings" (
  "key"        text PRIMARY KEY,
  "value"      jsonb NOT NULL,
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "company_settings_key_check" CHECK ("key" ~ '^[a-z][a-z0-9_.]*$')
);

-- ---------------------------------------------------------------------------
-- Mensagens do formulário de contato
-- ---------------------------------------------------------------------------
CREATE TABLE "contact_messages" (
  "id"            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "name"          text NOT NULL,
  "email"         text NOT NULL,
  "phone"         text NOT NULL,
  "company"       text,
  -- Slug de um serviço ou "geral". Sem FK de propósito: o serviço pode ser despublicado depois.
  "service_slug"  text NOT NULL,
  "message"       text NOT NULL,
  "consent_at"    timestamptz NOT NULL,
  "status"        "contact_status" NOT NULL DEFAULT 'NEW',
  "email_sent_at" timestamptz,
  "created_at"    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "contact_messages_name_check" CHECK (char_length("name") BETWEEN 2 AND 120),
  CONSTRAINT "contact_messages_email_check" CHECK (char_length("email") <= 254),
  CONSTRAINT "contact_messages_company_check" CHECK ("company" IS NULL OR char_length("company") <= 120),
  CONSTRAINT "contact_messages_message_check" CHECK (char_length("message") BETWEEN 10 AND 2000),
  CONSTRAINT "contact_messages_service_slug_check" CHECK ("service_slug" = 'geral' OR "service_slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
CREATE INDEX "contact_messages_status_created_at_idx" ON "contact_messages"("status", "created_at" DESC);

-- ---------------------------------------------------------------------------
-- updated_at automático
-- ---------------------------------------------------------------------------
CREATE TRIGGER "company_services_set_updated_at" BEFORE UPDATE ON "company_services" FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();
CREATE TRIGGER "company_settings_set_updated_at" BEFORE UPDATE ON "company_settings" FOR EACH ROW EXECUTE FUNCTION "set_updated_at"();
