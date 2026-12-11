/** Interfaces (portas) entre a lógica da API institucional e o mundo externo. A lógica depende destas, não do Prisma nem do SMTP. */
import type { Pagination } from './http/pagination.ts';

export interface PublicService {
  slug: string;
  name: string;
  summary: string;
  description: string[];
  benefits: string[];
  applications: string[];
  order: number;
}

export interface ServiceRepository {
  listPublished(p: Pagination): Promise<{ items: PublicService[]; total: number }>;
  findPublishedBySlug(slug: string): Promise<PublicService | null>;
  publishedSlugs(): Promise<string[]>;
}

export interface SettingsRepository {
  /** Configurações públicas (chaves `public.*`), com a chave sem o prefixo. */
  listPublic(): Promise<Record<string, unknown>>;
}

export interface NewContactMessage {
  name: string;
  email: string;
  phone: string;
  company: string | null;
  serviceSlug: string;
  message: string;
  consentAt: Date;
}

export interface ContactRepository {
  create(data: NewContactMessage): Promise<{ id: string }>;
  markEmailSent(id: string, at: Date): Promise<void>;
}

export interface MailMessage {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
}

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export interface HealthRepository {
  /** Lança se o banco não responder. */
  ping(): Promise<void>;
}
