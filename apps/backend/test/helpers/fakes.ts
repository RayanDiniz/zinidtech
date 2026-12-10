import type { Config } from '../../src/config.ts';
import { createCore, type ApiCore } from '../../src/http/core.ts';
import type { ApiRequest, ApiResponse } from '../../src/http/types.ts';
import { silentLogger, type Logger } from '../../src/logger.ts';
import type { ContactRepository, HealthRepository, MailMessage, Mailer, NewContactMessage, PublicService, ServiceRepository, SettingsRepository } from '../../src/ports.ts';
import { buildRoutes } from '../../src/routes.ts';
import { createAuthenticator } from '../../src/modules/auth/service.ts';
import { CpfProtector } from '../../src/security/cpf-protection.ts';
import { FakeCatalogStore } from './catalog-fakes.ts';
import { FakeExamStore } from './exam-fakes.ts';
import { FakeOrderStore } from './order-fakes.ts';
import { FakeCertStore } from './cert-fakes.ts';
import { FakeAdminSite, FakeMetrics } from './admin-fakes.ts';
import { FakeGateway } from './fake-gateway.ts';
import { createGatewayRegistry } from '../../src/payments/registry.ts';
import { FakeAudit, FakeAuthRepo, FakeHasher } from './auth-fakes.ts';

export const SERVICES: PublicService[] = [
  { slug: 'desenvolvimento-de-sistemas', name: 'Desenvolvimento de sistemas', summary: 'Resumo A', description: ['p1'], benefits: ['b1'], applications: ['a1'], order: 1 },
  { slug: 'consultoria', name: 'Consultoria', summary: 'Resumo B', description: [], benefits: [], applications: [], order: 2 },
];

export class FakeServices implements ServiceRepository {
  items = [...SERVICES];
  async listPublished(p: { skip: number; take: number }) {
    return { items: this.items.slice(p.skip, p.skip + p.take), total: this.items.length };
  }
  async findPublishedBySlug(slug: string) {
    return this.items.find((s) => s.slug === slug) ?? null;
  }
  async publishedSlugs() {
    return this.items.map((s) => s.slug);
  }
}

export class FakeContacts implements ContactRepository {
  saved: (NewContactMessage & { id: string; emailSentAt?: Date })[] = [];
  failCreate = false;
  async create(data: NewContactMessage) {
    if (this.failCreate) throw Object.assign(new Error('falha com dado pessoal maria@exemplo.com.br'), { code: 'P1001' });
    const id = `id-${this.saved.length + 1}`;
    this.saved.push({ ...data, id });
    return { id };
  }
  async markEmailSent(id: string, at: Date) {
    const row = this.saved.find((s) => s.id === id);
    if (row) row.emailSentAt = at;
  }
}

export class FakeMailer implements Mailer {
  sent: MailMessage[] = [];
  fail = false;
  async send(m: MailMessage) {
    if (this.fail) throw new Error('smtp caiu para maria@exemplo.com.br');
    this.sent.push(m);
  }
}

export class FakeHealth implements HealthRepository {
  fail = false;
  hang = false;
  async ping() {
    if (this.fail) throw new Error('db');
    if (this.hang) await new Promise(() => {});
  }
}

export const settingsFake: SettingsRepository = { listPublic: async () => ({ tagline: 'Texto público' }) };

export const baseConfig: Pick<Config, 'corporateOrigin' | 'academyOrigin' | 'extraOrigins' | 'rateLimit' | 'env'> = {
  env: 'production',
  corporateOrigin: 'https://zinidtech.com.br',
  academyOrigin: 'https://cursos.zinidtech.com.br',
  extraOrigins: ['http://localhost:5173'],
  rateLimit: { windowMs: 60_000, globalMax: 100, contactMax: 3, loginMax: 1000, authMax: 1000 },
};

export interface Harness {
  core: ApiCore;
  openapi: Record<string, unknown>;
  contacts: FakeContacts;
  mailer: FakeMailer;
  services: FakeServices;
  health: FakeHealth;
  authRepo: FakeAuthRepo;
  store: FakeCatalogStore;
  examStore: FakeExamStore;
  orderStore: FakeOrderStore;
  certStore: FakeCertStore;
  gateway: FakeGateway;
  adminSite: FakeAdminSite;
  metrics: FakeMetrics;
  audit: FakeAudit;
  hasher: FakeHasher;
  /** Aguarda os envios de e-mail feitos em segundo plano. */
  flush(): Promise<void>;
  logs: { event: string; fields: Record<string, unknown> }[];
  clock: { t: number };
  call(method: string, path: string, opts?: Partial<ApiRequest>): Promise<ApiResponse>;
  post(body: unknown, opts?: Partial<ApiRequest>): Promise<ApiResponse>;
}

