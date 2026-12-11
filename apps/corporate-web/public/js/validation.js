// @ts-check
/**
 * Validação do formulário de contato. Módulo puro (sem DOM), usado no navegador
 * e nos testes. A API institucional (apps/corporate-api) aplica as mesmas regras: a validação do
 * navegador é só conveniência e nunca substitui a do servidor.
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

/**
 * Telefone brasileiro: DDD + 8 dígitos (fixo) ou DDD + 9 + 8 dígitos (celular),
 * com ou sem +55. Retorna só os dígitos nacionais, ou null se inválido.
 * Números de outros países não são aceitos nesta versão.
 * @param {string} value
 * @returns {string | null}
 */
export function normalizePhone(value) {
  let digits = value.replace(/\D/g, '');
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  if (/^[1-9][1-9]\d{8}$/.test(digits)) return digits;
  if (/^[1-9][1-9]9\d{8}$/.test(digits)) return digits;
  return null;
}

/**
 * @typedef {Object} ContactInput
 * @property {string} [name]
 * @property {string} [email]
 * @property {string} [phone]
 * @property {string} [company]
 * @property {string} [service]   slug do serviço ou "geral"
 * @property {string} [message]
 * @property {boolean} [consent]
 * @property {string} [website]   campo-armadilha (honeypot): humanos não o preenchem
 * @property {number | string} [startedAt]  instante (ms) em que o formulário foi aberto
 */

/**
 * @typedef {Object} ContactResult
 * @property {boolean} valid
 * @property {boolean} spam      true quando o campo-armadilha foi preenchido
 * @property {Record<string, string>} errors   mensagens por campo
 * @property {{ name: string, email: string, phone: string, company: string, service: string, message: string, consent: true, website: string, startedAt: number | null }} values
 */

/**
 * @param {ContactInput} input
 * @returns {ContactResult}
 */
export function validateContact(input) {
  const name = (input.name ?? '').trim();
  const email = (input.email ?? '').trim();
  const phoneRaw = (input.phone ?? '').trim();
  const company = (input.company ?? '').trim();
  const service = (input.service ?? '').trim();
  const message = (input.message ?? '').trim();
  const website = (input.website ?? '').trim();
  const started = Number(input.startedAt);

  /** @type {Record<string, string>} */
  const errors = {};

  if (name.length < LIMITS.nameMin) errors.name = 'Informe seu nome.';
  else if (name.length > LIMITS.nameMax) errors.name = `O nome deve ter no máximo ${LIMITS.nameMax} caracteres.`;

  if (email === '') errors.email = 'Informe seu e-mail.';
  else if (email.length > LIMITS.emailMax || !EMAIL.test(email)) errors.email = 'Informe um e-mail válido.';

  const phone = normalizePhone(phoneRaw);
  if (phoneRaw === '') errors.phone = 'Informe seu telefone com DDD.';
  else if (phone === null) errors.phone = 'Informe um telefone válido com DDD, por exemplo (98) 91234-5678.';

  if (company.length > LIMITS.companyMax) errors.company = `A empresa deve ter no máximo ${LIMITS.companyMax} caracteres.`;

  if (service === '' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(service)) errors.service = 'Escolha o serviço de interesse.';

  if (message.length < LIMITS.messageMin) errors.message = `Escreva uma mensagem com pelo menos ${LIMITS.messageMin} caracteres.`;
  else if (message.length > LIMITS.messageMax) errors.message = `A mensagem deve ter no máximo ${LIMITS.messageMax} caracteres.`;

  if (input.consent !== true) errors.consent = 'É necessário concordar para enviar a mensagem.';

  return {
    valid: Object.keys(errors).length === 0,
    spam: website !== '',
    errors,
    values: {
      name,
      email,
      phone: phone === null ? '' : `+55${phone}`,
      company,
      service,
      message,
      consent: true,
      website,
      startedAt: Number.isFinite(started) && started > 0 ? started : null,
    },
  };
}
