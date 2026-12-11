import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createTestDb, postgresAvailable, type TestDb } from './helpers.ts';

const available = postgresAvailable();
const skip = available ? false : 'PostgreSQL indisponível (defina PGHOST/PGPORT/PGUSER); testes de banco não executados';

describe('banco institucional: constraints e integridade', { skip }, () => {
  let db: TestDb;

  before(() => {
    db = createTestDb();
  });
  after(() => db?.drop());

  /** Afirma que o SQL é recusado pelo banco, citando (parte de) o nome da constraint violada. */
  function rejects(sql: string, constraint: RegExp | string): void {
    const r = db.run(sql);
    assert.equal(r.ok, false, `o banco aceitou SQL que deveria recusar:\n${sql}`);
    const re = typeof constraint === 'string' ? new RegExp(constraint) : constraint;
    assert.match(r.stderr, re);
  }
  function accepts(sql: string): void {
    const r = db.run(sql);
    assert.equal(r.ok, true, `o banco recusou SQL válido:\n${r.stderr}\n${sql}`);
  }

  describe('estrutura', () => {
    it('cria só as 3 tabelas institucionais (nada da Academy)', () => {
      const names = db.rows(`select table_name from information_schema.tables where table_schema='public' order by 1`).map((r) => r[0]);
      assert.deepEqual(names, ['company_services', 'company_settings', 'contact_messages']);
    });

    it('todas as colunas e tabelas usam snake_case', () => {
      const bad = db.rows(
        `select table_name||'.'||column_name from information_schema.columns
         where table_schema='public' and (column_name !~ '^[a-z][a-z0-9_]*$' or table_name !~ '^[a-z][a-z0-9_]*$')`,
      );
      assert.deepEqual(bad, []);
    });

    it('updated_at é atualizado automaticamente', () => {
      accepts(`insert into company_settings (key, value) values ('public.teste', '1')`);
      db.scalar(`update company_settings set updated_at = now() - interval '1 day' where key='public.teste' returning 1`);
      // o gatilho sobrescreve: a data volta a ser "agora"
      assert.equal(db.scalar(`select (updated_at > now() - interval '1 minute')::text from company_settings where key='public.teste'`), 'true');
    });
  });

  describe('institucional', () => {
    it('serviços: slug válido, "geral" reservado, resumo até 300, listas em JSON array', () => {
      accepts(`insert into company_services (slug, name, summary) values ('desenvolvimento', 'Dev', 'ok')`.replace('desenvolvimento', 'desenvolvimento-de-sistemas'));
      rejects(`insert into company_services (slug, name, summary) values ('desenvolvimento-de-sistemas', 'Dev', 'ok')`, 'company_services_slug_key');
      rejects(`insert into company_services (slug, name, summary) values ('Slug Ruim', 'x', 'ok')`, 'company_services_slug_check');
      rejects(`insert into company_services (slug, name, summary) values ('geral', 'x', 'ok')`, 'company_services_slug_check');
      rejects(`insert into company_services (slug, name, summary) values ('longo', 'x', '${'a'.repeat(301)}')`, 'company_services_summary_check');
      rejects(`insert into company_services (slug, name, summary, benefits) values ('b1', 'x', 'ok', '{"a":1}')`, 'company_services_arrays_check');
    });

    it('serviço nasce como rascunho', () => {
      assert.equal(db.scalar(`select status from company_services where slug='desenvolvimento-de-sistemas'`), 'DRAFT');
    });

    it('configurações: chave em formato estável', () => {
      accepts(`insert into company_settings (key, value) values ('contact.email', '"x@y.com"')`);
      rejects(`insert into company_settings (key, value) values ('Chave Ruim', '1')`, 'company_settings_key_check');
    });

    it('mensagens de contato seguem as mesmas regras do formulário', () => {
      const base = (over: Record<string, string>): string => {
        const v = { name: 'Maria Souza', email: 'maria@example.com', phone: '+5511999998888', service: 'geral', message: 'Mensagem de teste válida', ...over };
        return `insert into contact_messages (name, email, phone, service_slug, message, consent_at) values ('${v.name}', '${v.email}', '${v.phone}', '${v.service}', '${v.message}', now())`;
      };
      accepts(base({}));
      accepts(base({ service: 'desenvolvimento-de-sistemas' }));
      rejects(base({ name: 'A' }), 'contact_messages_name_check');
      rejects(base({ message: 'curta' }), 'contact_messages_message_check');
      rejects(base({ service: 'Serviço Inválido' }), 'contact_messages_service_slug_check');
      rejects(`insert into contact_messages (name, email, phone, service_slug, message) values ('Maria', 'm@e.com', '+5511999998888', 'geral', 'mensagem válida aqui')`, /consent_at/);
    });
  });
});
