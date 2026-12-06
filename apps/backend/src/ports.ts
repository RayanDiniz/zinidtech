/** Interfaces (portas) entre a lógica da API e o mundo externo. A lógica depende destas, não do Prisma nem do SMTP. */
import type { Pagination } from './http/pagination.ts';
import type { Role } from './http/types.ts';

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

// ---------------------------------------------------------------------------
// Autenticação e usuários (Fase 5)
// ---------------------------------------------------------------------------

export type UserStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type TokenType = 'EMAIL_VERIFICATION' | 'PASSWORD_RESET';
export type RevokeReason = 'LOGOUT' | 'LOGOUT_ALL' | 'PASSWORD_CHANGED' | 'PASSWORD_RESET' | 'ADMIN' | 'SESSION_REVOKED';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  status: UserStatus;
  passwordHash: string | null;
  emailVerifiedAt: Date | null;
  failedLoginCount: number;
  lockedUntil: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  /** CPF cifrado (nunca o número); só o próprio módulo de perfil o decifra, para exibir mascarado. */
  cpfEncrypted: string | null;
}

export interface SessionRecord {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: Date;
  lastUsedAt: Date | null;
  expiresAt: Date;
  revokedAt: Date | null;
  revokedReason: string | null;
}

export type RotateOutcome =
  | { outcome: 'rotated'; userId: string; sessionId: string }
  | { outcome: 'reused'; userId: string }
  | { outcome: 'invalid' };

export interface AuthRepository {
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  /** Cria usuário PENDING com papel STUDENT. `duplicate` se e-mail ou CPF já existem. */
  createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    cpfHash: string;
    cpfEncrypted: string;
    consentAt: Date;
    policyVersion: string | null;
  }): Promise<{ kind: 'created'; id: string } | { kind: 'duplicate' }>;
  /** Cria usuário já ativo e verificado (criação do primeiro administrador). */
  createPrivilegedUser(input: { name: string; email: string; passwordHash: string; role: Role; now: Date }): Promise<{ kind: 'created'; id: string } | { kind: 'duplicate' }>;

  issueToken(userId: string, type: TokenType, tokenHash: string, expiresAt: Date): Promise<void>;
  /** Quando foi emitido o último token deste tipo (para limitar reenvios). */
  lastTokenAt(userId: string, type: TokenType): Promise<Date | null>;
  /** Consome (uso único) e devolve o id do usuário, ou null se inválido/expirado/já usado. */
  consumeToken(tokenHash: string, type: TokenType): Promise<string | null>;
  markEmailVerified(userId: string, now: Date): Promise<void>;

  createSession(input: { userId: string; refreshHash: string; expiresAt: Date; ip: string | null; userAgent: string | null }): Promise<{ id: string }>;
  rotateSession(input: { oldHash: string; newHash: string; expiresAt: Date; ip: string | null; userAgent: string | null }): Promise<RotateOutcome>;
  /** Papel e situação do usuário se a sessão estiver aberta e dentro da validade; senão null. */
  findActiveSession(sessionId: string, userId: string): Promise<{ role: Role; status: UserStatus } | null>;
  revokeSession(sessionId: string, userId: string, reason: RevokeReason): Promise<boolean>;
  revokeUserSessions(userId: string, reason: RevokeReason, exceptSessionId?: string): Promise<number>;
  listSessions(userId: string, limit: number): Promise<SessionRecord[]>;

  registerFailedLogin(userId: string, maxFailures: number, lockMinutes: number): Promise<Date | null>;
  recordSuccessfulLogin(userId: string, now: Date): Promise<void>;
  /** Zera falhas e desbloqueia a conta (após redefinição de senha). */
  clearLock(userId: string): Promise<void>;
  setPassword(userId: string, passwordHash: string, now: Date): Promise<void>;
}

export interface UserListFilter {
  q?: string;
  role?: Role;
  status?: UserStatus;
  sort: { field: 'createdAt' | 'name' | 'email'; direction: 'asc' | 'desc' };
}

export interface UserRepository {
  updateProfile(userId: string, changes: { name?: string; phone?: string | null }): Promise<UserRecord | null>;
  list(filter: UserListFilter, p: { skip: number; take: number }): Promise<{ items: UserRecord[]; total: number }>;
  setStatus(userId: string, status: UserStatus): Promise<void>;
  setRole(userId: string, role: Role): Promise<void>;
  countActiveByRole(role: Role): Promise<number>;
}

export interface AuditEntry {
  actorUserId: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  /** Sem dados pessoais. */
  metadata?: Record<string, string | number | boolean | null>;
  ip?: string | null;
}

export interface AuditLog {
  record(entry: AuditEntry): Promise<void>;
}
