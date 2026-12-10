# Arquitetura do ecossistema ZinidTech

## 1. Visão geral

Três aplicações independentes (execução e implantação separadas) que compartilham um único backend:

```
 zinidtech.com.br          cursos.zinidtech.com.br
 (corporate-web)           (academy-web)
        \                        /
         \  HTTPS / JSON        /
          v                    v
        api.zinidtech.com.br  (backend)
                |
          PostgreSQL (Prisma)
                |
   gateways de pagamento · SMTP · armazenamento de arquivos/vídeo
```

- **corporate-web**: site institucional estático pré-renderizado (serviços, sobre, contato, SEO), gerado por script TypeScript, sem framework no navegador.
- **academy-web**: site público da Academy, área do aluno e painel administrativo.
- **backend**: API REST versionada (`/api/v1`), única fonte de verdade para regras de negócio.

Certificados: o PDF e o QR Code são gerados no próprio backend, sem dependências (`modules/certificates`); a emissão é uma função SQL atômica.

Regra central: toda decisão sensível (liberação de acesso, correção de provas, emissão de certificados, validação de webhooks) acontece **somente no backend**.

## 2. Estratégia de marcas

- **ZinidTech** (marca principal): empresa de tecnologia abrangente (sistemas, APIs, consultoria, infraestrutura, redes, telecom, segurança, suporte, soluções empresariais e capacitação). Não é apresentada apenas como escola.
- **ZinidTech Academy** (submarca educacional): unidade de capacitação profissional em tecnologia. Identidade própria que preserva o símbolo e as cores da marca principal. Slogan sugerido: "Aprenda tecnologia. Desenvolva seu futuro."
- **Futuras submarcas:** o modelo de dados e o frontend não devem assumir que existem só duas marcas. Configurações de marca (nome, cores, domínio) ficam em dados/configuração, não espalhadas pelo código.
- Serviços exibidos no site institucional vêm do cadastro (`company_services`); nada é apresentado como disponível sem ter sido cadastrado e publicado pela administração.

## 3. Domínios

| Domínio | Uso | Observação |
|---|---|---|
| zinidtech.com.br | Site institucional | domínio principal |
| www.zinidtech.com.br | Redireciona para o principal | redirect 301 |
| cursos.zinidtech.com.br | Academy | inclui `/validar/CODIGO` |
| api.zinidtech.com.br | API | CORS restrito às origens acima |
| docs.zinidtech.com.br | Documentação técnica | opcional, se publicada |

Nenhum domínio é assumido como registrado ou configurado. DNS, SSL e hospedagem estão em `DEPLOYMENT.md`. As URLs vêm de variáveis de ambiente, para funcionar em local, homologação e produção.

## 4. Tecnologias

- **Backend:** Node.js, TypeScript, Express, PostgreSQL, Prisma, JWT, Zod, Swagger/OpenAPI, Docker. Segurança: Argon2id, refresh tokens com rotação, RBAC, Helmet, CORS, rate limiting.
- **Site institucional:** HTML estático gerado por TypeScript (Node 22.18 ou superior, sem dependências de execução), CSS próprio sobre os tokens da marca.
- **Academy:** TypeScript sem dependências de execução, estática (decisão da Fase 10 no lugar de React/Vite/Tailwind; ver `ACADEMY-WEB.md`).
- **Monorepo:** npm workspaces (`apps/*`, `packages/*`).
- **Infra local:** Docker Compose (PostgreSQL, Mailpit).

## 5. Estrutura do monorepositório

```
zinidtech/
├── apps/ (backend, corporate-web, academy-web)
├── packages/ (shared-types, shared-config, ui)
├── assets/branding/ (zinidtech, academy)
├── docs/
├── docker-compose.yml  .env.example  .gitignore  README.md  package.json
```

Cada app terá seu próprio `package.json`, Dockerfile e ciclo de build/deploy. Os pacotes compartilhados contêm só código reutilizável (tipos, configuração, UI), sem regras de negócio.

## 6. Decisões e pontos em aberto

Decisões tomadas na Fase 1:
- Um único banco PostgreSQL, com separação lógica entre dados institucionais e educacionais (ver `DATABASE.md`).
- API única com rotas por domínio e prefixo `/api/v1`.
- Monorepo com npm workspaces; sem ferramentas adicionais de orquestração por enquanto.

