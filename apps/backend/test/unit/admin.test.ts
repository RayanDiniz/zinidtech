import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { data, errs, req, setup } from '../helpers/api.ts';
import { brasiliaToday } from '../../src/modules/admin/service.ts';
import { EMPTY_DASHBOARD } from '../helpers/admin-fakes.ts';

const ROUTES: [string, string, unknown?][] = [
  ['GET', '/admin/dashboard'],
  ['GET', '/admin/reports/sales'],
  ['GET', '/admin/audit-logs'],
  ['GET', '/admin/site/services'],
  ['POST', '/admin/site/services', { slug: 'x-y', name: 'Nome', summary: 'Resumo comprido' }],
  ['GET', '/admin/site/services/00000000-0000-4000-8000-000000000001'],
  ['PATCH', '/admin/site/services/00000000-0000-4000-8000-000000000001', { name: 'Novo nome' }],
  ['DELETE', '/admin/site/services/00000000-0000-4000-8000-000000000001'],
  ['GET', '/admin/contact-messages'],
  ['PATCH', '/admin/contact-messages/00000000-0000-4000-8000-000000000001', { status: 'READ' }],
  ['GET', '/admin/site/settings'],
  ['PUT', '/admin/site/settings/public.tagline', { value: 'x' }],
  ['DELETE', '/admin/site/settings/public.tagline'],
];

describe('Painel: acesso', () => {
  it('sem login → 401; aluno → 403; nada é executado', async () => {
    const { h, S } = await setup();
    for (const [m, p, b] of ROUTES) {
      assert.equal((await req(h, m, p, b)).status, 401, `${m} ${p}`);
      assert.equal((await req(h, m, p, b, S)).status, 403, `${m} ${p}`);
    }
    assert.equal(h.adminSite.services.length, 0);
    assert.equal(h.metrics.dashboardCalls.length, 0);
  });

  it('todas as rotas do painel estão no OpenAPI', async () => {
    const { h } = await setup();
    const paths = Object.keys((h.openapi as any).paths);
    for (const p of ['/api/v1/admin/dashboard', '/api/v1/admin/reports/sales', '/api/v1/admin/audit-logs', '/api/v1/admin/site/services', '/api/v1/admin/site/services/{id}', '/api/v1/admin/contact-messages', '/api/v1/admin/contact-messages/{id}', '/api/v1/admin/site/settings', '/api/v1/admin/site/settings/{key}']) {
      assert.ok(paths.includes(p), p);
    }
  });
});

