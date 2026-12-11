import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { harness } from '../helpers/fakes.ts';

describe('núcleo HTTP: roteamento e formato', () => {
  it('toda resposta traz X-Request-Id e Cache-Control: no-store (exceto leituras públicas)', async () => {
    const h = harness();
    const r = await h.call('GET', '/api/v1/health', { requestId: 'abc-1' });
    assert.equal(r.headers['X-Request-Id'], 'abc-1');
    assert.equal(r.headers['Cache-Control'], 'no-store');
  });

  it('404 no formato padrão, com código e requestId', async () => {
    const h = harness();
    const r = await h.call('GET', '/api/v1/nao-existe', { requestId: 'r404' });
    assert.equal(r.status, 404);
    assert.deepEqual(r.body, { success: false, message: 'Recurso não encontrado.', data: null, meta: { code: 'NOT_FOUND', requestId: 'r404' } });
  });

  it('domínios ainda não implementados (provas, pagamentos...) respondem 404, não "em breve"', async () => {
    const h = harness();
    for (const p of ['modules', 'lessons', 'enrollments', 'progress', 'exams', 'orders', 'payments', 'certificates', 'admin']) {
      assert.equal((await h.call('GET', `/api/v1/${p}`)).status, 404, p);
    }
  });

  it('405 com cabeçalho Allow quando o caminho existe mas o método não', async () => {
    const h = harness();
    const r = await h.call('GET', '/api/v1/contact');
    assert.equal(r.status, 405);
    assert.equal(r.headers.Allow, 'POST');
    assert.equal(r.body?.meta.code, 'METHOD_NOT_ALLOWED');
  });

  it('aceita barra final e ignora caixa do método', async () => {
    const h = harness();
    assert.equal((await h.call('GET', '/api/v1/health/')).status, 200);
    assert.equal((await h.call('get', '/api/v1/health')).status, 200);
  });

  it('parâmetro de rota com escape inválido não derruba o servidor', async () => {
    const h = harness();
    const r = await h.call('GET', '/api/v1/site/services/%E0%A4%A');
    assert.equal(r.status, 404);
  });

  it('limite global por IP: 429 com Retry-After e cabeçalhos RateLimit', async () => {
    const h = harness({ config: { rateLimit: { windowMs: 60_000, globalMax: 3, contactMax: 3 } } });
    const first = await h.call('GET', '/api/v1/health');
    assert.equal(first.headers['RateLimit-Limit'], '3');
    assert.equal(first.headers['RateLimit-Remaining'], '2');
    await h.call('GET', '/api/v1/health');
    await h.call('GET', '/api/v1/health');
    const blocked = await h.call('GET', '/api/v1/health');
    assert.equal(blocked.status, 429);
    assert.ok(blocked.headers['Retry-After']);
    assert.equal((await h.call('GET', '/api/v1/health', { ip: '198.51.100.1' })).status, 200);
  });

  it('o log de requisição usa o padrão da rota, nunca o caminho real nem query', async () => {
    const h = harness();
    await h.call('GET', '/api/v1/site/services/consultoria', { query: { token: 'segredo' } });
    const line = h.logs.find((l) => l.event === 'request');
    assert.equal(line?.fields.route, '/api/v1/site/services/:slug');
    assert.ok(!JSON.stringify(h.logs).includes('segredo'));
  });
});

describe('escopo institucional', () => {
  it('todas as rotas ficam em /api (a API é servida no mesmo endereço do site)', () => {
    const h = harness();
    for (const r of h.core.routes) assert.ok(r.path.startsWith('/api/v1/'), r.path);
  });

  it('não expõe nada da Academy (login, cursos, pedidos, certificados, painel)', async () => {
    const h = harness();
    const paths = h.core.routes.map((r) => r.path).join(' ');
    assert.doesNotMatch(paths, /auth|users|courses|orders|certificates|admin|exams|webhooks/);
    for (const p of ['/api/v1/auth/login', '/api/v1/courses', '/api/v1/admin/dashboard']) {
      assert.equal((await h.call('GET', p)).status, 404, p);
    }
  });
});

describe('saúde', () => {
  it('liveness não consulta o banco', async () => {
    const h = harness();
    h.health.fail = true;
    const r = await h.call('GET', '/api/v1/health');
    assert.equal(r.status, 200);
    assert.equal(r.body?.success, true);
    assert.equal((r.body?.data as { uptimeSeconds: number }).uptimeSeconds, 5);
  });

  it('readiness: 200 com banco ok; 503 genérico com banco fora', async () => {
    const h = harness();
    assert.equal((await h.call('GET', '/api/v1/health/ready')).status, 200);
    h.health.fail = true;
    const r = await h.call('GET', '/api/v1/health/ready');
    assert.equal(r.status, 503);
    assert.equal(r.body?.meta.code, 'SERVICE_UNAVAILABLE');
  });
});

