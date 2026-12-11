# Arquitetura da ZinidTech

## 1. Companhia e produtos

A ZinidTech é a marca principal. Cada produto tem marca derivada ("ZinidTech + nome"), repositório, endereço, API e banco próprios, e recebe da companhia só a marca e as diretrizes.

| Frente | Repositório | Endereço (sugerido) | API | Banco | Estado |
|---|---|---|---|---|---|
| Site institucional | `zinidtech` (este) | `zinidtech.com.br` | `zinidtech.com.br/api` | institucional | Site pronto; API com núcleo testado |
| ZinidTech Academy | `zinidtech-academy` | endereço da Academy | `/api` no endereço dela | da Academy | Em desenvolvimento, não implantada |
| ZinidTech ISP | `zinidtech-isp` (a criar) | `isp.zinidtech.com.br` | `/api` no endereço dele | próprio | Planejado |

Regras: [um repositório por produto](../decisions/0001-um-repositorio-por-produto.md), [Academy separada](../decisions/0002-separacao-da-academy.md), [API no mesmo endereço de cada plataforma](../decisions/0003-api-no-mesmo-endereco.md), [branch principal `main`](../decisions/0004-branch-principal-main.md).

Nenhum produto compartilha código em execução, banco, segredos ou dados de clientes com outro. Integração entre produtos (login único, assinaturas) só entra quando houver um caso real.

## 2. Este repositório

```
zinidtech/
├── apps/
│   ├── corporate-web/     site institucional estático (TypeScript, sem framework no navegador)
│   └── corporate-api/     API institucional em /api (Express, Prisma, PostgreSQL)
├── assets/branding/       logotipos ZinidTech e Academy, padrão de trilhas, scripts geradores (origem oficial)
├── packages/ui/           design tokens (origem oficial; produtos usam cópia versionada)
├── deploy/                exemplo de proxy (Caddy)
├── docs/                  documentação corporativa e técnica; decisions/ com os ADRs
└── docker-compose.yml     PostgreSQL institucional e Mailpit para desenvolvimento
```

Os logotipos da Academy continuam aqui porque o manual da marca cobre a companhia e as submarcas. O repositório da Academy guarda uma cópia dos arquivos prontos.

## 3. Fluxo de uma requisição

```
navegador ── https://zinidtech.com.br ──► proxy (Caddy/Nginx, HTTPS)
                                           ├── /api/*  ──► corporate-api ──► PostgreSQL institucional
                                           └── resto   ──► arquivos estáticos (corporate-web/dist)
```

O site chama `/api/v1/...` com caminho relativo. Em desenvolvimento, `npm run corporate:serve` faz o mesmo repasse para a API local.

## 4. Site institucional

Estático pré-renderizado: um script TypeScript gera o HTML em `dist/` (SEO completo, carregamento rápido, testável sem framework). O conteúdo vem de `content/*.json`. As rotas `GET /api/v1/site/*` já existem, mas religar o site a elas depende de decidir entre ler a API no build ou no navegador.

## 5. API institucional

```
prisma/            schema.prisma e migração SQL (fonte de verdade do banco)
src/http/          núcleo independente do Express: rotas, CORS, limite de taxa, envelope, erros, paginação
src/modules/       health, site (serviços e conteúdo), contact
src/infra/         Prisma (repositórios) e SMTP (Nodemailer)
src/ports.ts       interfaces que a lógica usa
src/openapi.ts     especificação gerada da tabela de rotas (src/routes.ts)
src/app.ts         adaptador Express (Helmet, JSON, Swagger UI); só traduz entrada e saída
src/server.ts      composição: config, Prisma, rotas, desligamento limpo
```

- A lógica não depende do Express nem do Prisma: o núcleo recebe uma requisição neutra e devolve uma resposta. Quase tudo é testado sem servidor e sem banco.
- Uma tabela de rotas alimenta o servidor e o OpenAPI.
- Configuração validada com Zod na inicialização; o processo recusa subir com configuração inválida e nunca imprime valores.
- Logs em JSON sem dados pessoais.
- Node executa o TypeScript diretamente (Node 22.18+); não há etapa de compilação.

## 6. Pontos em aberto

- Domínio da Academy (`cursos.` ou `academy.`), decidido no repositório dela.
- Hospedagem de produção e provedor de e-mail transacional.
- Provedor de captcha do formulário.
- Painel para cadastrar serviços e ler mensagens de contato do site (hoje só pelo banco).
- Textos da empresa (história, missão, visão, valores, serviços, contatos, Política de Privacidade).
