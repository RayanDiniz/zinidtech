import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import type { SiteConfig } from './config.ts';
import type { SiteContent } from './content.ts';
import { renderDocument, type Ctx, type ImageSize } from './layout.ts';
import { buildPages } from './pages.ts';
import { robotsTxt, sitemapXml } from './seo.ts';

export interface BuildPaths {
  /** Raiz do app (apps/corporate-web). */
  appRoot: string;
  /** Raiz do monorepo (para assets/branding e packages/ui). */
  repoRoot: string;
  /** Pasta de saída; precisa ficar dentro do app. */
  outDir: string;
}

export interface BuildResult {
  files: string[];
}

/** Lê largura e altura do viewBox de um SVG, para evitar salto de layout. */
async function svgSize(file: string): Promise<ImageSize> {
  const text = await readFile(file, 'utf8');
  const m = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(text);
  if (!m) throw new Error(`viewBox não encontrado em ${file}`);
  return { width: Math.round(Number(m[1])), height: Math.round(Number(m[2])) };
}

async function write(outDir: string, file: string, data: string): Promise<void> {
  const target = join(outDir, file);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, data, 'utf8');
}

/** Lista todos os arquivos que existem de fato na pasta de saída (caminhos com "/"). */
async function listFiles(root: string, sub = ''): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(join(root, sub), { withFileTypes: true })) {
    const rel = sub === '' ? entry.name : `${sub}/${entry.name}`;
    if (entry.isDirectory()) out.push(...(await listFiles(root, rel)));
    else out.push(rel);
  }
  return out;
}

const BRAND_FILES = [
  ['zinidtech/logo-horizontal-dark.svg', 'brand/logo-horizontal-dark.svg'],
  ['zinidtech/logo-compact-dark.svg', 'brand/logo-compact-dark.svg'],
  ['zinidtech/png/logo-compact-dark.png', 'brand/logo-compact-dark.png'],
  ['zinidtech/pattern-traces.svg', 'brand/pattern-traces.svg'],
  ['academy/logo-academy-horizontal-dark.svg', 'brand/logo-academy-horizontal-dark.svg'],
  ['zinidtech/favicon.svg', 'favicon.svg'],
  ['zinidtech/favicon.ico', 'favicon.ico'],
  ['zinidtech/png/apple-touch-icon.png', 'apple-touch-icon.png'],
] as const;

export async function buildSite(cfg: SiteConfig, content: SiteContent, paths: BuildPaths): Promise<BuildResult> {
  const appRoot = resolve(paths.appRoot);
  const repoRoot = resolve(paths.repoRoot);
  const outDir = resolve(paths.outDir);
  if (outDir === appRoot || !outDir.startsWith(appRoot + sep)) {
    throw new Error(`A pasta de saída precisa ficar dentro de ${appRoot}`);
  }
  const brandDir = join(repoRoot, 'assets', 'branding');

  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  // CSS: tokens da marca + estilos do site
  const tokens = await readFile(join(repoRoot, 'packages', 'ui', 'tokens', 'tokens.css'), 'utf8');
  const site = await readFile(join(appRoot, 'public', 'css', 'site.css'), 'utf8');
  const css = `${tokens}\n${site}`;
  const cssVersion = createHash('sha256').update(css).digest('hex').slice(0, 8);

  const ctx: Ctx = {
    cfg,
    content,
    year: new Date().getFullYear(),
    cssVersion,
    brand: {
      zinidtech: await svgSize(join(brandDir, 'zinidtech', 'logo-horizontal-dark.svg')),
      academy: await svgSize(join(brandDir, 'academy', 'logo-academy-horizontal-dark.svg')),
    },
  };

  // arquivos estáticos do app (fontes, js, imagem de compartilhamento), sem o css-fonte
  await cp(join(appRoot, 'public'), outDir, {
    recursive: true,
    filter: (src) => relative(join(appRoot, 'public'), src) !== join('css', 'site.css'),
  });
  await write(outDir, 'css/site.css', css);

  for (const [from, to] of BRAND_FILES) {
    const target = join(outDir, to);
    await mkdir(dirname(target), { recursive: true });
    await cp(join(brandDir, from), target);
  }

  const pages = buildPages(ctx);
  for (const page of pages) {
    await write(outDir, page.file, renderDocument(ctx, page));
  }
  await write(outDir, 'sitemap.xml', sitemapXml(ctx, pages));
  await write(outDir, 'robots.txt', robotsTxt(ctx));

  return { files: (await listFiles(outDir)).sort() };
}
