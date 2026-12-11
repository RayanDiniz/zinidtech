import { AppError, validationError } from '../../http/errors.ts';
import type { Logger } from '../../logger.ts';
import type { ContactRepository, Mailer, ServiceRepository } from '../../ports.ts';
import { composeContactMail } from './mail.ts';
import { honeypotFilled, parseContact } from './schema.ts';

export interface ContactDeps {
  contacts: ContactRepository;
  services: ServiceRepository;
  /** Null quando o envio de e-mail não está configurado. */
  mailer: Mailer | null;
  mail: { from: string; to: string | null };
  minFillMs: number;
  now: () => Date;
  log: Logger;
}

export type ContactOutcome = 'saved' | 'ignored';

/**
 * Fluxo do contrato `POST /api/v1/contact` (docs/site/API.md):
 * armadilha preenchida → sucesso sem gravar; validação → 422; envio rápido demais → 429;
 * serviço desconhecido → 422; grava; tenta enviar o e-mail (falha de e-mail não perde a mensagem).
 */
export async function submitContact(deps: ContactDeps, body: unknown): Promise<ContactOutcome> {
  if (honeypotFilled(body)) {
    deps.log.info('contact.ignored', { reason: 'honeypot' });
    return 'ignored';
  }

  const parsed = parseContact(body);
  if (!parsed.ok) throw validationError(parsed.errors);
  const v = parsed.values;
  const now = deps.now();

  if (deps.minFillMs > 0 && v.startedAt !== null) {
    const elapsed = now.getTime() - v.startedAt;
    // Relógio do visitante adiantado demais (mais de 1 min no futuro) não conta como prova de bot.
    if (elapsed >= -60_000 && elapsed < deps.minFillMs) {
      throw new AppError(429, 'TOO_FAST', 'Aguarde alguns segundos e tente novamente.', { headers: { 'Retry-After': '3' } });
    }
  }

  let serviceLabel = 'Geral';
  if (v.service !== 'geral') {
    const service = await deps.services.findPublishedBySlug(v.service);
    if (service === null) throw validationError({ service: 'Escolha o serviço de interesse.' });
    serviceLabel = service.name;
  }

  const saved = await deps.contacts.create({
    name: v.name,
    email: v.email,
    phone: v.phone,
    company: v.company === '' ? null : v.company,
    serviceSlug: v.service,
    message: v.message,
    consentAt: now,
  });
  deps.log.info('contact.saved', { id: saved.id });

  if (deps.mailer !== null && deps.mail.to !== null) {
    try {
      await deps.mailer.send(composeContactMail(v, serviceLabel, { from: deps.mail.from, to: deps.mail.to }));
      await deps.contacts.markEmailSent(saved.id, deps.now());
    } catch (err) {
      // A mensagem já está salva. Registra só o tipo do erro (a mensagem do erro pode conter endereços).
      deps.log.error('contact.email_failed', { id: saved.id, error: err instanceof Error ? err.name : 'desconhecido' });
    }
  } else {
    deps.log.warn('contact.email_not_configured', { id: saved.id });
  }
  return 'saved';
}
