import { z } from 'zod';
import { toOrigin } from './http/cors.ts';
import type { LogLevel } from './logger.ts';

export class ConfigError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    // Só nomes de variáveis e motivos; nunca os valores (podem conter senhas).
    super(`Configuração inválida:\n- ${problems.join('\n- ')}`);
    this.name = 'ConfigError';
    this.problems = problems;
  }
}

/** Variáveis vazias no .env (`SMTP_USER=`) contam como ausentes. */
const blankToUndefined = (v: unknown): unknown => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const opt = <T extends z.ZodTypeAny>(s: T) => z.preprocess(blankToUndefined, s.optional());
const withDefault = <T extends z.ZodTypeAny>(s: T, d: z.input<T>) => z.preprocess(blankToUndefined, s.default(d));

const bool = z.enum(['true', 'false']).transform((v) => v === 'true');

const envSchema = z.object({
  NODE_ENV: withDefault(z.enum(['development', 'test', 'production']), 'development'),
  API_PORT: withDefault(z.coerce.number().int().min(1).max(65535), 3000),
  DATABASE_URL: z.preprocess(blankToUndefined, z.string({ required_error: 'obrigatória' }).regex(/^postgres(ql)?:\/\//, 'deve começar com postgresql://')),
  CORPORATE_URL: withDefault(z.string().url(), 'https://zinidtech.com.br'),
  ACADEMY_URL: withDefault(z.string().url(), 'https://cursos.zinidtech.com.br'),
  CORS_ALLOWED_ORIGINS: withDefault(z.string(), ''),
  TRUST_PROXY: withDefault(z.coerce.number().int().min(0).max(10), 0),
  BODY_LIMIT_KB: withDefault(z.coerce.number().int().min(1).max(1024), 32),
  LOG_LEVEL: withDefault(z.enum(['debug', 'info', 'warn', 'error', 'silent']), 'info'),
  SWAGGER_ENABLED: opt(bool),

  SMTP_HOST: opt(z.string()),
  SMTP_PORT: withDefault(z.coerce.number().int().min(1).max(65535), 1025),
  SMTP_SECURE: withDefault(bool, 'false'),
  SMTP_USER: opt(z.string()),
  SMTP_PASSWORD: opt(z.string()),
  MAIL_FROM: withDefault(z.string().min(3), 'ZinidTech <nao-responda@zinidtech.com.br>'),
  CONTACT_TO: opt(z.string().email()),

  RATE_LIMIT_WINDOW_MS: withDefault(z.coerce.number().int().min(1000), 900_000),
  RATE_LIMIT_GLOBAL_MAX: withDefault(z.coerce.number().int().min(1), 300),
  RATE_LIMIT_CONTACT_MAX: withDefault(z.coerce.number().int().min(1), 5),
  ANTISPAM_MIN_FILL_MS: withDefault(z.coerce.number().int().min(0).max(60_000), 2000),
});

export interface Config {
  env: 'development' | 'test' | 'production';
  port: number;
  databaseUrl: string;
  corporateOrigin: string;
  academyOrigin: string;
  /** Origens extras liberadas no CORS (já normalizadas). */
  extraOrigins: string[];
  trustProxy: number;
  bodyLimitKb: number;
  logLevel: LogLevel;
  swaggerEnabled: boolean;
  smtp: { host: string; port: number; secure: boolean; user?: string; password?: string } | null;
  mailFrom: string;
  contactTo: string | null;
  rateLimit: { windowMs: number; globalMax: number; contactMax: number };
  antispam: { minFillMs: number };
}

export function loadConfig(env: Record<string, string | undefined>): Config {
  const parsed = envSchema.safeParse(env);
  const problems: string[] = [];
  if (!parsed.success) {
    for (const issue of parsed.error.issues) problems.push(`${issue.path.join('.')}: ${issue.message}`);
    throw new ConfigError(problems);
  }
  const e = parsed.data;

  const corporateOrigin = toOrigin(e.CORPORATE_URL);
  const academyOrigin = toOrigin(e.ACADEMY_URL);
  if (corporateOrigin === null) problems.push('CORPORATE_URL: deve ser uma URL http(s)');
  if (academyOrigin === null) problems.push('ACADEMY_URL: deve ser uma URL http(s)');

  const extraOrigins: string[] = [];
  for (const raw of e.CORS_ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)) {
    if (raw === '*') {
      problems.push('CORS_ALLOWED_ORIGINS: "*" não é permitido; liste as origens');
      continue;
    }
    const origin = toOrigin(raw);
    if (origin === null) problems.push('CORS_ALLOWED_ORIGINS: contém uma origem inválida (use http(s)://host[:porta])');
    else extraOrigins.push(origin);
  }

  const production = e.NODE_ENV === 'production';
  if (production) {
    if (!e.CORPORATE_URL.startsWith('https://')) problems.push('CORPORATE_URL: em produção deve usar https');
    if (!e.ACADEMY_URL.startsWith('https://')) problems.push('ACADEMY_URL: em produção deve usar https');
  }
  if (e.SMTP_HOST !== undefined && e.CONTACT_TO === undefined) {
    problems.push('CONTACT_TO: obrigatório quando SMTP_HOST está definido (e-mail da equipe que recebe os contatos)');
  }
  if ((e.SMTP_USER === undefined) !== (e.SMTP_PASSWORD === undefined)) {
    problems.push('SMTP_USER e SMTP_PASSWORD devem ser definidos juntos');
  }
  if (problems.length > 0) throw new ConfigError(problems);

  const smtp: Config['smtp'] =
    e.SMTP_HOST === undefined
      ? null
      : {
          host: e.SMTP_HOST,
          port: e.SMTP_PORT,
          secure: e.SMTP_SECURE,
          ...(e.SMTP_USER !== undefined && e.SMTP_PASSWORD !== undefined ? { user: e.SMTP_USER, password: e.SMTP_PASSWORD } : {}),
        };

  return {
    env: e.NODE_ENV,
    port: e.API_PORT,
    databaseUrl: e.DATABASE_URL,
    corporateOrigin: corporateOrigin as string,
    academyOrigin: academyOrigin as string,
    extraOrigins,
    trustProxy: e.TRUST_PROXY,
    bodyLimitKb: e.BODY_LIMIT_KB,
    logLevel: e.LOG_LEVEL,
    // Documentação interativa só aparece por padrão fora de produção.
    swaggerEnabled: e.SWAGGER_ENABLED ?? !production,
    smtp,
    mailFrom: e.MAIL_FROM,
    contactTo: e.CONTACT_TO ?? null,
    rateLimit: { windowMs: e.RATE_LIMIT_WINDOW_MS, globalMax: e.RATE_LIMIT_GLOBAL_MAX, contactMax: e.RATE_LIMIT_CONTACT_MAX },
    antispam: { minFillMs: e.ANTISPAM_MIN_FILL_MS },
  };
}
