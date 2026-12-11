import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { backendRoot } from '../db/helpers.ts';
import { parsePrismaSchema } from '../db/prisma-schema.ts';
import { toPublicService, toStringArray } from '../../src/infra/prisma/repositories.ts';

/**
 * O código dos repositórios (src/infra/prisma) não roda aqui (sem Prisma Client).
 * Este teste confere ao menos que cada `prisma.<model>` e cada campo usado existem no schema.prisma.
 */
describe('repositórios Prisma x schema.prisma', () => {
  const { models } = parsePrismaSchema();
  const source = readFileSync(join(backendRoot, 'src', 'infra', 'prisma', 'repositories.ts'), 'utf8');
  const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

  it('todo delegate usado (prisma.xxx) corresponde a uma model', () => {
    const used = [...source.matchAll(/prisma\.(\w+)\.(?:findMany|findFirst|findUnique|create|update|count|upsert)\(/g)].map((m) => m[1] as string);
    assert.ok(used.length >= 6);
    const known = new Set(models.map((m) => lower(m.name)));
    for (const d of used) assert.ok(known.has(d), `prisma.${d} não existe no schema`);
  });

  it('os campos selecionados/gravados existem nas models certas', () => {
    const fieldsOf = (model: string): Set<string> => new Set(models.find((m) => m.name === model)?.fields.map((f) => f.name));
    const service = fieldsOf('CompanyService');
    for (const f of ['slug', 'name', 'summary', 'description', 'benefits', 'applications', 'sortOrder', 'status']) assert.ok(service.has(f), `CompanyService.${f}`);
    const contact = fieldsOf('ContactMessage');
    for (const f of ['name', 'email', 'phone', 'company', 'serviceSlug', 'message', 'consentAt', 'emailSentAt']) assert.ok(contact.has(f), `ContactMessage.${f}`);
    const setting = fieldsOf('CompanySetting');
    for (const f of ['key', 'value']) assert.ok(setting.has(f), `CompanySetting.${f}`);
  });
});

describe('mapeamento de linhas do banco', () => {
  it('JSON malformado vira lista vazia; só textos são mantidos', () => {
    assert.deepEqual(toStringArray(['a', 1, null, 'b']), ['a', 'b']);
    assert.deepEqual(toStringArray({ x: 1 }), []);
    assert.deepEqual(toStringArray(null), []);
  });
  it('serviço público nunca expõe campos internos', () => {
    const dto = toPublicService({ slug: 's', name: 'N', summary: 'R', description: ['p'], benefits: 'x', applications: [], sortOrder: 3, ...{ id: 'secreto', status: 'PUBLISHED' } } as never);
    assert.deepEqual(Object.keys(dto).sort(), ['applications', 'benefits', 'description', 'name', 'order', 'slug', 'summary']);
    assert.equal(dto.order, 3);
    assert.deepEqual(dto.benefits, []);
  });
});
