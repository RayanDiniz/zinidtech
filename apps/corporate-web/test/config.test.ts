import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { configFromEnv } from '../src/config.ts';

describe('configuração', () => {
  it('usa os domínios de produção planejados por padrão e libera indexação', () => {
    const c = configFromEnv({});
    assert.equal(c.siteUrl, 'https://zinidtech.com.br');
    assert.equal(c.academyUrl, 'https://cursos.zinidtech.com.br');
    assert.equal((c as unknown as Record<string, unknown>).apiUrl, undefined, 'a API fica em /api no próprio site');
    assert.equal(c.allowIndexing, true);
  });

  it('bloqueia indexação quando o site não é o domínio de produção', () => {
    assert.equal(configFromEnv({ CORPORATE_URL: 'http://localhost:5173' }).allowIndexing, false);
    assert.equal(configFromEnv({ CORPORATE_URL: 'https://homolog.zinidtech.com.br' }).allowIndexing, false);
  });

  it('ALLOW_INDEXING sobrescreve o padrão', () => {
    assert.equal(configFromEnv({ CORPORATE_URL: 'https://homolog.exemplo.test', ALLOW_INDEXING: 'true' }).allowIndexing, true);
    assert.equal(configFromEnv({ ALLOW_INDEXING: 'false' }).allowIndexing, false);
    assert.throws(() => configFromEnv({ ALLOW_INDEXING: 'talvez' }), /ALLOW_INDEXING/);
  });

  it('normaliza para a origem, sem barra final nem caminho', () => {
    assert.equal(configFromEnv({ CORPORATE_URL: 'https://zinidtech.com.br/' }).siteUrl, 'https://zinidtech.com.br');
  });

  it('rejeita URLs inválidas ou de outros protocolos', () => {
    assert.throws(() => configFromEnv({ ACADEMY_URL: 'javascript:alert(1)' }), /ACADEMY_URL/);
  });
});
