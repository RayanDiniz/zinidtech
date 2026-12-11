# apps/corporate-web

Site institucional da ZinidTech (`zinidtech.com.br`). **Fase 3.**

É um site **estático pré-renderizado**: um script em TypeScript gera páginas HTML prontas em `dist/`. Sem framework no navegador (só um pequeno JS no formulário de contato), o que dá carregamento rápido e SEO completo no HTML entregue. Não há dependências de execução.

> Decisão da Fase 3: foi escolhido este formato em vez de React/Vite (ver `docs/site/ARCHITECTURE.md`).

## Páginas

| URL | Conteúdo |
|---|---|
| `/` | Apresentação, serviços em destaque, diferenciais, chamada da Academy e contato |
| `/servicos/` | Lista de serviços publicados |
| `/servicos/<slug>/` | Uma página por serviço publicado: descrição, benefícios, aplicações e solicitação de orçamento |
| `/sobre/` | Posicionamento, história, missão, visão, valores e áreas de atuação |
| `/contato/` | Formulário de contato |
| `/privacidade/` | Política de Privacidade |
| `404.html` | Página de erro |

A chamada da Academy na página inicial usa o texto pedido ("Conheça a ZinidTech Academy e desenvolva suas habilidades em tecnologia.") e o botão **Conhecer cursos**, que aponta para `ACADEMY_URL`.

## Comandos

Requer Node.js 22.18 ou superior (executa TypeScript diretamente).

```bash
cd apps/corporate-web
npm install            # só instala as ferramentas de desenvolvimento (typescript, @types/node)
npm run build          # gera dist/
npm run serve          # pré-visualização em http://127.0.0.1:4173, com /api repassado para a API local (PORT, SERVE_DIR e API_DEV_URL opcionais)
npm test               # testes (node:test), 51 casos
npm run typecheck      # tsc --noEmit
```

O build lê o `.env` da raiz do monorepositório, se existir.

## Configuração

| Variável | Padrão | Função |
|---|---|---|
| `CORPORATE_URL` | `https://zinidtech.com.br` | Endereço público do site (canonical, Open Graph, sitemap) |
| `ACADEMY_URL` | `https://cursos.zinidtech.com.br` | Destino dos links para a Academy |
| `ALLOW_INDEXING` | `true` só se `CORPORATE_URL` for o domínio de produção | Quando falso, páginas saem com `noindex` e o `robots.txt` bloqueia tudo |

Assim, ambientes de teste e homologação não aparecem em buscadores por engano.

## Conteúdo

Vem de `content/*.json` (ver [`content/README.md`](content/README.md)), no formato das futuras tabelas `company_services` e `company_settings`. A API institucional (`apps/corporate-api`) já expõe os serviços publicados e o conteúdo público, mas o site **ainda lê estes JSON**; religá-lo à API depende de decidir entre ler no build ou no navegador.

- Só serviços com `"status": "published"` geram página, aparecem em listas e no sitemap. Rascunhos nunca saem.
- Seções sem conteúdo não aparecem. Páginas sem conteúdo próprio ficam `noindex` e fora do sitemap.
- **Os arquivos começam vazios**: os textos da empresa (história, missão, visão, valores, diferenciais, contatos, serviços e política de privacidade) precisam ser fornecidos pela ZinidTech. Nenhum foi inventado.

## SEO

Títulos e descrições por página, URLs amigáveis com barra final, `canonical`, Open Graph e Twitter Card (imagem 1200x630 em `public/og-default.png`), dados estruturados JSON-LD (Organization, WebSite, Service, BreadcrumbList), `sitemap.xml`, `robots.txt`, `lang="pt-BR"`, fontes Inter próprias (subconjunto latino, licença OFL em `public/fonts/Inter-LICENSE.txt`) e CSS único com versão por conteúdo.

## Formulário de contato

Campos: nome, e-mail, telefone (com DDD), empresa (opcional), serviço de interesse, mensagem e consentimento.

- **Validação** em `public/js/validation.js`, módulo puro cujas regras a API (`apps/corporate-api`) repete no servidor; um teste da API compara os dois.
- **Anti-spam:** campo-armadilha (honeypot) invisível e carimbo de tempo de abertura (`startedAt`) enviado à API. Um provedor de captcha ainda não foi escolhido (`ANTISPAM_*` no `.env.example`).
- **Envio:** `POST /api/v1/contact` em JSON, no mesmo endereço do site (caminho relativo, sem CORS; ver `docs/decisions/0003-api-no-mesmo-endereco.md`). O contrato está em [`docs/site/API.md`](../../docs/site/API.md). O envio de e-mails é responsabilidade da API.
- O formulário nunca mostra sucesso sem resposta positiva da API, nem exibe detalhes técnicos de erro ao visitante.

## Limitações atuais

- **O formulário foi testado no Chrome chegando à API pelo próprio endereço do site** (repasse de `/api` do `npm run serve`, núcleo real da API, repositórios em memória), mas ainda não contra a API com Express e PostgreSQL reais. Sem a API no ar, o envio mostra "Não foi possível enviar sua mensagem agora". Atenção: a API só aceita o serviço `geral` ou serviços publicados na tabela `company_services`; serviços que existem só nos JSON do site recebem erro 422 até serem cadastrados no banco.
- A página de Política de Privacidade está vazia; o formulário já exige consentimento e aponta para ela. O texto precisa ser fornecido.
- Fontes em WOFF (o ambiente de desenvolvimento não tinha o compressor de WOFF2).
- Telefones de fora do Brasil não são aceitos no formulário nesta versão.
- Responsividade verificada no Chromium (320, 360, 390, 768 e 1280 px). Não foram feitos testes em Safari, Firefox ou aparelhos reais, nem medição de desempenho (Lighthouse) ou validação dos dados estruturados em ferramentas externas.

## Estrutura

```
content/      textos e serviços (JSON)
public/       CSS, JS do navegador, fontes, imagem de compartilhamento
scripts/      servidor de pré-visualização e geração da imagem og
src/          gerador (html seguro, conteúdo, layout, páginas, SEO, build)
test/         testes
```

Todo texto vindo do conteúdo é escapado (`src/html.ts`); só HTML escrito no próprio código é inserido sem escape.
