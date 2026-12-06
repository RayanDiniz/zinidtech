import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { composeContactMail } from '../../src/modules/contact/mail.ts';
import { harness, validContact } from '../helpers/fakes.ts';

describe('POST /api/v1/contact', () => {
  it('201: grava com telefone normalizado, registra o consentimento e avisa a equipe por e-mail', async () => {
    const h = harness();
    const r = await h.post(validContact());
    assert.equal(r.status, 201);
    assert.deepEqual(r.body, { success: true, message: 'Mensagem recebida. Entraremos em contato em breve.', data: null, meta: {} });
    assert.equal(h.contacts.saved.length, 1);
    const saved = h.contacts.saved[0];
    assert.equal(saved?.phone, '+5598912345678');
    assert.equal(saved?.company, null);
    assert.equal(saved?.serviceSlug, 'geral');
    assert.equal(saved?.consentAt.getTime(), h.clock.t);
    assert.equal(h.mailer.sent.length, 1);
    assert.equal(h.mailer.sent[0]?.replyTo, 'maria@exemplo.com.br');
    assert.ok(saved?.emailSentAt, 'email_sent_at deve ser marcado');
  });

  it('serviço publicado é aceito; slug desconhecido ou de rascunho é recusado (422)', async () => {
    const h = harness();
    assert.equal((await h.post(validContact({ service: 'consultoria' }))).status, 201);
    const r = await h.post(validContact({ service: 'nao-existe' }));
    assert.equal(r.status, 422);
    assert.deepEqual(r.body?.meta.errors, { service: 'Escolha o serviço de interesse.' });
    assert.equal(h.contacts.saved.length, 1);
  });

  it('422 com mensagens por campo e sem gravar nada', async () => {
    const h = harness();
    const r = await h.post(validContact({ name: '', email: 'x', phone: '1', message: 'curta', consent: false }));
    assert.equal(r.status, 422);
    assert.equal(r.body?.success, false);
    assert.equal(r.body?.data, null);
    assert.deepEqual(Object.keys(r.body?.meta.errors as object).sort(), ['consent', 'email', 'message', 'name', 'phone']);
    assert.equal(h.contacts.saved.length, 0);
    assert.equal(h.mailer.sent.length, 0);
  });

  it('armadilha preenchida: responde 201 idêntico, sem gravar nem enviar e-mail (mesmo com corpo inválido)', async () => {
    const h = harness();
    const ok = await h.post(validContact());
    const trap = await h.post(validContact({ website: 'http://spam.example' }));
    const trapInvalid = await h.post({ website: 'x', name: '' });
    assert.equal(trap.status, 201);
    assert.equal(trapInvalid.status, 201);
    assert.deepEqual(trap.body, ok.body);
    assert.equal(h.contacts.saved.length, 1);
    assert.equal(h.mailer.sent.length, 1);
  });

  it('envio rápido demais: 429 com Retry-After; sem startedAt ou com 0 desativado, passa', async () => {
    const h = harness();
    const fast = await h.post(validContact({ startedAt: h.clock.t - 500 }));
    assert.equal(fast.status, 429);
    assert.equal(fast.body?.meta.code, 'TOO_FAST');
    assert.equal(fast.headers['Retry-After'], '3');
    assert.equal(h.contacts.saved.length, 0);
    const slow = await h.post(validContact({ startedAt: h.clock.t - 2000 }));
    assert.equal(slow.status, 201);
    const missing = await h.post(validContact({ startedAt: undefined }));
    assert.equal(missing.status, 201);
    const off = harness({ minFillMs: 0 });
    assert.equal((await off.post(validContact({ startedAt: off.clock.t - 10 }))).status, 201);
  });

  it('relógio do visitante muito adiantado não bloqueia', async () => {
    const h = harness();
    assert.equal((await h.post(validContact({ startedAt: h.clock.t + 3_600_000 }))).status, 201);
  });

  it('falha no e-mail não perde a mensagem: 201, e o log não contém dados pessoais', async () => {
    const h = harness();
    h.mailer.fail = true;
    const r = await h.post(validContact());
    assert.equal(r.status, 201);
    assert.equal(h.contacts.saved.length, 1);
    assert.equal(h.contacts.saved[0]?.emailSentAt, undefined);
    const dump = JSON.stringify(h.logs);
    assert.ok(dump.includes('contact.email_failed'));
    assert.ok(!dump.includes('maria@exemplo.com.br'));
  });

  it('sem e-mail configurado: grava, responde 201 e avisa no log', async () => {
    const h = harness({ mailer: false });
    assert.equal((await h.post(validContact())).status, 201);
    assert.equal(h.contacts.saved.length, 1);
    assert.ok(h.logs.some((l) => l.event === 'contact.email_not_configured'));
  });

  it('falha de banco: 500 genérico, sem vazar a causa nem dados pessoais', async () => {
    const h = harness();
    h.contacts.failCreate = true;
    const r = await h.post(validContact());
    assert.equal(r.status, 500);
    assert.equal(r.body?.message, 'Erro interno. Tente novamente mais tarde.');
    const dump = JSON.stringify(r.body) + JSON.stringify(h.logs);
    assert.ok(!dump.includes('maria@exemplo.com.br'), 'vazou e-mail');
    assert.ok(!dump.includes('Maria Souza'), 'vazou nome');
    assert.ok(h.logs.some((l) => l.event === 'request.unhandled' && l.fields.code === 'P1001'));
  });

  it('nenhum log de requisição contém dados pessoais do formulário', async () => {
    const h = harness();
    await h.post(validContact({ message: 'segredo-da-mensagem-123' }));
    const dump = JSON.stringify(h.logs);
    for (const pii of ['Maria Souza', 'maria@exemplo.com.br', '91234-5678', '5598912345678', 'segredo-da-mensagem-123', '203.0.113.7']) {
      assert.ok(!dump.includes(pii), `log contém ${pii}`);
    }
  });

  it('exige application/json (415) e objeto JSON (400)', async () => {
    const h = harness({ config: { rateLimit: { windowMs: 60_000, globalMax: 100, contactMax: 50, loginMax: 1000, authMax: 1000 } } });
    const wrongType = await h.call('POST', '/api/v1/contact', { headers: { 'content-type': 'text/plain' }, body: 'x' });
    assert.equal(wrongType.status, 415);
    for (const body of [undefined, null, [], 'texto', 5]) {
      const r = await h.post(body);
      assert.equal(r.status, 400, JSON.stringify(body));
    }
  });

  it('limite por IP: depois de 3 tentativas, 429 com Retry-After; outro IP não é afetado', async () => {
    const h = harness();
    for (let i = 0; i < 3; i++) assert.equal((await h.post(validContact())).status, 201);
    const blocked = await h.post(validContact());
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body?.meta.code, 'RATE_LIMITED');
    assert.ok(Number(blocked.headers['Retry-After']) >= 1);
    assert.equal(h.contacts.saved.length, 3);
    assert.equal((await h.post(validContact(), { ip: '198.51.100.9' })).status, 201);
    h.clock.t += 60_001;
    assert.equal((await h.post(validContact())).status, 201, 'janela reiniciada');
  });

  it('tentativas inválidas e armadilhas também consomem o limite (anti-abuso)', async () => {
    const h = harness();
    await h.post({ website: 'x' });
    await h.post(validContact({ name: '' }));
    await h.post(validContact({ name: '' }));
    assert.equal((await h.post(validContact())).status, 429);
  });

  it('CORS: só o site institucional; outras origens não recebem o cabeçalho', async () => {
    const h = harness();
    const good = await h.post(validContact(), { headers: { 'content-type': 'application/json', origin: 'https://zinidtech.com.br' } });
    assert.equal(good.headers['Access-Control-Allow-Origin'], 'https://zinidtech.com.br');
    for (const origin of ['https://cursos.zinidtech.com.br', 'https://malicioso.com', 'http://localhost:5173']) {
      const r = await h.post(validContact(), { headers: { 'content-type': 'application/json', origin } });
      assert.equal(r.headers['Access-Control-Allow-Origin'], undefined, origin);
    }
    const pre = await h.call('OPTIONS', '/api/v1/contact', { headers: { origin: 'https://zinidtech.com.br', 'access-control-request-method': 'POST' } });
    assert.equal(pre.status, 204);
    assert.equal(pre.body, null);
    assert.equal(pre.headers['Access-Control-Allow-Methods'], 'POST, OPTIONS');
    const preBad = await h.call('OPTIONS', '/api/v1/contact', { headers: { origin: 'https://malicioso.com' } });
    assert.equal(preBad.headers['Access-Control-Allow-Origin'], undefined);
  });

  it('fora de produção, origens de desenvolvimento listadas também podem chamar o contato', async () => {
    const h = harness({ config: { env: 'development' } });
    const r = await h.post(validContact(), { headers: { 'content-type': 'application/json', origin: 'http://localhost:5173' } });
    assert.equal(r.headers['Access-Control-Allow-Origin'], 'http://localhost:5173');
  });
});

describe('e-mail para a equipe', () => {
  const values = { name: 'Maria', email: 'maria@exemplo.com.br', phone: '+5598912345678', company: '', service: 'geral', message: 'Linha 1\nLinha 2', startedAt: null };
  it('texto puro, assunto fixo e Reply-To só com o e-mail validado', () => {
    const m = composeContactMail(values, 'Geral', { from: 'a@b.com', to: 'c@d.com' });
    assert.equal(m.subject, 'Novo contato pelo site ZinidTech');
    assert.equal(m.replyTo, 'maria@exemplo.com.br');
    assert.ok(m.text.includes('Empresa: (não informada)'));
    assert.ok(m.text.includes('Linha 1\nLinha 2'));
    assert.ok(!/[\r\n]/.test(m.subject));
  });
  it('conteúdo malicioso na mensagem não vira cabeçalho nem assunto', () => {
    const m = composeContactMail({ ...values, name: 'Fulano\r\nBcc: x@y.com', message: '<script>alert(1)</script>' }, 'Geral', { from: 'a@b.com', to: 'c@d.com' });
    assert.ok(!m.subject.includes('Bcc'));
    assert.ok(!m.replyTo?.includes('Bcc'));
  });
});