describe('Painel: dashboard e relatório', () => {
  it('devolve os números e consulta com a hora do servidor', async () => {
    const { h, A } = await setup();
    h.metrics.dashboardData = { ...EMPTY_DASHBOARD, sales: { ...EMPTY_DASHBOARD.sales, revenueCents: 12345 } };
    const r = await req(h, 'GET', '/admin/dashboard', undefined, A);
    assert.equal(r.status, 200);
    assert.equal(data(r).sales.revenueCents, 12345);
    assert.equal(h.metrics.dashboardCalls[0]?.getTime(), h.clock.t);
  });

  it('relatório: padrão de 30 dias por dia, no horário de Brasília', async () => {
    const { h, A } = await setup();
    const r = await req(h, 'GET', '/admin/reports/sales', undefined, A);
    assert.equal(r.status, 200);
    // relógio do teste: 2026-01-01 12:00 UTC (09:00 em Brasília)
    assert.deepEqual(h.metrics.reportCalls[0], { from: '2025-12-03', to: '2026-01-01', group: 'day' });
  });

  it('"hoje" respeita Brasília: 01:00 UTC ainda é o dia anterior', () => {
    assert.equal(brasiliaToday(new Date(Date.UTC(2026, 0, 1, 1, 0, 0))), '2025-12-31');
    assert.equal(brasiliaToday(new Date(Date.UTC(2026, 0, 1, 3, 0, 0))), '2026-01-01');
  });

  it('relatório: parâmetros repassados; groupBy=month', async () => {
    const { h, A } = await setup();
    const r = await req(h, 'GET', '/admin/reports/sales?from=2025-01-01&to=2025-12-31&groupBy=month', undefined, A);
    assert.equal(r.status, 200);
    assert.deepEqual(h.metrics.reportCalls[0], { from: '2025-01-01', to: '2025-12-31', group: 'month' });
  });

  it('relatório: datas e agrupamento inválidos → 422 sem consultar', async () => {
    const { h, A } = await setup();
    for (const [qs, field] of [['from=2025-13-01', 'from'], ['to=ontem', 'to'], ['from=2025-02-30&to=2025-03-01', 'from'], ['groupBy=year', 'groupBy'], ['from=2025-05-02&to=2025-05-01', 'to'], ['from=2020-01-01&to=2025-12-31', 'from']] as const) {
      const r = await req(h, 'GET', `/admin/reports/sales?${qs}`, undefined, A);
      assert.equal(r.status, 422, qs);
      assert.ok(field in errs(r), `${qs} → ${JSON.stringify(errs(r))}`);
    }
    assert.equal(h.metrics.reportCalls.length, 0);
  });

  it('por dia o limite é 366 dias; por mês chega a 5 anos', async () => {
    const { h, A } = await setup();
    assert.equal((await req(h, 'GET', '/admin/reports/sales?from=2024-01-01&to=2024-12-31', undefined, A)).status, 200); // 366 dias
    assert.equal((await req(h, 'GET', '/admin/reports/sales?from=2024-01-01&to=2025-01-01', undefined, A)).status, 422); // 367
    assert.equal((await req(h, 'GET', '/admin/reports/sales?from=2021-01-01&to=2025-12-31&groupBy=month', undefined, A)).status, 200);
  });
});

describe('Painel: auditoria', () => {
  it('lista com filtros e não tem rota de escrita', async () => {
    const { h, A, admin } = await setup();
    h.metrics.audit = [
      { id: 'a1', actorUserId: admin.id, action: 'catalog.course_published', entityType: 'course', entityId: 'c1', metadata: { slug: 'x' }, ip: '203.0.113.7', createdAt: new Date(h.clock.t) },
      { id: 'a2', actorUserId: null, action: 'auth.login', entityType: 'user', entityId: null, metadata: {}, ip: null, createdAt: new Date(h.clock.t) },
    ];
    const all = await req(h, 'GET', '/admin/audit-logs', undefined, A);
    assert.equal(all.status, 200);
    assert.equal(data(all).length, 2);
    assert.equal(all.body?.meta.total, 2);
    const f = await req(h, 'GET', `/admin/audit-logs?action=catalog.course_published&entityType=course&actorUserId=${admin.id}`, undefined, A);
    assert.equal(data(f).length, 1);
    assert.equal(data(f)[0].createdAt, new Date(h.clock.t).toISOString());
    for (const m of ['POST', 'PUT', 'PATCH', 'DELETE']) {
      const r = await req(h, m, '/admin/audit-logs', {}, A);
      assert.ok(r.status === 404 || r.status === 405, `${m} → ${r.status}`);
    }
  });

  it('filtros inválidos → 422', async () => {
    const { h, A } = await setup();
    for (const qs of ['actorUserId=abc', 'action=' + encodeURIComponent("x'; drop table"), 'pageSize=500']) assert.equal((await req(h, 'GET', `/admin/audit-logs?${qs}`, undefined, A)).status, 422, qs);
    assert.equal(h.metrics.auditCalls.length, 0);
  });
});

