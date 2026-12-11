import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
// Regras do navegador (módulo puro do site institucional). A API precisa repetir exatamente as mesmas.
import { LIMITS as BROWSER_LIMITS, normalizePhone as browserPhone, validateContact } from '../../../corporate-web/public/js/validation.js';
import { LIMITS, normalizePhone, parseContact } from '../../src/modules/contact/schema.ts';

const base = {
  name: 'Maria Souza',
  email: 'maria@exemplo.com.br',
  phone: '(98) 91234-5678',
  company: 'Empresa',
  service: 'geral',
  message: 'Gostaria de um orçamento.',
  consent: true,
  startedAt: 1700000000000,
};

const variations: Record<string, unknown[]> = {
  name: ['', ' ', 'A', 'Al', '  Maria  ', 'x'.repeat(120), 'x'.repeat(121), 'José da Conceição'],
  email: ['', 'a', 'a@b', 'a@b.c', 'a@b.co', 'a b@c.com', 'a@@b.com', ' maria@exemplo.com.br ', `${'a'.repeat(250)}@b.com`, 'ç@é.com.br', 'a@b.com.'],
  phone: ['', '98912345678', '+5598912345678', '5598912345678', '(98) 1234-5678', '9812345678', '98 91234-5678', '+55 (98) 91234-5678', '0123456789', '1234567', '+1 202 555 0100', '(00) 91234-5678', '(98) 81234-5678', '55989123456789', 'abc'],
  company: ['', 'x'.repeat(120), 'x'.repeat(121), '   '],
  service: ['', 'geral', 'desenvolvimento-de-sistemas', 'Servico', 'a--b', '-a', 'a-', 'a b', 'serviço'],
  message: ['', 'curta', '1234567890', '123456789', 'm'.repeat(2000), 'm'.repeat(2001), '  espaço  ao redor  '],
  consent: [true, false, undefined],
  startedAt: [undefined, 0, -5, 1700000000000, '1700000000000', 'abc', ''],
};

describe('paridade das regras do contato: navegador x API', () => {
  it('os limites numéricos são os mesmos', () => {
    assert.deepEqual({ ...LIMITS }, { ...BROWSER_LIMITS });
  });

  it('normalizePhone dá o mesmo resultado', () => {
    for (const p of variations.phone as string[]) assert.equal(normalizePhone(p), browserPhone(p), `telefone ${JSON.stringify(p)}`);
  });

  it('o mesmo envio é válido ou inválido nos dois lados, com as mesmas mensagens por campo', () => {
    const cases: Record<string, unknown>[] = [base];
    for (const [field, values] of Object.entries(variations)) for (const v of values) cases.push({ ...base, [field]: v });
    // combinações (vários erros ao mesmo tempo)
    cases.push({ ...base, name: '', email: 'x', phone: '1', message: '', consent: false, service: '' });
    cases.push({ name: '', email: '', phone: '', message: '' });
    cases.push({});
    assert.ok(cases.length > 60);

    for (const input of cases) {
      const browser = validateContact(input as never);
      const api = parseContact(input);
      const label = JSON.stringify(input).slice(0, 200);
      assert.equal(api.ok, browser.valid, `validade diferente para ${label}`);
      if (!api.ok) assert.deepEqual(api.errors, browser.errors, `erros diferentes para ${label}`);
      else {
        const b = browser.values;
        assert.deepEqual(api.values, { name: b.name, email: b.email, phone: b.phone, company: b.company, service: b.service, message: b.message, startedAt: b.startedAt }, `valores diferentes para ${label}`);
      }
    }
  });

  it('a API é mais estrita com tipos errados (o navegador só envia texto)', () => {
    for (const bad of [{ name: 123 }, { email: null }, { phone: ['x'] }, { message: {} }, { consent: 'true' }, { startedAt: {} }]) {
      const r = parseContact({ ...base, ...bad });
      assert.equal(r.ok, false, JSON.stringify(bad));
    }
  });

  it('corpo que não é objeto é recusado', () => {
    for (const body of [null, undefined, 'texto', 42, [], true]) assert.equal(parseContact(body).ok, false);
  });

  it('campos desconhecidos são descartados, não repassados', () => {
    const r = parseContact({ ...base, admin: true, role: 'SUPER_ADMIN' });
    assert.equal(r.ok, true);
    if (r.ok) assert.deepEqual(Object.keys(r.values).sort(), ['company', 'email', 'message', 'name', 'phone', 'service', 'startedAt']);
  });
});