Decisão da Fase 3:
- O site institucional é estático pré-renderizado, e não uma aplicação React. Melhor SEO (metadados e dados estruturados no HTML entregue), carregamento mais rápido e testável sem instalar framework. O conteúdo editável pelo administrador poderá vir da API (rotas públicas `GET /api/v1/site/*` existem desde a Fase 4), no momento do build (com novo build quando o conteúdo mudar) ou no navegador; **o site ainda lê os JSON** e a escolha continua pendente.

Decisão da Fase 11:
- A administração (educacional e institucional, separadas no menu) fica dentro da Academy, em `/admin`, protegida por papel na interface e, de verdade, na API. Motivos e como separar depois em `ADMIN.md`.

Decisão da Fase 10:
- A Academy segue o mesmo formato do site institucional (TypeScript estático, sem framework), pelos mesmos motivos: testável e executável no ambiente de desenvolvimento. Os tokens da marca (`tokens.css`) são reaproveitados; o preset do Tailwind não é usado. Detalhes em `ACADEMY-WEB.md`.

A definir com o responsável pelo projeto (não assumidos):
- Gateway de pagamento prioritário (Asaas ou Mercado Pago).
- Provedor de hospedagem de vídeos privados e de armazenamento de arquivos.
- Provedor de e-mail transacional e de proteção anti-spam.
- Hospedagem de produção (VPS, PaaS ou outra).
- Dados empresariais e conta PJ para recebimentos.

## Backend (Fases 4 a 7)

Estrutura de `apps/backend`:

```
prisma/            schema.prisma e migrations SQL (fonte de verdade do banco)
src/http/          núcleo independente do Express: despacho de rotas, CORS, limite de taxa,
                   envelope de resposta, erros, paginação
src/modules/       contact, site, health, auth, users, catalog, learning, exams, orders, enrollments: rotas, regras e serviços
src/security/      JWT, tokens opacos, CPF (validação, cifragem, índice cego), política de senha, RBAC
scripts/           create-admin (criação do primeiro administrador)
src/infra/         ligações com o mundo externo: Prisma (repositórios), Argon2 e SMTP (Nodemailer)
src/ports.ts       interfaces que a lógica usa (repositórios, e-mail, saúde)
src/openapi.ts     especificação gerada da tabela de rotas (src/routes.ts)
src/app.ts         adaptador Express (helmet, JSON, Swagger UI); só traduz entrada e saída
src/server.ts      composição: config, Prisma, rotas, desligamento limpo
```

Decisões:

- **A lógica não depende do Express nem do Prisma.** O núcleo recebe uma requisição neutra e devolve uma resposta; o Express é um adaptador fino. Isso permitiu testar quase tudo sem servidor e sem banco (portas com implementações falsas nos testes).
- **Uma tabela de rotas** (`src/routes.ts`) alimenta o servidor e o OpenAPI; documentação e código não divergem.
- **CORS, limite de requisições, erros e formato de resposta** são implementados no núcleo, não espalhados em middlewares.
- **Configuração por variáveis de ambiente validadas com Zod** na inicialização; o processo recusa subir com configuração inválida e nunca imprime valores (senhas) na mensagem de erro.
- Logs em JSON sem dados pessoais.
- **Avaliações (Fase 7):** a correção (nota, aprovação, prazo) é feita por funções SQL atômicas, e o gabarito nunca sai do servidor para o aluno; a regra dos 80% reaproveita `computeProgress`; o embaralhamento é derivado do id da tentativa. Ver [`EXAMS.md`](EXAMS.md).
- **Catálogo e progresso (Fase 6):** o preço cobrado vem de uma única função (`effectivePrice`) e o percentual de progresso de outra (`computeProgress`, aritmética inteira); posição de módulos/aulas, reordenação e gravação de progresso são funções SQL atômicas. Vídeo e arquivos têm só a referência/metadados: o provedor privado ainda não foi escolhido. Ver [`COURSES.md`](COURSES.md).
- **Autenticação (Fase 5):** o núcleo recebe um `Authenticator` (porta) e aplica Bearer + papel por rota; o token de acesso é validado **e** a sessão consultada no banco, e o papel vem do banco, não do token. As operações que precisam ser atômicas (rotação de refresh token com detecção de reuso, uso único de tokens de e-mail, bloqueio de conta) são funções PL/pgSQL, testadas num PostgreSQL real, chamadas pelo Prisma via `$queryRaw`. Ver [`AUTHENTICATION.md`](AUTHENTICATION.md).
- Node executa o TypeScript diretamente (Node 22.18+), como no site institucional; não há etapa de compilação. A imagem Docker segue o mesmo caminho.
