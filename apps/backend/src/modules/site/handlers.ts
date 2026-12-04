import { ok } from '../../http/envelope.ts';
import { notFound } from '../../http/errors.ts';
import { paginationMeta, parsePagination } from '../../http/pagination.ts';
import type { Route } from '../../http/types.ts';
import type { ServiceRepository, SettingsRepository } from '../../ports.ts';

const PUBLIC_CACHE = 'public, max-age=60';

export function siteRoutes(deps: { services: ServiceRepository; settings: SettingsRepository }): Route[] {
  return [
    {
      method: 'GET',
      path: '/api/v1/site/services',
      operationId: 'listSiteServices',
      cors: 'frontends',
      cacheControl: PUBLIC_CACHE,
      doc: {
        summary: 'Lista os serviços publicados da ZinidTech',
        description: 'Só aparecem serviços com status PUBLISHED. Rascunhos nunca são devolvidos.',
        tags: ['Site institucional'],
        parameters: [
          { name: 'page', in: 'query', description: 'Página (começa em 1)', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'pageSize', in: 'query', description: 'Itens por página (máximo 100)', required: false, schema: { type: 'integer', minimum: 1, maximum: 100, default: 50 } },
        ],
        responses: [
          { status: 200, description: 'Lista paginada (meta traz page, pageSize, total e totalPages)' },
          { status: 422, description: 'Parâmetros de paginação inválidos' },
        ],
      },
      handler: async (req) => {
        const p = parsePagination(req.query, { pageSize: 50 });
        const { items, total } = await deps.services.listPublished(p);
        return { body: ok(items, 'Serviços publicados', { ...paginationMeta(p, total) }) };
      },
    },
    {
      method: 'GET',
      path: '/api/v1/site/services/:slug',
      operationId: 'getSiteService',
      cors: 'frontends',
      cacheControl: PUBLIC_CACHE,
      doc: {
        summary: 'Detalha um serviço publicado',
        tags: ['Site institucional'],
        parameters: [{ name: 'slug', in: 'path', description: 'Identificador do serviço (slug)', required: true, schema: { type: 'string', pattern: '^[a-z0-9]+(-[a-z0-9]+)*$' } }],
        responses: [
          { status: 200, description: 'Serviço encontrado' },
          { status: 404, description: 'Serviço inexistente ou não publicado' },
        ],
      },
      handler: async (_req, ctx) => {
        const slug = ctx.params.slug ?? '';
        const service = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? await deps.services.findPublishedBySlug(slug) : null;
        if (service === null) throw notFound('Serviço não encontrado.');
        return { body: ok(service, 'Serviço encontrado') };
      },
    },
    {
      method: 'GET',
      path: '/api/v1/site/content',
      operationId: 'getSiteContent',
      cors: 'frontends',
      cacheControl: PUBLIC_CACHE,
      doc: {
        summary: 'Conteúdo institucional público (configurações `public.*`)',
        description: 'Objeto com as configurações cujas chaves começam com `public.` (o prefixo é removido). Vazio enquanto nada foi cadastrado.',
        tags: ['Site institucional'],
        responses: [{ status: 200, description: 'Conteúdo público (pode ser um objeto vazio)' }],
      },
      handler: async () => ({ body: ok(await deps.settings.listPublic(), 'Conteúdo institucional') }),
    },
  ];
}
