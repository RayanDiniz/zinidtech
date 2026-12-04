import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ContentError, parseContent } from '../src/content.ts';
import { fixtureContent, seedContent } from './helpers.ts';

function withServices(services: unknown[]) {
  return () => fixtureContent({ services });
}

const base = {
  slug: 'ok',
  name: 'Ok',
  summary: 'Resumo.',
  description: [],
  benefits: [],
  applications: [],
  status: 'published',
};

describe('conteúdo', () => {
  it('publica só os serviços publicados, ordenados por order e nome', () => {
    const c = fixtureContent();
    assert.deepEqual(
      c.services.map((s) => s.slug),
      ['servico-a', 'servico-b'],
    );
  });

  it('desempata a ordem pelo nome', () => {
    const c = fixtureContent({
      services: [
        { ...base, slug: 'z', name: 'Zeta', order: 1 },
        { ...base, slug: 'a', name: 'Alfa', order: 1 },
      ],
    });
    assert.deepEqual(
      c.services.map((s) => s.slug),
      ['a', 'z'],
    );
  });

  it('rejeita slug inválido', () => {
    for (const slug of ['Maiúscula', 'com espaço', '../x', 'a--', '-a', '']) {
      assert.throws(withServices([{ ...base, slug }]), ContentError, slug);
    }
  });

  it('rejeita slug duplicado, mesmo entre rascunho e publicado', () => {
    assert.throws(withServices([base, { ...base, status: 'draft' }]), /já existe/);
  });

  it('rejeita status desconhecido', () => {
    assert.throws(withServices([{ ...base, status: 'publicado' }]), /status/);
  });

  it('rejeita ordem que não seja inteiro', () => {
    assert.throws(withServices([{ ...base, order: 1.5 }]), /order/);
  });

  it('indica o campo com erro', () => {
    assert.throws(withServices([{ ...base, name: '' }]), /services\[0\]\.name/);
  });

  it('rejeita site sem nome e estruturas inesperadas', () => {
    const ok = fixtureContent();
    const input = {
      site: { ...ok.site, name: '', academy: ok.site.academy },
      about: {},
      services: { services: [] },
      privacy: {},
    };
    assert.throws(() => parseContent(input), /site\.name/);
    assert.throws(() => parseContent({ site: [], about: {}, services: {}, privacy: {} }), /esperado um objeto/);
  });

  it('os arquivos JSON reais do repositório são válidos e começam sem serviços publicados', async () => {
    const c = await seedContent();
    assert.equal(c.services.length, 0);
    assert.equal(c.site.name, 'ZinidTech');
    assert.equal(c.site.academy.cta, 'Conhecer cursos');
  });
});