export function harness(over: { config?: Partial<typeof baseConfig>; minFillMs?: number; mailer?: boolean; gateway?: boolean; swagger?: boolean; healthTimeoutMs?: number } = {}): Harness {
  const clock = { t: Date.UTC(2026, 0, 1, 12, 0, 0) };
  const logs: Harness['logs'] = [];
  const log: Logger = {
    debug: () => {},
    info: (event, fields) => logs.push({ event, fields: fields ?? {} }),
    warn: (event, fields) => logs.push({ event, fields: fields ?? {} }),
    error: (event, fields) => logs.push({ event, fields: fields ?? {} }),
  };
  const contacts = new FakeContacts();
  const mailer = new FakeMailer();
  const services = new FakeServices();
  const health = new FakeHealth();
  const config = { ...baseConfig, ...over.config };
  const authRepo = new FakeAuthRepo(clock);
  const audit = new FakeAudit();
  const hasher = new FakeHasher();
  const cpf = new CpfProtector({ encryptionKeyBase64: Buffer.alloc(32, 1).toString('base64'), hashKeyBase64: Buffer.alloc(32, 2).toString('base64') });
  const store = new FakeCatalogStore(clock);
  const examStore = new FakeExamStore(store);
  const orderStore = new FakeOrderStore(store, authRepo);
  const certStore = new FakeCertStore(store, examStore, orderStore, authRepo);
  const adminSite = new FakeAdminSite(clock);
  const metrics = new FakeMetrics();
  const gateway = new FakeGateway(() => new Date(clock.t));
  const gateways = createGatewayRegistry(over.gateway === false ? [] : [gateway]);
  const pending: Promise<unknown>[] = [];
  const authDeps = {
    auth: authRepo,
    audit,
    hasher,
    cpf,
    mailer: over.mailer === false ? null : mailer,
    mailFrom: 'ZinidTech <nao-responda@zinidtech.com.br>',
    settings: {
      accessSecret: 'a'.repeat(40),
      tokenSecret: 'b'.repeat(40),
      accessTtlSeconds: 900,
      refreshTtlSeconds: 30 * 86400,
      emailVerificationTtlSeconds: 86400,
      passwordResetTtlSeconds: 1800,
      maxFailedLogins: 3,
      lockMinutes: 15,
      issuer: 'zinidtech-api',
      audience: 'zinidtech-clients',
      frontendUrl: 'https://cursos.zinidtech.com.br',
      privacyPolicyVersion: null,
    },
    now: () => new Date(clock.t),
    log,
    background: (w: Promise<unknown>) => void pending.push(w),
  };
  const { routes, openapi } = buildRoutes({
    auth: authDeps,
    admin: { site: adminSite, metrics, audit, log, now: () => new Date(clock.t) },
    users: { auth: authRepo, users: authRepo, audit, cpf, log },
    catalog: { catalog: store, audit, log, now: () => new Date(clock.t) },
    learning: { learning: store, now: () => new Date(clock.t) },
    exams: { exams: examStore, learning: store, audit, log, now: () => new Date(clock.t) },
    orders: { orders: orderStore, catalog: store, gateways, cpf, audit, log, now: () => new Date(clock.t), orderTtlHours: 48 },
    enrollments: { orders: orderStore, catalog: store, audit, log, now: () => new Date(clock.t) },
    certificates: { certs: certStore, audit, log, now: () => new Date(clock.t), academyOrigin: 'https://cursos.zinidtech.com.br' },
    contact: {
      contacts,
      services,
      mailer: over.mailer === false ? null : mailer,
      mail: { from: 'ZinidTech <nao-responda@zinidtech.com.br>', to: 'equipe@zinidtech.com.br' },
      minFillMs: over.minFillMs ?? 2000,
      now: () => new Date(clock.t),
      log,
    },
    services,
    settings: settingsFake,
    health,
    startedAt: clock.t - 5000,
    now: () => clock.t,
    swaggerEnabled: over.swagger ?? true,
    version: '0.1.0',
    serverUrl: '/',
  });
  const core = createCore({ config, routes, log, now: () => clock.t, authenticate: createAuthenticator(authDeps) });
  let n = 0;
  const call = (method: string, path: string, opts: Partial<ApiRequest> = {}): Promise<ApiResponse> =>
    core.handle({ method, path, query: {}, headers: {}, body: undefined, ip: '203.0.113.7', requestId: `req-${++n}`, ...opts });
  return {
    core, openapi, contacts, mailer, services, health, logs, clock, call, authRepo, store, examStore, orderStore, certStore, gateway, adminSite, metrics, audit, hasher,
    flush: async () => void (await Promise.allSettled(pending.splice(0))),
    post: (body, opts = {}) => call('POST', '/api/v1/contact', { headers: { 'content-type': 'application/json', origin: 'https://zinidtech.com.br' }, body, ...opts }),
  };
}

export const validContact = (over: Record<string, unknown> = {}): Record<string, unknown> => ({
  name: 'Maria Souza',
  email: 'maria@exemplo.com.br',
  phone: '(98) 91234-5678',
  company: '',
  service: 'geral',
  message: 'Gostaria de um orçamento.',
  consent: true,
  website: '',
  startedAt: Date.UTC(2026, 0, 1, 11, 59, 0),
  ...over,
});

export { silentLogger };
