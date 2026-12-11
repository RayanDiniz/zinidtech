import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ConfigError, loadConfig } from '../../src/config.ts';

const base = { DATABASE_URL: 'postgresql://u:senha-secreta@localhost:5432/db' };

describe('loadConfig', () => {
  it('aplica padrões seguros', () => {
    const c = loadConfig(base);
    assert.equal(c.env, 'development');
    assert.equal(c.port, 3000);
    assert.equal(c.corporateOrigin, 'https://zinidtech.com.br');
    assert.equal(c.smtp, null);
    assert.equal(c.swaggerEnabled, true);
    assert.equal(c.trustProxy, 0);
    assert.deepEqual(c.extraOrigins, []);
  });

  it('exige DATABASE_URL de PostgreSQL', () => {
    assert.throws(() => loadConfig({}), ConfigError);
    assert.throws(() => loadConfig({ DATABASE_URL: 'mysql://x' }), /DATABASE_URL/);
  });

  it('nunca inclui valores (senhas) na mensagem de erro', () => {
    try {
      loadConfig({ DATABASE_URL: 'mysql://u:senha-secreta@h/db' });
      assert.fail('deveria lançar');
    } catch (e) {
      assert.ok(e instanceof ConfigError);
      assert.ok(!e.message.includes('senha-secreta'));
    }
  });

  it('trata variável vazia como ausente (padrão do .env.example)', () => {
    const c = loadConfig({ ...base, SMTP_USER: '', SMTP_PASSWORD: '', SMTP_HOST: '', CONTACT_TO: '' });
    assert.equal(c.smtp, null);
    assert.equal(c.contactTo, null);
  });

  it('normaliza origens do CORS e recusa "*" e origens inválidas', () => {
    const c = loadConfig({ ...base, CORS_ALLOWED_ORIGINS: 'http://localhost:5173/, https://app.exemplo.com/caminho' });
    assert.deepEqual(c.extraOrigins, ['http://localhost:5173', 'https://app.exemplo.com']);
    assert.throws(() => loadConfig({ ...base, CORS_ALLOWED_ORIGINS: '*' }), /não é permitido/);
    assert.throws(() => loadConfig({ ...base, CORS_ALLOWED_ORIGINS: 'ftp://x.com' }), /origem inválida/);
  });

  it('em produção exige https e desliga o Swagger por padrão', () => {
    assert.throws(() => loadConfig({ ...base, NODE_ENV: 'production', CORPORATE_URL: 'http://zinidtech.com.br' }), /https/);
    const c = loadConfig({ ...base, NODE_ENV: 'production' });
    assert.equal(c.swaggerEnabled, false);
    assert.equal(loadConfig({ ...base, NODE_ENV: 'production', SWAGGER_ENABLED: 'true' }).swaggerEnabled, true);
  });

  it('SMTP exige destinatário e usuário/senha juntos', () => {
    assert.throws(() => loadConfig({ ...base, SMTP_HOST: 'smtp.x.com' }), /CONTACT_TO/);
    assert.throws(() => loadConfig({ ...base, SMTP_HOST: 'smtp.x.com', CONTACT_TO: 'a@b.com', SMTP_USER: 'u' }), /juntos/);
    const c = loadConfig({ ...base, SMTP_HOST: 'localhost', SMTP_PORT: '1025', CONTACT_TO: 'equipe@zinidtech.com.br' });
    assert.deepEqual(c.smtp, { host: 'localhost', port: 1025, secure: false });
  });

  it('valida faixas numéricas', () => {
    assert.throws(() => loadConfig({ ...base, API_PORT: '70000' }), /API_PORT/);
    assert.throws(() => loadConfig({ ...base, RATE_LIMIT_CONTACT_MAX: '0' }), /RATE_LIMIT_CONTACT_MAX/);
    assert.equal(loadConfig({ ...base, API_PORT: '8080' }).port, 8080);
  });
  it('não aceita mais variáveis da Academy (são ignoradas, não exigidas)', () => {
    const c = loadConfig({ ...base, JWT_ACCESS_SECRET: 'x', ACADEMY_URL: 'https://cursos.zinidtech.com.br' }) as unknown as Record<string, unknown>;
    assert.equal(c.auth, undefined);
    assert.equal(c.academyOrigin, undefined);
  });
});