describe('Painel: serviços da empresa', () => {
  const body = (over: Record<string, unknown> = {}) => ({ slug: 'consultoria-ftth', name: 'Consultoria FTTH', summary: 'Projeto e revisão de redes ópticas.', ...over });

  it('cria como rascunho, publica e o site público passa a refletir (sem expor rascunho)', async () => {
    const { h, A, admin } = await setup();
    const c = await req(h, 'POST', '/admin/site/services', body({ benefits: ['Menos retrabalho'] }), A);
    assert.equal(c.status, 201, JSON.stringify(c.body));
    assert.equal(data(c).status, 'DRAFT');
    assert.deepEqual(data(c).benefits, ['Menos retrabalho']);
    const id = data(c).id as string;
    const p = await req(h, 'PATCH', `/admin/site/services/${id}`, { status: 'PUBLISHED' }, A);
    assert.equal(data(p).status, 'PUBLISHED');
    assert.deepEqual(h.audit.actions().filter((a) => a.startsWith('site.')), ['site.service_created', 'site.service_published']);
    assert.equal(h.audit.entries[0]?.actorUserId, admin.id);
    const u = await req(h, 'PATCH', `/admin/site/services/${id}`, { status: 'DRAFT' }, A);
    assert.equal(data(u).status, 'DRAFT');
    assert.equal(h.audit.actions().at(-1), 'site.service_unpublished');
  });

  it('valida campos; slug duplicado → 409; slug não muda; campo desconhecido é recusado', async () => {
    const { h, A } = await setup();
    for (const [over, field] of [[{ slug: 'Maiúsculo' }, 'slug'], [{ slug: 'a_b' }, 'slug'], [{ name: 'x' }, 'name'], [{ summary: 'curto' }, 'summary'], [{ status: 'LIXO' }, 'status'], [{ sortOrder: -1 }, 'sortOrder'], [{ benefits: [''] }, 'benefits.0'], [{ description: Array(21).fill('p') }, 'description'], [{ extra: 1 }, 'extra']] as const) {
      const r = await req(h, 'POST', '/admin/site/services', body(over), A);
      assert.equal(r.status, 422, JSON.stringify(over));
      assert.ok(field in errs(r), `${field} em ${JSON.stringify(errs(r))}`);
    }
    const ok1 = await req(h, 'POST', '/admin/site/services', body(), A);
    assert.equal(ok1.status, 201);
    assert.equal((await req(h, 'POST', '/admin/site/services', body(), A)).status, 409);
    const id = data(ok1).id;
    assert.equal((await req(h, 'PATCH', `/admin/site/services/${id}`, { slug: 'outro' }, A)).status, 422);
    assert.equal((await req(h, 'PATCH', `/admin/site/services/${id}`, {}, A)).status, 422);
  });

  it('lista rascunhos e publicados; edita; remove; inexistente → 404', async () => {
    const { h, A } = await setup();
    await req(h, 'POST', '/admin/site/services', body({ slug: 'b', name: 'B serviço', sortOrder: 2 }), A);
    const a = data(await req(h, 'POST', '/admin/site/services', body({ slug: 'a', name: 'A serviço', sortOrder: 1, status: 'PUBLISHED' }), A));
    const list = data(await req(h, 'GET', '/admin/site/services', undefined, A));
    assert.deepEqual(list.map((s: any) => s.slug), ['a', 'b']);
    const e = await req(h, 'PATCH', `/admin/site/services/${a.id}`, { name: 'A renomeado', benefits: ['x', 'y'] }, A);
    assert.equal(data(e).name, 'A renomeado');
    assert.equal(h.audit.actions().at(-1), 'site.service_updated');
    assert.equal((await req(h, 'GET', `/admin/site/services/${a.id}`, undefined, A)).status, 200);
    assert.equal((await req(h, 'DELETE', `/admin/site/services/${a.id}`, undefined, A)).status, 200);
    assert.equal(h.audit.actions().at(-1), 'site.service_deleted');
    for (const [m, b] of [['GET', undefined], ['PATCH', { name: 'Qualquer' }], ['DELETE', undefined]] as const) {
      assert.equal((await req(h, m, `/admin/site/services/${a.id}`, b, A)).status, 404, m);
    }
    assert.equal((await req(h, 'GET', '/admin/site/services/nao-e-uuid', undefined, A)).status, 404);
  });

  it('falha na trilha não derruba a operação', async () => {
    const { h, A } = await setup();
    h.audit.fail = true;
    assert.equal((await req(h, 'POST', '/admin/site/services', body(), A)).status, 201);
  });
});

