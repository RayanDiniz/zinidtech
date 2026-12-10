import type { PrismaClient } from '@prisma/client';
import type {
  AdminCompanyService,
  AdminCompanyServiceWrite,
  AdminContactMessage,
  AdminMetricsRepository,
  AdminSetting,
  AdminSiteRepository,
  AuditRow,
  DashboardData,
  SalesReportData,
} from '../../ports.ts';
import { toStringArray } from './repositories.ts';

/**
 * Repositórios do painel (Fase 11). As contas do painel e do relatório são as funções `admin_dashboard` e
 * `admin_sales_report` da migração `20260107000000_admin_reports` (testadas em PostgreSQL real, com datas fixas).
 * Ainda não foram executados através do Prisma Client neste ambiente.
 */
const isCode = (err: unknown, code: string): boolean => typeof err === 'object' && err !== null && (err as { code?: unknown }).code === code;

interface ServiceRow {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: unknown;
  benefits: unknown;
  applications: unknown;
  status: 'DRAFT' | 'PUBLISHED';
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}
const toService = (r: ServiceRow): AdminCompanyService => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  summary: r.summary,
  description: toStringArray(r.description),
  benefits: toStringArray(r.benefits),
  applications: toStringArray(r.applications),
  status: r.status,
  sortOrder: r.sortOrder,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
});

export function createAdminSiteRepository(prisma: PrismaClient): AdminSiteRepository {
  const ORDER = [{ sortOrder: 'asc' as const }, { name: 'asc' as const }];
  const keyScope = { OR: [{ key: { startsWith: 'public.' } }, { key: { startsWith: 'company.' } }] };
  return {
    async listServices() {
      return (await prisma.companyService.findMany({ orderBy: ORDER })).map(toService);
    },
    async findService(id) {
      const r = await prisma.companyService.findUnique({ where: { id } });
      return r === null ? null : toService(r);
    },
    async createService(slug, data: AdminCompanyServiceWrite) {
      try {
        return toService(await prisma.companyService.create({ data: { slug, ...data } }));
      } catch (err) {
        if (isCode(err, 'P2002')) return null;
        throw err;
      }
    },
    async updateService(id, patch) {
      try {
        return toService(await prisma.companyService.update({ where: { id }, data: patch }));
      } catch (err) {
        if (isCode(err, 'P2025')) return null;
        throw err;
      }
    },
    async deleteService(id) {
      return (await prisma.companyService.deleteMany({ where: { id } })).count > 0;
    },
    async listMessages(filter, p) {
      const where = filter.status ? { status: filter.status } : {};
      const [rows, total] = await Promise.all([
        prisma.contactMessage.findMany({ where, orderBy: { createdAt: 'desc' }, skip: p.skip, take: p.take }),
        prisma.contactMessage.count({ where }),
      ]);
      return { items: rows as AdminContactMessage[], total };
    },
    async setMessageStatus(id, status) {
      try {
        return (await prisma.contactMessage.update({ where: { id }, data: { status } })) as AdminContactMessage;
      } catch (err) {
        if (isCode(err, 'P2025')) return null;
        throw err;
      }
    },
    async listSettings() {
      const rows = await prisma.companySetting.findMany({ where: keyScope, orderBy: { key: 'asc' } });
      return rows.map((r: { key: string; value: unknown; updatedAt: Date }): AdminSetting => ({ key: r.key, value: r.value, updatedAt: r.updatedAt }));
    },
    async putSetting(key, value) {
      const json = value as never;
      const r = await prisma.companySetting.upsert({ where: { key }, create: { key, value: json }, update: { value: json } });
      return { key: r.key, value: r.value, updatedAt: r.updatedAt };
    },
    async deleteSetting(key) {
      return (await prisma.companySetting.deleteMany({ where: { key, ...keyScope } })).count > 0;
    },
  };
}

export function createAdminMetricsRepository(prisma: PrismaClient): AdminMetricsRepository {
  return {
    async dashboard(now) {
      const rows = await prisma.$queryRaw<{ j: string }[]>`SELECT admin_dashboard(${now}::timestamptz)::text AS j`;
      return JSON.parse(rows[0]?.j ?? '{}') as DashboardData;
    },
    async salesReport(from, to, group) {
      const rows = await prisma.$queryRaw<{ j: string }[]>`SELECT admin_sales_report(${from}::date, ${to}::date, ${group}::text)::text AS j`;
      return JSON.parse(rows[0]?.j ?? '{}') as SalesReportData;
    },
    async listAudit(filter, p) {
      const where = {
        ...(filter.action ? { action: filter.action } : {}),
        ...(filter.entityType ? { entityType: filter.entityType } : {}),
        ...(filter.entityId ? { entityId: filter.entityId } : {}),
        ...(filter.actorUserId ? { actorUserId: filter.actorUserId } : {}),
      };
      const [rows, total] = await Promise.all([
        prisma.auditLog.findMany({ where, orderBy: { createdAt: 'desc' }, skip: p.skip, take: p.take }),
        prisma.auditLog.count({ where }),
      ]);
      const items = rows.map(
        (r: { id: string; actorUserId: string | null; action: string; entityType: string; entityId: string | null; metadata: unknown; ipAddress: string | null; createdAt: Date }): AuditRow => ({
          id: r.id,
          actorUserId: r.actorUserId,
          action: r.action,
          entityType: r.entityType,
          entityId: r.entityId,
          metadata: typeof r.metadata === 'object' && r.metadata !== null && !Array.isArray(r.metadata) ? (r.metadata as Record<string, unknown>) : {},
          ip: r.ipAddress,
          createdAt: r.createdAt,
        }),
      );
      return { items, total };
    },
  };
}
