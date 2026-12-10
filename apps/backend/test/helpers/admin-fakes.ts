import type {
  AdminCompanyService,
  AdminCompanyServiceWrite,
  AdminContactMessage,
  AdminMetricsRepository,
  AdminSetting,
  AdminSiteRepository,
  AuditFilter,
  AuditRow,
  ContactStatus,
  DashboardData,
  SalesReportData,
} from '../../src/ports.ts';

export class FakeAdminSite implements AdminSiteRepository {
  services: AdminCompanyService[] = [];
  messages: AdminContactMessage[] = [];
  settings = new Map<string, AdminSetting>();
  private n = 0;
  private readonly clock: { t: number };
  constructor(clock: { t: number }) {
    this.clock = clock;
  }
  private id = (): string => `00000000-0000-4000-8000-${String(++this.n).padStart(12, '0')}`;
  async listServices() {
    return [...this.services].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }
  async findService(id: string) {
    return this.services.find((s) => s.id === id) ?? null;
  }
  async createService(slug: string, data: AdminCompanyServiceWrite) {
    if (this.services.some((s) => s.slug === slug)) return null;
    const now = new Date(this.clock.t);
    const s: AdminCompanyService = { id: this.id(), slug, ...data, createdAt: now, updatedAt: now };
    this.services.push(s);
    return s;
  }
  async updateService(id: string, patch: Partial<AdminCompanyServiceWrite>) {
    const s = this.services.find((x) => x.id === id);
    if (!s) return null;
    Object.assign(s, patch, { updatedAt: new Date(this.clock.t) });
    return s;
  }
  async deleteService(id: string) {
    const i = this.services.findIndex((s) => s.id === id);
    if (i < 0) return false;
    this.services.splice(i, 1);
    return true;
  }
  addMessage(over: Partial<AdminContactMessage> = {}): AdminContactMessage {
    const m: AdminContactMessage = {
      id: this.id(), name: 'Maria Souza', email: 'maria@exemplo.com.br', phone: '(98) 91234-5678', company: null, serviceSlug: 'geral',
      message: 'Gostaria de um orçamento.', status: 'NEW', emailSentAt: null, createdAt: new Date(this.clock.t), ...over,
    };
    this.messages.push(m);
    return m;
  }
  async listMessages(filter: { status?: ContactStatus }, p: { skip: number; take: number }) {
    const all = this.messages.filter((m) => !filter.status || m.status === filter.status).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return { items: all.slice(p.skip, p.skip + p.take), total: all.length };
  }
  async setMessageStatus(id: string, status: ContactStatus) {
    const m = this.messages.find((x) => x.id === id);
    if (!m) return null;
    m.status = status;
    return m;
  }
  async listSettings() {
    return [...this.settings.values()].sort((a, b) => a.key.localeCompare(b.key));
  }
  async putSetting(key: string, value: unknown) {
    const s = { key, value, updatedAt: new Date(this.clock.t) };
    this.settings.set(key, s);
    return s;
  }
  async deleteSetting(key: string) {
    return this.settings.delete(key);
  }
}

export const EMPTY_DASHBOARD: DashboardData = {
  generatedAt: '2026-01-01T12:00:00.000Z',
  students: { total: 0, active: 0, newLast30Days: 0 },
  courses: { total: 0, published: 0, draft: 0, archived: 0 },
  enrollments: { total: 0, active: 0, newLast30Days: 0 },
  sales: { paidOrders: 0, revenueCents: 0, last30DaysOrders: 0, last30DaysCents: 0, refundedOrders: 0, refundedCents: 0 },
  pendingPayments: { orders: 0, cents: 0 },
  certificates: { issued: 0, revoked: 0 },
  contactMessages: { new: 0 },
  topCourses: [],
};

/**
 * As contas de verdade ficam no SQL (testadas em PostgreSQL real). Aqui o fake devolve números fixos e
 * registra os argumentos recebidos, para provar que a camada HTTP valida e repassa corretamente.
 */
export class FakeMetrics implements AdminMetricsRepository {
  dashboardData: DashboardData = EMPTY_DASHBOARD;
  dashboardCalls: Date[] = [];
  reportCalls: { from: string; to: string; group: string }[] = [];
  audit: AuditRow[] = [];
  auditCalls: AuditFilter[] = [];
  async dashboard(now: Date) {
    this.dashboardCalls.push(now);
    return this.dashboardData;
  }
  async salesReport(from: string, to: string, group: 'day' | 'month'): Promise<SalesReportData> {
    this.reportCalls.push({ from, to, group });
    return { from, to, group, rows: [], totals: { paidOrders: 0, revenueCents: 0, refundedOrders: 0, refundedCents: 0 }, topCourses: [] };
  }
  async listAudit(filter: AuditFilter, p: { skip: number; take: number }) {
    this.auditCalls.push(filter);
    const items = this.audit.filter((a) => (!filter.action || a.action === filter.action) && (!filter.entityType || a.entityType === filter.entityType) && (!filter.actorUserId || a.actorUserId === filter.actorUserId));
    return { items: items.slice(p.skip, p.skip + p.take), total: items.length };
  }
}
