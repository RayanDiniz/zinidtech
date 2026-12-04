export interface SiteConfig {
  /** Origem pública do site, sem barra final. Ex.: https://zinidtech.com.br */
  siteUrl: string;
  /** Origem da ZinidTech Academy. */
  academyUrl: string;
  /** Origem da API (usada pelo formulário de contato). */
  apiUrl: string;
  /** Se falso, as páginas saem com noindex e o robots.txt bloqueia tudo. */
  allowIndexing: boolean;
}

export const PRODUCTION_SITE_URL = 'https://zinidtech.com.br';

function origin(name: string, value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} inválida: "${value}" (use uma URL completa, como https://exemplo.com.br)`);
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error(`${name} deve começar com http:// ou https://`);
  }
  return url.origin;
}

/**
 * Lê a configuração do ambiente. Variáveis (as mesmas do .env.example):
 * CORPORATE_URL, ACADEMY_URL, API_URL, ALLOW_INDEXING.
 * Sem variáveis, usa os domínios de produção planejados.
 * A indexação só é liberada por padrão quando o site é o domínio de produção,
 * para que ambientes de teste não apareçam em buscadores.
 */
export function configFromEnv(env: Record<string, string | undefined> = process.env): SiteConfig {
  const siteUrl = origin('CORPORATE_URL', env.CORPORATE_URL || PRODUCTION_SITE_URL);
  const academyUrl = origin('ACADEMY_URL', env.ACADEMY_URL || 'https://cursos.zinidtech.com.br');
  const apiUrl = origin('API_URL', env.API_URL || 'https://api.zinidtech.com.br');

  const flag = env.ALLOW_INDEXING?.trim().toLowerCase();
  if (flag !== undefined && flag !== '' && flag !== 'true' && flag !== 'false') {
    throw new Error('ALLOW_INDEXING deve ser "true" ou "false"');
  }
  const allowIndexing = flag ? flag === 'true' : siteUrl === PRODUCTION_SITE_URL;

  return { siteUrl, academyUrl, apiUrl, allowIndexing };
}
