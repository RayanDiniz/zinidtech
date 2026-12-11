import { z } from 'zod';

/**
 * Regras do formulário de contato. DEVEM permanecer idênticas às de
 * apps/corporate-web/public/js/validation.js (o teste de paridade compara as duas).
 * A validação do navegador é conveniência; esta é a que vale.
 */
export const LIMITS = Object.freeze({
  nameMin: 2,
  nameMax: 120,
  emailMax: 254,
  companyMax: 120,
  messageMin: 10,
  messageMax: 2000,
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Telefone brasileiro: DDD + 8 dígitos (fixo) ou DDD + 9 + 8 dígitos (celular), com ou sem +55. */
export function normalizePhone(value: string): string | null {
  let digits = value.replace(/\D/g, '');
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) digits = digits.slice(2);
  if (/^[1-9][1-9]\d{8}$/.test(digits)) return digits;
  if (/^[1-9][1-9]9\d{8}$/.test(digits)) return digits;
  return null;
}

/** Forma do corpo (tipos). Campos fora da lista são descartados. As regras de conteúdo vêm depois. */
const bodySchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  company: z.string().optional(),
  service: z.string().optional(),
  message: z.string().optional(),
  consent: z.boolean().optional(),
  website: z.string().optional(),
  startedAt: z.union([z.number(), z.string()]).optional(),
});

export interface ContactValues {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  message: string;
  startedAt: number | null;
}

export type ContactParse =
  | { ok: true; values: ContactValues }
  | { ok: false; errors: Record<string, string> };

/** O campo-armadilha preenchido vale mesmo se o resto do corpo for inválido. */
export function honeypotFilled(body: unknown): boolean {
  if (body === null || typeof body !== 'object') return false;
  const w = (body as Record<string, unknown>).website;
  return typeof w === 'string' && w.trim() !== '';
}

export function parseContact(body: unknown): ContactParse {
  const shape = bodySchema.safeParse(body);
  const errors: Record<string, string> = {};
  if (!shape.success) {
    for (const issue of shape.error.issues) errors[String(issue.path[0] ?? 'body')] ??= 'Valor inválido.';
    return { ok: false, errors };
  }
  const b = shape.data;
  const name = (b.name ?? '').trim();
  const email = (b.email ?? '').trim();
  const phoneRaw = (b.phone ?? '').trim();
  const company = (b.company ?? '').trim();
  const service = (b.service ?? '').trim();
  const message = (b.message ?? '').trim();
  const started = Number(b.startedAt);

  if (name.length < LIMITS.nameMin) errors.name = 'Informe seu nome.';
  else if (name.length > LIMITS.nameMax) errors.name = `O nome deve ter no máximo ${LIMITS.nameMax} caracteres.`;

  if (email === '') errors.email = 'Informe seu e-mail.';
  else if (email.length > LIMITS.emailMax || !EMAIL.test(email)) errors.email = 'Informe um e-mail válido.';

  const phone = normalizePhone(phoneRaw);
  if (phoneRaw === '') errors.phone = 'Informe seu telefone com DDD.';
  else if (phone === null) errors.phone = 'Informe um telefone válido com DDD, por exemplo (98) 91234-5678.';

  if (company.length > LIMITS.companyMax) errors.company = `A empresa deve ter no máximo ${LIMITS.companyMax} caracteres.`;

  if (service === '' || !SLUG.test(service)) errors.service = 'Escolha o serviço de interesse.';

  if (message.length < LIMITS.messageMin) errors.message = `Escreva uma mensagem com pelo menos ${LIMITS.messageMin} caracteres.`;
  else if (message.length > LIMITS.messageMax) errors.message = `A mensagem deve ter no máximo ${LIMITS.messageMax} caracteres.`;

  if (b.consent !== true) errors.consent = 'É necessário concordar para enviar a mensagem.';

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    values: {
      name,
      email,
      phone: `+55${phone as string}`,
      company,
      service,
      message,
      startedAt: Number.isFinite(started) && started > 0 ? started : null,
    },
  };
}
