import { ok } from '../../http/envelope.ts';
import type { ApiRequest, HandlerContext, Principal, Route } from '../../http/types.ts';
import { ADMIN_ROLES } from '../../security/rbac.ts';
import * as svc from './service.ts';
import type { Actor, AdminDeps } from './service.ts';

const actor = (req: ApiRequest, ctx: HandlerContext): Actor => ({ userId: (ctx.principal as Principal).userId, ip: req.ip });
const COMMON = [{ status: 401, description: 'Não autenticado' }, { status: 403, description: 'Papel sem permissão (ADMIN ou SUPER_ADMIN)' }];
const BODY = [{ status: 400, description: 'Corpo não é um objeto JSON válido' }, { status: 415, description: 'Content-Type diferente de application/json' }, { status: 422, description: 'Dados inválidos (meta.errors por campo)' }];
const q = (name: string, description: string, schema: Record<string, unknown> = { type: 'string' }) => ({ name, in: 'query' as const, description, required: false, schema });
const PAGE = [q('page', 'Página', { type: 'integer' }), q('pageSize', 'Itens por página', { type: 'integer' })];
const idParam = (what: string) => ({ name: 'id', in: 'path' as const, description: `UUID d${what}`, required: true, schema: { type: 'string', format: 'uuid' } });

const SERVICE_PROPS = {
  name: { type: 'string', minLength: 2, maxLength: 120 },
  summary: { type: 'string', minLength: 10, maxLength: 300 },
  description: { type: 'array', maxItems: 20, items: { type: 'string', maxLength: 2000 }, description: 'Parágrafos' },
  benefits: { type: 'array', maxItems: 20, items: { type: 'string', maxLength: 300 } },
  applications: { type: 'array', maxItems: 20, items: { type: 'string', maxLength: 300 } },
  status: { type: 'string', enum: ['DRAFT', 'PUBLISHED'] },
  sortOrder: { type: 'integer', minimum: 0, maximum: 10000 },
};

