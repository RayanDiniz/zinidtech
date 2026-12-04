import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { normalizePhone, validateContact } from '../public/js/validation.js';

const valid = {
  name: 'Maria Souza',
  email: 'maria@exemplo.com.br',
  phone: '(98) 91234-5678',
  company: '',
  service: 'geral',
  message: 'Gostaria de um orçamento.',
  consent: true,
  website: '',
  startedAt: 1700000000000,
};

describe('normalizePhone', () => {
  it('aceita celular, fixo e +55', () => {
    assert.equal(normalizePhone('(98) 91234-5678'), '98912345678');
    assert.equal(normalizePhone('98912345678'), '98912345678');
    assert.equal(normalizePhone('+55 98 91234-5678'), '98912345678');
    assert.equal(normalizePhone('(98) 3333-4444'), '9833334444');
  });
  it('rejeita números inválidos', () => {
    assert.equal(normalizePhone('12345'), null);
    assert.equal(normalizePhone('(00) 91234-5678'), null); // DDD inexistente
    assert.equal(normalizePhone('98812345678'), null); // celular sem o 9
    assert.equal(normalizePhone('abc'), null);
    assert.equal(normalizePhone(''), null);
  });
});

describe('validateContact', () => {
  it('aceita um formulário válido e normaliza o telefone', () => {
    const r = validateContact(valid);
    assert.equal(r.valid, true);
    assert.equal(r.spam, false);
    assert.deepEqual(r.errors, {});
    assert.equal(r.values.phone, '+5598912345678');
    assert.equal(r.values.startedAt, 1700000000000);
  });

  it('exige os campos obrigatórios', () => {
    const r = validateContact({});
    assert.equal(r.valid, false);
    for (const field of ['name', 'email', 'phone', 'service', 'message', 'consent']) {
      assert.ok(r.errors[field], `faltou erro para ${field}`);
    }
    assert.equal(r.errors.company, undefined, 'empresa é opcional');
  });

  it('rejeita e-mails inválidos', () => {
    for (const email of ['a@b', 'a b@c.com', 'sem-arroba.com', '@x.com']) {
      assert.ok(validateContact({ ...valid, email }).errors.email, email);
    }
  });

  it('limita o tamanho dos textos', () => {
    assert.ok(validateContact({ ...valid, name: 'x'.repeat(121) }).errors.name);
    assert.ok(validateContact({ ...valid, message: 'curta' }).errors.message);
    assert.ok(validateContact({ ...valid, message: 'x'.repeat(2001) }).errors.message);
    assert.ok(validateContact({ ...valid, company: 'x'.repeat(121) }).errors.company);
  });

  it('aceita só slug de serviço ou "geral"', () => {
    assert.equal(validateContact({ ...valid, service: 'desenvolvimento-de-sistemas' }).valid, true);
    assert.ok(validateContact({ ...valid, service: '../etc/passwd' }).errors.service);
    assert.ok(validateContact({ ...valid, service: '' }).errors.service);
  });

  it('exige consentimento explícito', () => {
    assert.ok(validateContact({ ...valid, consent: false }).errors.consent);
  });

  it('marca como spam quando o campo-armadilha é preenchido', () => {
    assert.equal(validateContact({ ...valid, website: 'http://spam.example' }).spam, true);
    assert.equal(validateContact({ ...valid, website: '   ' }).spam, false);
  });

  it('ignora startedAt inválido', () => {
    assert.equal(validateContact({ ...valid, startedAt: 'abc' }).values.startedAt, null);
  });
});
