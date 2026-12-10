import { z } from 'zod';
import { conflict, notFound, validationError } from '../../http/errors.ts';
import { paginationMeta, parsePagination } from '../../http/pagination.ts';
import { validate } from '../../http/validate.ts';
import type { Logger } from '../../logger.ts';
import type { AdminCompanyService, AdminContactMessage, AdminMetricsRepository, AdminSetting, AdminSiteRepository, AuditFilter, AuditLog, AuditRow, ContactStatus } from '../../ports.ts';

export interface AdminDeps {
  site: AdminSiteRepository;
  metrics: AdminMetricsRepository;
  audit: AuditLog;
  log: Logger;
  now: () => Date;
}
export interface Actor {
  userId: string;
  ip?: string | null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const one = (v: string | string[] | undefined): string | undefined => (Array.isArray(v) ? v[0] : v);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_REPORT_DAYS_BY_DAY = 366;
const MAX_REPORT_DAYS_BY_MONTH = 366 * 5;

async function audit(deps: AdminDeps, actor: Actor, action: string, entityType: string, entityId: string | undefined, metadata?: Record<string, string | number | boolean | null>): Promise<void> {
  try {
    await deps.audit.record({ actorUserId: actor.userId, action, entityType, ...(entityId ? { entityId } : {}), ...(metadata ? { metadata } : {}), ip: actor.ip ?? null });
  } catch (err) {
    deps.log.error('audit.failed', { action, error: err instanceof Error ? err.name : 'desconhecido' });
  }
}

// ---------------------------------------------------------------------------
// Painel e relatórios
// ---------------------------------------------------------------------------
export const getDashboard = (deps: AdminDeps) => deps.metrics.dashboard(deps.now());

function validDate(s: string): boolean {
  if (!DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Hoje, no horário de Brasília (UTC−3, sem horário de verão desde 2019). */
export function brasiliaToday(now: Date): string {
  return new Date(now.getTime() - 3 * 3600_000).toISOString().slice(0, 10);
}

export async function getSalesReport(deps: AdminDeps, query: Record<string, string | string[] | undefined>) {
  const errors: Record<string, string> = {};
  const group = one(query.groupBy) ?? 'day';
  if (group !== 'day' && group !== 'month') errors.groupBy = 'Use day ou month.';
  const today = brasiliaToday(deps.now());
  const to = one(query.to) ?? today;
  if (!validDate(to)) errors.to = 'Data inválida (use AAAA-MM-DD).';
  const given = one(query.from);
  if (given !== undefined && !validDate(given)) errors.from = 'Data inválida (use AAAA-MM-DD).';
  if (Object.keys(errors).length > 0) throw validationError(errors);
  const from = given ?? new Date(Date.parse(`${to}T00:00:00Z`) - 29 * 86400_000).toISOString().slice(0, 10);
  const span = Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400_000) + 1;
  if (span < 1) throw validationError({ to: 'A data final não pode ser anterior à inicial.' });
  const max = group === 'month' ? MAX_REPORT_DAYS_BY_MONTH : MAX_REPORT_DAYS_BY_DAY;
  if (span > max) throw validationError({ from: group === 'month' ? 'O período máximo é de 5 anos.' : 'O período máximo por dia é de 366 dias; use groupBy=month para períodos maiores.' });
  return deps.metrics.salesReport(from, to, group as 'day' | 'month');
}

// ---------------------------------------------------------------------------
// Auditoria (somente leitura)
// ---------------------------------------------------------------------------
const AUDIT_TOKEN = /^[A-Za-z0-9_.:-]{1,80}$/;
export function auditDto(a: AuditRow) {
  return { id: a.id, actorUserId: a.actorUserId, action: a.action, entityType: a.entityType, entityId: a.entityId, metadata: a.metadata, ip: a.ip, createdAt: a.createdAt.toISOString() };
}
export async function listAudit(deps: AdminDeps, query: Record<string, string | string[] | undefined>) {
  const p = parsePagination(query, { pageSize: 50 });
  const errors: Record<string, string> = {};
  const filter: AuditFilter = {};
  for (const k of ['action', 'entityType', 'entityId'] as const) {
    const v = one(query[k]);
    if (v === undefined || v === '') continue;
    if (!AUDIT_TOKEN.test(v)) errors[k] = 'Valor inválido.';
    else filter[k] = v;
  }
  const actor = one(query.actorUserId);
  if (actor) {
    if (!UUID.test(actor)) errors.actorUserId = 'Identificador inválido.';
    else filter.actorUserId = actor;
  }
  if (Object.keys(errors).length > 0) throw validationError(errors);
  const r = await deps.metrics.listAudit(filter, p);
  return { items: r.items.map(auditDto), meta: paginationMeta(p, r.total) };
}

// ---------------------------------------------------------------------------
// Serviços da empresa
// ---------------------------------------------------------------------------
const text = (max: number) => z.string().trim().min(1).max(max);
const list = (maxItems: number, maxLen: number) => z.array(text(maxLen)).max(maxItems);
const serviceShape = {
  name: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(10).max(300),
  description: list(20, 2000),
  benefits: list(20, 300),
  applications: list(20, 300),
  status: z.enum(['DRAFT', 'PUBLISHED']),
  sortOrder: z.number().int().min(0).max(10_000),
};
const createServiceSchema = z
  .object({
    slug: z.string().max(80).regex(SLUG_RE, 'Use letras minúsculas, números e hífens (ex.: desenvolvimento-de-sistemas).'),
    ...serviceShape,
    description: serviceShape.description.default([]),
    benefits: serviceShape.benefits.default([]),
    applications: serviceShape.applications.default([]),
    status: serviceShape.status.default('DRAFT'),
    sortOrder: serviceShape.sortOrder.default(0),
  })
  .strict();
const updateServiceSchema = z.object(serviceShape).partial().strict();

export function serviceDto(s: AdminCompanyService) {
  return {
    id: s.id,
    slug: s.slug,
    name: s.name,
    summary: s.summary,
    description: s.description,
    benefits: s.benefits,
    applications: s.applications,
    status: s.status,
    sortOrder: s.sortOrder,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

function assertUuid(id: string, what: string): void {
  if (!UUID.test(id)) throw notFound(`${what} não encontrado.`);
}

export async function listServices(deps: AdminDeps) {
  return (await deps.site.listServices()).map(serviceDto);
}
export async function getService(deps: AdminDeps, id: string) {
  assertUuid(id, 'Serviço');
  const s = await deps.site.findService(id);
  if (s === null) throw notFound('Serviço não encontrado.');
  return serviceDto(s);
}
export async function createService(deps: AdminDeps, actor: Actor, body: unknown) {
  const { slug, ...data } = validate(createServiceSchema, body);
  const created = await deps.site.createService(slug, data);
  if (created === null) throw conflict('Já existe um serviço com este endereço (slug).');
  await audit(deps, actor, 'site.service_created', 'company_service', created.id, { slug, status: created.status });
  return serviceDto(created);
}
export async function updateService(deps: AdminDeps, actor: Actor, id: string, body: unknown) {
  assertUuid(id, 'Serviço');
  const patch = validate(updateServiceSchema, body);
  if (Object.keys(patch).length === 0) throw validationError({ body: 'Informe ao menos um campo para alterar.' });
  const before = await deps.site.findService(id);
  if (before === null) throw notFound('Serviço não encontrado.');
  const wasStatus = before.status; // guardado antes: o repositório pode devolver o mesmo objeto, já alterado
  const updated = await deps.site.updateService(id, patch);
  if (updated === null) throw notFound('Serviço não encontrado.');
  const published = wasStatus !== updated.status ? (updated.status === 'PUBLISHED' ? 'site.service_published' : 'site.service_unpublished') : 'site.service_updated';
  await audit(deps, actor, published, 'company_service', id, { slug: updated.slug, fields: Object.keys(patch).join(',') });
  return serviceDto(updated);
}
export async function deleteService(deps: AdminDeps, actor: Actor, id: string) {
  assertUuid(id, 'Serviço');
  const before = await deps.site.findService(id);
  if (before === null || !(await deps.site.deleteService(id))) throw notFound('Serviço não encontrado.');
  await audit(deps, actor, 'site.service_deleted', 'company_service', id, { slug: before.slug });
  return { id };
}

// ---------------------------------------------------------------------------
// Mensagens de contato
// ---------------------------------------------------------------------------
const CONTACT_STATUSES = ['NEW', 'READ', 'ANSWERED', 'SPAM'] as const;
const messageStatusSchema = z.object({ status: z.enum(CONTACT_STATUSES) }).strict();

export function messageDto(m: AdminContactMessage) {
  return {
    id: m.id,
    name: m.name,
    email: m.email,
    phone: m.phone,
    company: m.company,
    serviceSlug: m.serviceSlug,
    message: m.message,
    status: m.status,
    emailSent: m.emailSentAt !== null,
    createdAt: m.createdAt.toISOString(),
  };
}
export async function listMessages(deps: AdminDeps, query: Record<string, string | string[] | undefined>) {
  const p = parsePagination(query);
  const status = one(query.status);
  if (status && !(CONTACT_STATUSES as readonly string[]).includes(status)) throw validationError({ status: 'Situação inválida.' });
  const r = await deps.site.listMessages(status ? { status: status as ContactStatus } : {}, p);
  return { items: r.items.map(messageDto), meta: paginationMeta(p, r.total) };
}
export async function changeMessageStatus(deps: AdminDeps, actor: Actor, id: string, body: unknown) {
  assertUuid(id, 'Mensagem');
  const { status } = validate(messageStatusSchema, body);
  const m = await deps.site.setMessageStatus(id, status);
  if (m === null) throw notFound('Mensagem não encontrada.');
  // Sem nome, e-mail ou texto da mensagem na trilha: só o identificador e a nova situação.
  await audit(deps, actor, 'site.contact_status_changed', 'contact_message', id, { status });
  return messageDto(m);
}

// ---------------------------------------------------------------------------
// Configurações do site
// ---------------------------------------------------------------------------
/** Só estes dois grupos podem ser mexidos por aqui. `public.*` é servido a qualquer visitante em /site/content. */
export const SETTING_KEY_RE = /^(public|company)\.[a-z0-9][a-z0-9_.-]{0,78}$/;
const MAX_SETTING_BYTES = 20_000;
const settingSchema = z.object({ value: z.unknown() }).strict();

export function settingDto(s: AdminSetting) {
  return { key: s.key, value: s.value, public: s.key.startsWith('public.'), updatedAt: s.updatedAt.toISOString() };
}
function checkKey(key: string): void {
  if (!SETTING_KEY_RE.test(key)) throw validationError({ key: 'Use public.<nome> ou company.<nome> (minúsculas, números, ponto, hífen e sublinhado).' });
}
export async function listSettings(deps: AdminDeps) {
  return (await deps.site.listSettings()).map(settingDto);
}
export async function putSetting(deps: AdminDeps, actor: Actor, key: string, body: unknown) {
  checkKey(key);
  const { value } = validate(settingSchema, body);
  if (value === undefined || value === null) throw validationError({ value: 'Informe um valor (para remover a configuração, use DELETE).' });
  let size: number;
  try {
    size = Buffer.byteLength(JSON.stringify(value), 'utf8');
  } catch {
    throw validationError({ value: 'Valor inválido.' });
  }
  if (size > MAX_SETTING_BYTES) throw validationError({ value: `O valor excede ${MAX_SETTING_BYTES} bytes.` });
  const saved = await deps.site.putSetting(key, value);
  await audit(deps, actor, 'site.setting_saved', 'company_setting', key, { bytes: size });
  return settingDto(saved);
}
export async function deleteSetting(deps: AdminDeps, actor: Actor, key: string) {
  checkKey(key);
  if (!(await deps.site.deleteSetting(key))) throw notFound('Configuração não encontrada.');
  await audit(deps, actor, 'site.setting_deleted', 'company_setting', key);
  return { key };
}