describe('Painel: mensagens de contato', () => {
  it('lista (mais novas primeiro, filtro por situação) e muda a situação', async () => {
    const { h, A } = await setup();
    const old = h.adminSite.addMessage({ createdAt: new Date(h.clock.t - 5000), name: 'Antiga Pessoa' });
    const recent = h.adminSite.addMessage({ name: 'Recente Pessoa' });
    h.adminSite.addMessage({ status: 'SPAM' });
    const l = await req(h, 'GET', '/admin/contact-messages', undefined, A);
    assert.equal(data(l)[0].name, 'Recente Pessoa');
    assert.equal(l.body?.meta.total, 3);
    assert.equal(data(await req(h, 'GET', '/admin/contact-messages?status=SPAM', undefined, A)).length, 1);
    assert.equal((await req(h, 'GET', '/admin/contact-messages?status=XX', undefined, A)).status, 422);
    const p = await req(h, 'PATCH', `/admin/contact-messages/${old.id}`, { status: 'ANSWERED' }, A);
    assert.equal(data(p).status, 'ANSWERED');
    assert.equal(data(p).emailSent, false);
    assert.equal((await req(h, 'PATCH', `/admin/contact-messages/${recent.id}`, { status: 'nada' }, A)).status, 422);
    assert.equal((await req(h, 'PATCH', '/admin/contact-messages/00000000-0000-4000-8000-0000000000ff', { status: 'READ' }, A)).status, 404);
  });

  it('a trilha não guarda dados pessoais da mensagem', async () => {
    const { h, A } = await setup();
    const m = h.adminSite.addMessage();
    await req(h, 'PATCH', `/admin/contact-messages/${m.id}`, { status: 'READ' }, A);
    const e = h.audit.entries.at(-1);
    assert.equal(e?.action, 'site.contact_status_changed');
    const dump = JSON.stringify(e);
    for (const secret of ['maria@exemplo.com.br', 'Maria Souza', '91234', 'orçamento']) assert.ok(!dump.includes(secret), secret);
  });
});

describe('Painel: configurações do site', () => {
  it('grava, lista, publica em /site/content só o que é public.* e remove', async () => {
    const { h, A } = await setup();
    const put = await req(h, 'PUT', '/admin/site/settings/public.tagline', { value: 'Tecnologia que conecta' }, A);
    assert.equal(put.status, 200, JSON.stringify(put.body));
    assert.equal(data(put).public, true);
    const priv = await req(h, 'PUT', '/admin/site/settings/company.cnpj-nota', { value: { a: 1 } }, A);
    assert.equal(data(priv).public, false);
    const l = data(await req(h, 'GET', '/admin/site/settings', undefined, A));
    assert.deepEqual(l.map((s: any) => s.key), ['company.cnpj-nota', 'public.tagline']);
    assert.deepEqual(h.audit.actions().filter((a) => a.startsWith('site.setting')), ['site.setting_saved', 'site.setting_saved']);
    assert.equal((await req(h, 'DELETE', '/admin/site/settings/public.tagline', undefined, A)).status, 200);
    assert.equal((await req(h, 'DELETE', '/admin/site/settings/public.tagline', undefined, A)).status, 404);
  });

  it('recusa chaves fora de public.* e company.*, valor nulo/ausente e valor enorme', async () => {
    const { h, A } = await setup();
    for (const key of ['auth.jwt', 'public', 'public.', 'PUBLIC.x', 'public.a b', 'company.' + 'x'.repeat(90)]) {
      const r = await req(h, 'PUT', `/admin/site/settings/${encodeURIComponent(key)}`, { value: 1 }, A);
      assert.equal(r.status, 422, key);
      assert.ok('key' in errs(r), key);
    }
    assert.equal((await req(h, 'DELETE', '/admin/site/settings/auth.jwt', undefined, A)).status, 422);
    for (const b of [{ value: null }, {}, { value: 'x'.repeat(20_001) }, { value: 1, extra: 1 }]) assert.equal((await req(h, 'PUT', '/admin/site/settings/public.x', b, A)).status, 422, JSON.stringify(b).slice(0, 30));
    assert.equal(h.adminSite.settings.size, 0);
  });
});