describe('site institucional (leitura pública)', () => {
  it('lista serviços publicados com paginação e cache público', async () => {
    const h = harness();
    const r = await h.call('GET', '/api/v1/site/services', { headers: { origin: 'https://zinidtech.com.br' } });
    assert.equal(r.status, 200);
    assert.equal((r.body?.data as unknown[]).length, 2);
    assert.deepEqual(r.body?.meta, { page: 1, pageSize: 50, total: 2, totalPages: 1 });
    assert.equal(r.headers['Cache-Control'], 'public, max-age=60');
    assert.equal(r.headers['Access-Control-Allow-Origin'], 'https://zinidtech.com.br');
    const p2 = await h.call('GET', '/api/v1/site/services', { query: { page: '2', pageSize: '1' } });
    assert.equal((p2.body?.data as { slug: string }[])[0]?.slug, 'consultoria');
  });

  it('paginação inválida: 422', async () => {
    const h = harness();
    assert.equal((await h.call('GET', '/api/v1/site/services', { query: { pageSize: '1000' } })).status, 422);
  });

  it('detalhe por slug; slug inexistente ou malformado: 404', async () => {
    const h = harness();
    assert.equal((await h.call('GET', '/api/v1/site/services/consultoria')).status, 200);
    assert.equal((await h.call('GET', '/api/v1/site/services/outro')).status, 404);
    assert.equal((await h.call('GET', '/api/v1/site/services/..%2Fetc')).status, 404);
    assert.equal((await h.call('GET', "/api/v1/site/services/a'b")).status, 404);
  });

  it('lista vazia quando não há serviços publicados (nada é inventado)', async () => {
    const h = harness();
    h.services.items = [];
    const r = await h.call('GET', '/api/v1/site/services');
    assert.deepEqual(r.body?.data, []);
    assert.equal((r.body?.meta as { total: number }).total, 0);
  });

  it('conteúdo público devolve apenas o que o repositório liberou', async () => {
    const h = harness();
    const r = await h.call('GET', '/api/v1/site/content');
    assert.deepEqual(r.body?.data, { tagline: 'Texto público' });
  });
});

describe('OpenAPI', () => {
  it('toda rota do código está documentada e nada documentado deixa de existir', async () => {
    const h = harness();
    const doc = h.openapi as { paths: Record<string, Record<string, { operationId: string }>> };
    const documented = new Set<string>();
    for (const [path, methods] of Object.entries(doc.paths)) for (const m of Object.keys(methods)) documented.add(`${m.toUpperCase()} ${path}`);
    const implemented = new Set(h.core.routes.map((r) => `${r.method} ${r.path.replace(/:(\w+)/g, '{$1}')}`));
    assert.deepEqual([...documented].sort(), [...implemented].sort());
  });

  it('operationId é único e toda rota tem resumo, tag e ao menos uma resposta', () => {
    const h = harness();
    const ids = h.core.routes.map((r) => r.operationId);
    assert.equal(new Set(ids).size, ids.length);
    for (const r of h.core.routes) {
      assert.ok(r.doc.summary.length > 0, r.path);
      assert.ok(r.doc.tags.length > 0, r.path);
      assert.ok(r.doc.responses.length > 0, r.path);
    }
  });

  it('o corpo documentado do contato espelha os limites reais', () => {
    const h = harness();
    const contact = (h.openapi as { paths: Record<string, { post: { requestBody: { content: { 'application/json': { schema: { properties: Record<string, Record<string, unknown>>; required: string[] } } } } } }> }).paths['/api/v1/contact']?.post;
    const schema = contact?.requestBody.content['application/json'].schema;
    assert.equal(schema?.properties.name?.minLength, 2);
    assert.equal(schema?.properties.message?.maxLength, 2000);
    assert.deepEqual(schema?.required.sort(), ['consent', 'email', 'message', 'name', 'phone', 'service']);
  });

  it('o endpoint /openapi.json existe só quando o Swagger está habilitado', async () => {
    assert.equal((await harness({ swagger: true }).call('GET', '/api/v1/openapi.json')).status, 200);
    assert.equal((await harness({ swagger: false }).call('GET', '/api/v1/openapi.json')).status, 404);
  });

  it('documento é OpenAPI 3.0 com envelope padrão de sucesso e erro', () => {
    const doc = harness().openapi as { openapi: string; components: { schemas: Record<string, unknown> } };
    assert.equal(doc.openapi, '3.0.3');
    assert.deepEqual(Object.keys(doc.components.schemas).sort(), ['Error', 'Success']);
  });
});
