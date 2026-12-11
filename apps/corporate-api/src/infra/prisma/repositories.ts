import type { PrismaClient } from '@prisma/client';
import type { Pagination } from '../../http/pagination.ts';
import type {
  ContactRepository,
  HealthRepository,
  NewContactMessage,
  PublicService,
  ServiceRepository,
  SettingsRepository,
} from '../../ports.ts';

const PUBLIC_PREFIX = 'public.';

/** Colunas JSON viram listas de texto; qualquer outra coisa (dado malformado) vira lista vazia. */
export function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

interface ServiceRow {
  slug: string;
  name: string;
  summary: string;
  description: unknown;
  benefits: unknown;
  applications: unknown;
  sortOrder: number;
}

export function toPublicService(row: ServiceRow): PublicService {
  return {
    slug: row.slug,
    name: row.name,
    summary: row.summary,
    description: toStringArray(row.description),
    benefits: toStringArray(row.benefits),
    applications: toStringArray(row.applications),
    order: row.sortOrder,
  };
}

const SERVICE_SELECT = { slug: true, name: true, summary: true, description: true, benefits: true, applications: true, sortOrder: true } as const;

export function createServiceRepository(prisma: PrismaClient): ServiceRepository {
  return {
    async listPublished(p: Pagination) {
      const where = { status: 'PUBLISHED' as const };
      const [rows, total] = await Promise.all([
        prisma.companyService.findMany({ where, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }], skip: p.skip, take: p.take, select: SERVICE_SELECT }),
        prisma.companyService.count({ where }),
      ]);
      return { items: rows.map(toPublicService), total };
    },
    async findPublishedBySlug(slug: string) {
      const row = await prisma.companyService.findFirst({ where: { slug, status: 'PUBLISHED' }, select: SERVICE_SELECT });
      return row === null ? null : toPublicService(row);
    },
    async publishedSlugs() {
      const rows = await prisma.companyService.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true } });
      return rows.map((r: { slug: string }) => r.slug);
    },
  };
}

export function createSettingsRepository(prisma: PrismaClient): SettingsRepository {
  return {
    async listPublic() {
      const rows = await prisma.companySetting.findMany({ where: { key: { startsWith: PUBLIC_PREFIX } }, orderBy: { key: 'asc' } });
      const out: Record<string, unknown> = {};
      for (const r of rows) out[r.key.slice(PUBLIC_PREFIX.length)] = r.value;
      return out;
    },
  };
}

export function createContactRepository(prisma: PrismaClient): ContactRepository {
  return {
    async create(data: NewContactMessage) {
      return prisma.contactMessage.create({
        data: {
          name: data.name,
          email: data.email,
          phone: data.phone,
          company: data.company,
          serviceSlug: data.serviceSlug,
          message: data.message,
          consentAt: data.consentAt,
        },
        select: { id: true },
      });
    },
    async markEmailSent(id: string, at: Date) {
      await prisma.contactMessage.update({ where: { id }, data: { emailSentAt: at } });
    },
  };
}

export function createHealthRepository(prisma: PrismaClient): HealthRepository {
  return {
    async ping() {
      await prisma.$queryRaw`SELECT 1`;
    },
  };
}
