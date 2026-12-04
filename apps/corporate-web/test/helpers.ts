import { mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from '../src/build.ts';
import type { SiteConfig } from '../src/config.ts';
import { loadContent, parseContent, type SiteContent } from '../src/content.ts';

export const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const repoRoot = resolve(appRoot, '..', '..');

export const testConfig: SiteConfig = {
  siteUrl: 'https://exemplo.test',
  academyUrl: 'https://cursos.exemplo.test',
  apiUrl: 'https://api.exemplo.test',
  allowIndexing: true,
};

/** Dados FICTÍCIOS, só para testes. Não são conteúdo da ZinidTech. */
export function fixtureContent(overrides: { services?: unknown[] } = {}): SiteContent {
  return parseContent({
    site: {
      name: 'ZinidTech',
      tagline: 'Tecnologia, serviços e capacitação profissional',
      description: 'Descrição de teste da empresa para validar os metadados das páginas.',
      heroTitle: 'Título de teste',
      heroText: 'Texto de teste do destaque principal.',
      academy: { title: 'ZinidTech Academy', text: 'Texto de teste da Academy.', slogan: 'Slogan de teste.', cta: 'Conhecer cursos' },
      contact: { email: 'contato@exemplo.test', phone: '(00) 00000-0000', address: null },
      differentials: [{ title: 'Diferencial de teste', text: 'Texto do diferencial.' }],
    },
    about: {
      history: ['Parágrafo de história de teste.'],
      mission: 'Missão de teste.',
      vision: 'Visão de teste.',
      values: [{ title: 'Valor', text: 'Texto do valor.' }],
      areas: [{ name: 'Área de teste', text: null }],
    },
    services: {
      services: overrides.services ?? [
        {
          slug: 'servico-b',
          name: 'Serviço B',
          summary: 'Resumo do serviço B para testes.',
          description: ['Descrição B.'],
          benefits: ['Benefício B1'],
          applications: ['Aplicação B1'],
          status: 'published',
          order: 2,
        },
        {
          slug: 'servico-a',
          name: 'Serviço A',
          summary: 'Resumo do serviço A para testes.',
          description: ['Descrição A.'],
          benefits: [],
          applications: [],
          status: 'published',
          order: 1,
        },
        {
          slug: 'rascunho-secreto',
          name: 'Rascunho Secreto',
          summary: 'Não pode aparecer em lugar nenhum.',
          description: ['Rascunho.'],
          benefits: [],
          applications: [],
          status: 'draft',
          order: 0,
        },
      ],
    },
    privacy: { updatedAt: '2026-01-01', sections: [{ title: 'Seção de teste', paragraphs: ['Texto de teste.'] }] },
  });
}

export async function seedContent(): Promise<SiteContent> {
  return loadContent(join(appRoot, 'content'));
}

export interface Built {
  dir: string;
  files: string[];
  read: (file: string) => Promise<string>;
  cleanup: () => Promise<void>;
}

export async function buildTo(content: SiteContent, cfg: SiteConfig = testConfig): Promise<Built> {
  const base = join(appRoot, 'dist-test');
  await mkdir(base, { recursive: true });
  const dir = await mkdtemp(join(base, 'run-'));
  const { files } = await buildSite(cfg, content, { appRoot, repoRoot, outDir: dir });
  return {
    dir,
    files,
    read: (file) => readFile(join(dir, file), 'utf8'),
    cleanup: () => rm(dir, { recursive: true, force: true }),
  };
}

export async function listHtml(dir: string, sub = ''): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(join(dir, sub), { withFileTypes: true })) {
    const rel = join(sub, entry.name);
    if (entry.isDirectory()) out.push(...(await listHtml(dir, rel)));
    else if (entry.name.endsWith('.html')) out.push(rel);
  }
  return out.sort();
}