/** Painel (métricas, relatórios, auditoria) e administração do conteúdo institucional da ZinidTech. */
export function adminRoutes(deps: AdminDeps): Route[] {
  const base = { cors: 'frontends' as const, auth: { roles: ADMIN_ROLES } };
  const P = '/api/v1/admin';
  const PAINEL = ['Painel administrativo'];
  const SITE = ['Conteúdo institucional (administração)'];
  return [
    {
      ...base,
      method: 'GET',
      path: `${P}/dashboard`,
      operationId: 'adminDashboard',
      doc: {
        summary: 'Números do painel',
        description:
          'Alunos, cursos, matrículas, faturamento, vendas, pagamentos pendentes, certificados e cursos mais vendidos. ' +
          '**Venda** é pedido PAID com valor maior que zero (matrícula gratuita não é venda). **Faturamento** soma os pedidos PAID; pedido reembolsado sai do faturamento e aparece em `refundedCents`. ' +
          '**Pendente** é pedido aguardando pagamento ainda dentro do prazo. Valores em centavos.',
        tags: PAINEL,
        responses: [{ status: 200, description: 'Números atuais' }, ...COMMON],
      },
      handler: async () => ({ body: ok(await svc.getDashboard(deps), 'Painel') }),
    },
    {
      ...base,
      method: 'GET',
      path: `${P}/reports/sales`,
      operationId: 'adminSalesReport',
      doc: {
        summary: 'Relatório de vendas por dia ou mês',
        description:
          'Período no horário de Brasília; `to` é inclusivo. Sem parâmetros: últimos 30 dias, por dia. Só aparecem períodos com movimento. ' +
          'O banco não guarda a data do reembolso: um pedido reembolsado é atribuído ao dia do pagamento original.',
        tags: PAINEL,
        parameters: [q('from', 'Data inicial AAAA-MM-DD'), q('to', 'Data final AAAA-MM-DD (inclusiva)'), q('groupBy', 'day (padrão) ou month', { type: 'string', enum: ['day', 'month'] })],
        responses: [{ status: 200, description: 'Séries, totais e cursos mais vendidos do período' }, { status: 422, description: 'Datas inválidas ou período grande demais' }, ...COMMON],
      },
      handler: async (r) => ({ body: ok(await svc.getSalesReport(deps, r.query), 'Relatório de vendas') }),
    },
    {
      ...base,
      method: 'GET',
      path: `${P}/audit-logs`,
      operationId: 'adminListAuditLogs',
      doc: {
        summary: 'Consulta a trilha de auditoria (somente leitura)',
        description: 'Mais recentes primeiro. A trilha não tem rota de alteração nem de exclusão.',
        tags: PAINEL,
        parameters: [q('action', 'Ação exata (ex.: catalog.course_published)'), q('entityType', 'Tipo da entidade (ex.: course)'), q('entityId', 'Identificador da entidade'), q('actorUserId', 'UUID de quem agiu', { type: 'string', format: 'uuid' }), ...PAGE],
        responses: [{ status: 200, description: 'Registros (meta com paginação)' }, { status: 422, description: 'Filtro inválido' }, ...COMMON],
      },
      handler: async (r) => {
        const x = await svc.listAudit(deps, r.query);
        return { body: ok(x.items, 'Trilha de auditoria', x.meta as unknown as Record<string, unknown>) };
      },
    },
    {
      ...base,
      method: 'GET',
      path: `${P}/site/services`,
      operationId: 'adminListSiteServices',
      doc: { summary: 'Lista todos os serviços da empresa (rascunhos e publicados)', tags: SITE, responses: [{ status: 200, description: 'Serviços' }, ...COMMON] },
      handler: async () => ({ body: ok(await svc.listServices(deps), 'Serviços') }),
    },
    {
      ...base,
      method: 'POST',
      path: `${P}/site/services`,
      operationId: 'adminCreateSiteService',
      hasBody: true,
      doc: {
        summary: 'Cadastra um serviço (nasce como rascunho)',
        description: 'Só serviços com status PUBLISHED aparecem no site público. O endereço (`slug`) não muda depois de criado.',
        tags: SITE,
        requestBody: {
          description: 'Dados do serviço',
          schema: { type: 'object', required: ['slug', 'name', 'summary'], properties: { slug: { type: 'string', pattern: '^[a-z0-9]+(-[a-z0-9]+)*$', maxLength: 80 }, ...SERVICE_PROPS } },
          example: { slug: 'consultoria-ftth', name: 'Consultoria FTTH', summary: 'Projeto e revisão de redes ópticas.', description: [], benefits: [], applications: [], status: 'DRAFT', sortOrder: 10 },
        },
        responses: [{ status: 201, description: 'Serviço criado' }, { status: 409, description: 'Já existe serviço com este slug' }, ...BODY, ...COMMON],
      },
      handler: async (r, c) => ({ status: 201, body: ok(await svc.createService(deps, actor(r, c), r.body), 'Serviço criado') }),
    },
    {
      ...base,
      method: 'GET',
      path: `${P}/site/services/:id`,
      operationId: 'adminGetSiteService',
      doc: { summary: 'Detalha um serviço', tags: SITE, parameters: [idParam('o serviço')], responses: [{ status: 200, description: 'Serviço' }, { status: 404, description: 'Não encontrado' }, ...COMMON] },
      handler: async (_r, c) => ({ body: ok(await svc.getService(deps, c.params.id ?? ''), 'Serviço') }),
    },
    {
      ...base,
      method: 'PATCH',
      path: `${P}/site/services/:id`,
      operationId: 'adminUpdateSiteService',
      hasBody: true,
      doc: {
        summary: 'Altera, publica ou despublica um serviço',
        description: 'Aceita qualquer subconjunto dos campos (o slug não muda). Mudar `status` para PUBLISHED publica no site; DRAFT tira do ar.',
        tags: SITE,
        parameters: [idParam('o serviço')],
        requestBody: { description: 'Campos a alterar', schema: { type: 'object', properties: SERVICE_PROPS }, example: { status: 'PUBLISHED' } },
        responses: [{ status: 200, description: 'Serviço atualizado' }, { status: 404, description: 'Não encontrado' }, ...BODY, ...COMMON],
      },
      handler: async (r, c) => ({ body: ok(await svc.updateService(deps, actor(r, c), c.params.id ?? '', r.body), 'Serviço atualizado') }),
    },
    {
      ...base,
      method: 'DELETE',
      path: `${P}/site/services/:id`,
      operationId: 'adminDeleteSiteService',
      doc: { summary: 'Remove um serviço', description: 'Remoção definitiva. Para apenas tirar do ar, use PATCH com status DRAFT.', tags: SITE, parameters: [idParam('o serviço')], responses: [{ status: 200, description: 'Removido' }, { status: 404, description: 'Não encontrado' }, ...COMMON] },
      handler: async (r, c) => ({ body: ok(await svc.deleteService(deps, actor(r, c), c.params.id ?? ''), 'Serviço removido') }),
    },
    {
      ...base,
      method: 'GET',
      path: `${P}/contact-messages`,
      operationId: 'adminListContactMessages',
      doc: {
        summary: 'Lista as mensagens recebidas pelo formulário de contato',
        description: 'Contém dados pessoais de quem escreveu (nome, e-mail, telefone). Mais recentes primeiro.',
        tags: SITE,
        parameters: [q('status', 'NEW, READ, ANSWERED ou SPAM'), ...PAGE],
        responses: [{ status: 200, description: 'Mensagens (meta com paginação)' }, { status: 422, description: 'Filtro inválido' }, ...COMMON],
      },
      handler: async (r) => {
        const x = await svc.listMessages(deps, r.query);
        return { body: ok(x.items, 'Mensagens de contato', x.meta as unknown as Record<string, unknown>) };
      },
    },
    {
      ...base,
      method: 'PATCH',
      path: `${P}/contact-messages/:id`,
      operationId: 'adminChangeContactMessageStatus',
      hasBody: true,
      doc: {
        summary: 'Marca uma mensagem como lida, respondida ou spam',
        tags: SITE,
        parameters: [idParam('a mensagem')],
        requestBody: { description: 'Nova situação', schema: { type: 'object', required: ['status'], properties: { status: { type: 'string', enum: ['NEW', 'READ', 'ANSWERED', 'SPAM'] } } }, example: { status: 'READ' } },
        responses: [{ status: 200, description: 'Mensagem atualizada' }, { status: 404, description: 'Não encontrada' }, ...BODY, ...COMMON],
      },
      handler: async (r, c) => ({ body: ok(await svc.changeMessageStatus(deps, actor(r, c), c.params.id ?? '', r.body), 'Mensagem atualizada') }),
    },
    {
      ...base,
      method: 'GET',
      path: `${P}/site/settings`,
      operationId: 'adminListSiteSettings',
      doc: {
        summary: 'Lista as configurações do site',
        description: 'Só aparecem chaves `public.*` e `company.*`. As `public.*` são servidas a qualquer visitante em /site/content; as `company.*` ficam internas.',
        tags: SITE,
        responses: [{ status: 200, description: 'Configurações' }, ...COMMON],
      },
      handler: async () => ({ body: ok(await svc.listSettings(deps), 'Configurações') }),
    },
    {
      ...base,
      method: 'PUT',
      path: `${P}/site/settings/:key`,
      operationId: 'adminPutSiteSetting',
      hasBody: true,
      doc: {
        summary: 'Cria ou substitui uma configuração',
        description: 'A chave deve ser `public.<nome>` ou `company.<nome>`. O valor é JSON (até 20.000 bytes). **Tudo em `public.*` fica visível ao público.**',
        tags: SITE,
        parameters: [{ name: 'key', in: 'path', description: 'Chave (ex.: public.tagline)', required: true, schema: { type: 'string' } }],
        requestBody: { description: 'Valor', schema: { type: 'object', required: ['value'], properties: { value: { description: 'Qualquer JSON, exceto null' } } }, example: { value: 'Tecnologia que conecta' } },
        responses: [{ status: 200, description: 'Configuração salva' }, ...BODY, ...COMMON],
      },
      handler: async (r, c) => ({ body: ok(await svc.putSetting(deps, actor(r, c), c.params.key ?? '', r.body), 'Configuração salva') }),
    },
    {
      ...base,
      method: 'DELETE',
      path: `${P}/site/settings/:key`,
      operationId: 'adminDeleteSiteSetting',
      doc: {
        summary: 'Remove uma configuração',
        tags: SITE,
        parameters: [{ name: 'key', in: 'path', description: 'Chave', required: true, schema: { type: 'string' } }],
        responses: [{ status: 200, description: 'Removida' }, { status: 404, description: 'Não encontrada' }, { status: 422, description: 'Chave fora de public.* e company.*' }, ...COMMON],
      },
      handler: async (r, c) => ({ body: ok(await svc.deleteSetting(deps, actor(r, c), c.params.key ?? ''), 'Configuração removida') }),
    },
  ];
}
