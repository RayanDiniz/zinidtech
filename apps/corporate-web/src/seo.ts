import { escapeHtml } from './html.ts';
import { abs, type Ctx, type Page } from './layout.ts';

/** Páginas que entram no sitemap: indexáveis e não marcadas com noindex. */
export function indexablePages(ctx: Ctx, pages: Page[]): Page[] {
  if (!ctx.cfg.allowIndexing) return [];
  return pages.filter((p) => p.meta.noindex !== true && p.meta.noCanonical !== true);
}

export function sitemapXml(ctx: Ctx, pages: Page[]): string {
  const urls = indexablePages(ctx, pages)
    .map((p) => `  <url><loc>${escapeHtml(abs(ctx.cfg, p.meta.path))}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(ctx: Ctx): string {
  if (!ctx.cfg.allowIndexing) return 'User-agent: *\nDisallow: /\n';
  return `User-agent: *\nAllow: /\n\nSitemap: ${abs(ctx.cfg, '/sitemap.xml')}\n`;
}
