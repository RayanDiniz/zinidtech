# Banco de dados institucional

O site institucional tem um banco PostgreSQL próprio, com 3 tabelas. Ele não guarda nada da Academy: alunos, cursos, pedidos e certificados ficam no banco da Academy, em outro repositório e outro servidor de banco ou outro banco lógico.

Migração: `apps/corporate-api/prisma/migrations/20261211000000_init/migration.sql` (escrita à mão e testada em PostgreSQL 16 real). O `schema.prisma` descreve as mesmas tabelas para o Prisma Client; regras que o Prisma não expressa (CHECK, gatilhos) ficam só no SQL.

## Tabelas

| Tabela | Conteúdo | Regras garantidas pelo banco |
|---|---|---|
| `company_services` | Serviços da empresa exibidos no site | Slug em minúsculas com hífens, único, e nunca `geral`; resumo até 300 caracteres; `description`, `benefits` e `applications` sempre listas JSON; nasce como rascunho (`DRAFT`); `updated_at` automático |
| `company_settings` | Configurações e conteúdo público (chave → valor JSON). Chaves `public.*` saem em `GET /api/v1/site/content` | Chave em formato estável (`a-z`, dígitos, `_` e `.`); `updated_at` automático |
| `contact_messages` | Mensagens do formulário de contato | Mesmos limites do formulário (nome 2–120, e-mail até 254, empresa até 120, mensagem 10–2000); serviço `geral` ou slug válido, sem FK de propósito (o serviço pode ser despublicado depois); data do consentimento obrigatória; situação `NEW`, `READ`, `ANSWERED` ou `SPAM` |

## Dados pessoais (LGPD)

`contact_messages` guarda nome, e-mail, telefone e empresa de quem escreve, com a data em que a pessoa concordou em ser contatada. A política de retenção (por quanto tempo guardar e quando apagar) ainda precisa ser definida pela empresa e escrita na Política de Privacidade do site.

## Como foi testado

- `test/db/constraints.test.ts`: cria um banco temporário, aplica a migração e confere cada regra acima, além de garantir que só existem as 3 tabelas institucionais.
- `test/db/schema-parity.test.ts`: confere que o `schema.prisma` e o banco migrado têm as mesmas tabelas, colunas, nulabilidade, enums e índices.

## O que não foi verificado

`prisma validate`, `prisma generate`, `prisma migrate deploy` e as consultas reais do Prisma Client (o CLI e o client não estavam instalados no ambiente). Rode-os depois do `npm install`.
