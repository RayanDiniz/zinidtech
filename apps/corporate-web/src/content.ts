import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Conteúdo do site. Na Fase 3 vem de arquivos JSON em content/. O formato
 * espelha as tabelas company_services e company_settings; com a API institucional a fonte
 * passa a ser a API, sem alterar as páginas.
 */
export class ContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContentError';
  }
}

export interface Service {
  slug: string;
  name: string;
  summary: string;
  description: string[];
  benefits: string[];
  applications: string[];
  order: number;
}

export interface TitledText {
  title: string;
  text: string;
}

export interface SiteInfo {
  name: string;
  tagline: string;
  description: string;
  heroTitle: string;
  heroText: string;
  academy: { title: string; text: string; slogan: string | null; cta: string };
  contact: { email: string | null; phone: string | null; address: string | null };
  differentials: TitledText[];
}

export interface AboutInfo {
  history: string[];
  mission: string | null;
  vision: string | null;
  values: TitledText[];
  areas: { name: string; text: string | null }[];
}

export interface PrivacyInfo {
  updatedAt: string | null;
  sections: { title: string; paragraphs: string[] }[];
}

export interface SiteContent {
  site: SiteInfo;
  about: AboutInfo;
  /** Somente serviços publicados, ordenados. Rascunhos nunca chegam às páginas. */
  services: Service[];
  privacy: PrivacyInfo;
}

type Obj = Record<string, unknown>;

function obj(v: unknown, path: string): Obj {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) {
    throw new ContentError(`${path}: esperado um objeto`);
  }
  return v as Obj;
}

function str(o: Obj, key: string, path: string, max = 2000): string {
  const v = o[key];
  if (typeof v !== 'string' || v.trim() === '') {
    throw new ContentError(`${path}.${key}: texto obrigatório`);
  }
  if (v.trim().length > max) throw new ContentError(`${path}.${key}: máximo de ${max} caracteres`);
  return v.trim();
}

function optStr(o: Obj, key: string, path: string, max = 2000): string | null {
  const v = o[key];
  if (v === undefined || v === null) return null;
  if (typeof v !== 'string') throw new ContentError(`${path}.${key}: esperado texto`);
  const t = v.trim();
  if (t === '') return null;
  if (t.length > max) throw new ContentError(`${path}.${key}: máximo de ${max} caracteres`);
  return t;
}

function list(o: Obj, key: string, path: string): unknown[] {
  const v = o[key];
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) throw new ContentError(`${path}.${key}: esperado uma lista`);
  return v;
}

function strList(o: Obj, key: string, path: string, max = 2000): string[] {
  return list(o, key, path).map((item, i) => {
    if (typeof item !== 'string' || item.trim() === '') {
      throw new ContentError(`${path}.${key}[${i}]: texto obrigatório`);
    }
    if (item.trim().length > max) throw new ContentError(`${path}.${key}[${i}]: máximo de ${max} caracteres`);
    return item.trim();
  });
}

function titledList(o: Obj, key: string, path: string): TitledText[] {
  return list(o, key, path).map((item, i) => {
    const p = `${path}.${key}[${i}]`;
    const e = obj(item, p);
    return { title: str(e, 'title', p, 120), text: str(e, 'text', p, 600) };
  });
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseService(item: unknown, i: number): { service: Service; published: boolean } {
  const path = `services[${i}]`;
  const o = obj(item, path);
  const slug = str(o, 'slug', path, 80);
  if (!SLUG.test(slug)) {
    throw new ContentError(`${path}.slug: use apenas letras minúsculas, números e hífens ("${slug}")`);
  }
  const status = o.status;
  if (status !== 'published' && status !== 'draft') {
    throw new ContentError(`${path}.status: use "published" ou "draft"`);
  }
  const order = o.order === undefined ? 0 : o.order;
  if (typeof order !== 'number' || !Number.isInteger(order)) {
    throw new ContentError(`${path}.order: esperado número inteiro`);
  }
  return {
    published: status === 'published',
    service: {
      slug,
      name: str(o, 'name', path, 120),
      summary: str(o, 'summary', path, 300),
      description: strList(o, 'description', path),
      benefits: strList(o, 'benefits', path, 300),
      applications: strList(o, 'applications', path, 300),
      order,
    },
  };
}

export function parseContent(input: { site: unknown; about: unknown; services: unknown; privacy: unknown }): SiteContent {
  const s = obj(input.site, 'site');
  const academy = obj(s.academy, 'site.academy');
  const contact = s.contact === undefined ? {} : obj(s.contact, 'site.contact');
  const site: SiteInfo = {
    name: str(s, 'name', 'site', 60),
    tagline: str(s, 'tagline', 'site', 120),
    description: str(s, 'description', 'site', 300),
    heroTitle: str(s, 'heroTitle', 'site', 120),
    heroText: str(s, 'heroText', 'site', 400),
    academy: {
      title: str(academy, 'title', 'site.academy', 80),
      text: str(academy, 'text', 'site.academy', 300),
      slogan: optStr(academy, 'slogan', 'site.academy', 120),
      cta: str(academy, 'cta', 'site.academy', 40),
    },
    contact: {
      email: optStr(contact, 'email', 'site.contact', 254),
      phone: optStr(contact, 'phone', 'site.contact', 40),
      address: optStr(contact, 'address', 'site.contact', 300),
    },
    differentials: titledList(s, 'differentials', 'site'),
  };

  const a = obj(input.about, 'about');
  const about: AboutInfo = {
    history: strList(a, 'history', 'about'),
    mission: optStr(a, 'mission', 'about'),
    vision: optStr(a, 'vision', 'about'),
    values: titledList(a, 'values', 'about'),
    areas: list(a, 'areas', 'about').map((item, i) => {
      const p = `about.areas[${i}]`;
      const e = obj(item, p);
      return { name: str(e, 'name', p, 120), text: optStr(e, 'text', p, 600) };
    }),
  };

  const sv = obj(input.services, 'services');
  const seen = new Set<string>();
  const services: Service[] = [];
  list(sv, 'services', 'services').forEach((item, i) => {
    const { service, published } = parseService(item, i);
    if (seen.has(service.slug)) throw new ContentError(`services[${i}].slug: "${service.slug}" já existe`);
    seen.add(service.slug);
    if (published) services.push(service);
  });
  services.sort((x, y) => x.order - y.order || x.name.localeCompare(y.name, 'pt-BR'));

  const p = obj(input.privacy, 'privacy');
  const privacy: PrivacyInfo = {
    updatedAt: optStr(p, 'updatedAt', 'privacy', 40),
    sections: list(p, 'sections', 'privacy').map((item, i) => {
      const path = `privacy.sections[${i}]`;
      const e = obj(item, path);
      return { title: str(e, 'title', path, 160), paragraphs: strList(e, 'paragraphs', path) };
    }),
  };

  return { site, about, services, privacy };
}

async function readJson(dir: string, file: string): Promise<unknown> {
  const text = await readFile(join(dir, file), 'utf8');
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new ContentError(`${file}: JSON inválido (${err instanceof Error ? err.message : String(err)})`);
  }
}

export async function loadContent(dir: string): Promise<SiteContent> {
  const [site, about, services, privacy] = await Promise.all([
    readJson(dir, 'site.json'),
    readJson(dir, 'about.json'),
    readJson(dir, 'services.json'),
    readJson(dir, 'privacy.json'),
  ]);
  return parseContent({ site, about, services, privacy });
}
