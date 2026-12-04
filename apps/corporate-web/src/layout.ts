import type { SiteConfig } from './config.ts';
import type { SiteContent } from './content.ts';
import { html, jsonLdScript, raw, type Html } from './html.ts';

export interface ImageSize {
  width: number;
  height: number;
}

export interface Ctx {
  cfg: SiteConfig;
  content: SiteContent;
  brand: { zinidtech: ImageSize; academy: ImageSize };
  year: number;
  /** Sufixo de versão do CSS, para invalidar cache quando o arquivo muda. */
  cssVersion: string;
}

export type NavKey = 'home' | 'services' | 'about' | 'contact';

export interface PageMeta {
  /** Caminho público com barra inicial e final, ex.: /servicos/ */
  path: string;
  title: string;
  description: string;
  /** Página fina ou sem conteúdo indexável: noindex e fora do sitemap. */
  noindex?: boolean;
  /** Sem <link rel="canonical"> (ex.: página 404). */
  noCanonical?: boolean;
  jsonLd?: unknown[];
  ogType?: 'website' | 'article';
  /** Scripts de módulo carregados só nesta página. */
  scripts?: string[];
}

export interface Page {
  /** Arquivo de saída relativo à pasta dist. */
  file: string;
  meta: PageMeta;
  main: Html;
  nav?: NavKey;
}

export const abs = (cfg: SiteConfig, path: string): string => `${cfg.siteUrl}${path}`;

const NAV: { key: NavKey; label: string; href: string }[] = [
  { key: 'home', label: 'Início', href: '/' },
  { key: 'services', label: 'Serviços', href: '/servicos/' },
  { key: 'about', label: 'Sobre', href: '/sobre/' },
  { key: 'contact', label: 'Contato', href: '/contato/' },
];

function documentTitle(ctx: Ctx, meta: PageMeta): string {
  const { name, tagline } = ctx.content.site;
  return meta.path === '/' ? `${name} | ${tagline}` : `${meta.title} | ${name}`;
}

function head(ctx: Ctx, meta: PageMeta): Html {
  const { cfg, content } = ctx;
  const title = documentTitle(ctx, meta);
  const url = abs(cfg, meta.path);
  const noindex = meta.noindex === true || !cfg.allowIndexing;
  const image = abs(cfg, '/og-default.png');
  return html`<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${meta.description}">
${meta.noCanonical ? '' : html`<link rel="canonical" href="${url}">`}
${noindex ? raw('<meta name="robots" content="noindex, follow">') : ''}
<meta name="theme-color" content="#101114">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="${meta.ogType ?? 'website'}">
<meta property="og:site_name" content="${content.site.name}">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${meta.description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${content.site.name}: ${content.site.tagline}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${meta.description}">
<meta name="twitter:image" content="${image}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/Inter-Regular.woff" as="font" type="font/woff" crossorigin>
<link rel="preload" href="/fonts/Inter-Bold.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="/css/site.css?v=${ctx.cssVersion}">
${(meta.jsonLd ?? []).map((d) => jsonLdScript(d))}
</head>`;
}

function header(ctx: Ctx, current: NavKey | undefined): Html {
  const { zinidtech } = ctx.brand;
  return html`<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/"><img src="/brand/logo-horizontal-dark.svg" alt="ZinidTech, página inicial" width="${zinidtech.width}" height="${zinidtech.height}"></a>
    <nav aria-label="Principal">
      <ul class="nav">
        ${NAV.map(
          (item) =>
            html`<li><a href="${item.href}"${item.key === current ? raw(' aria-current="page"') : ''}>${item.label}</a></li>`,
        )}
        <li><a class="nav-academy" href="${ctx.cfg.academyUrl}">Academy</a></li>
      </ul>
    </nav>
  </div>
</header>`;
}

function footer(ctx: Ctx): Html {
  const { site } = ctx.content;
  const c = site.contact;
  const hasContact = c.email !== null || c.phone !== null || c.address !== null;
  return html`<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <p class="footer-title">${site.name}</p>
      <p class="muted">${site.description}</p>
    </div>
    <nav aria-label="Rodapé">
      <p class="footer-title">Navegação</p>
      <ul class="footer-list">
        ${NAV.map((item) => html`<li><a href="${item.href}">${item.label}</a></li>`)}
        <li><a href="${ctx.cfg.academyUrl}">${site.academy.title}</a></li>
        <li><a href="/privacidade/">Política de Privacidade</a></li>
      </ul>
    </nav>
    ${hasContact
      ? html`<div>
      <p class="footer-title">Contato</p>
      <ul class="footer-list">
        ${c.email ? html`<li><a href="mailto:${c.email}">${c.email}</a></li>` : ''}
        ${c.phone ? html`<li>${c.phone}</li>` : ''}
        ${c.address ? html`<li>${c.address}</li>` : ''}
      </ul>
    </div>`
      : ''}
  </div>
  <div class="container footer-bottom">
    <p class="muted">© ${ctx.year} ${site.name}. Todos os direitos reservados.</p>
  </div>
</footer>`;
}

export function renderDocument(ctx: Ctx, page: Page): string {
  const scripts = (page.meta.scripts ?? []).map((src) => html`<script type="module" src="${src}"></script>`);
  const doc = html`<!doctype html>
<html lang="pt-BR">
${head(ctx, page.meta)}
<body>
<a class="skip-link" href="#conteudo">Ir para o conteúdo</a>
${header(ctx, page.nav)}
<main id="conteudo">
${page.main}
</main>
${footer(ctx)}
${scripts}
</body>
</html>
`;
  return doc.value;
}
