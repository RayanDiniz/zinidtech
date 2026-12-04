// @ts-check
import { validateContact } from './validation.js';

const TIMEOUT_MS = 15000;

const MSG = {
  invalid: 'Revise os campos destacados e tente novamente.',
  success: 'Mensagem enviada. Entraremos em contato em breve.',
  notConfigured: 'O envio de mensagens não está disponível neste momento.',
  tooMany: 'Muitas tentativas. Aguarde alguns minutos e tente novamente.',
  failed: 'Não foi possível enviar sua mensagem agora. Tente novamente em instantes.',
};

/**
 * @param {HTMLElement} el
 * @param {string} text
 * @param {'ok' | 'error'} kind
 */
function setStatus(el, text, kind) {
  el.textContent = text;
  el.dataset.kind = kind;
  el.hidden = false;
}

/** @param {HTMLFormElement} form */
function clearErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach((p) => {
    if (p instanceof HTMLElement) {
      p.hidden = true;
      p.textContent = '';
    }
  });
  form.querySelectorAll('[aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
}

/**
 * @param {HTMLFormElement} form
 * @param {Record<string, string>} errors
 */
function showErrors(form, errors) {
  /** @type {HTMLElement | null} */
  let first = null;
  for (const [field, message] of Object.entries(errors)) {
    const p = form.querySelector(`[data-error-for="${field}"]`);
    if (p instanceof HTMLElement) {
      p.textContent = message;
      p.hidden = false;
    }
    const input = form.elements.namedItem(field);
    if (input instanceof HTMLElement) {
      input.setAttribute('aria-invalid', 'true');
      first ??= input;
    }
  }
  first?.focus();
}

/** @param {HTMLFormElement} form */
function init(form) {
  const endpoint = form.dataset.apiEndpoint ?? '';
  const status = form.querySelector('[data-status]');
  const submit = form.querySelector('button[type="submit"]');
  if (!(status instanceof HTMLElement) || !(submit instanceof HTMLButtonElement)) return;

  // A validação nativa só some quando o JS assume; sem JS ela continua valendo.
  form.noValidate = true;

  const startedAt = Date.now();
  const started = form.elements.namedItem('startedAt');
  if (started instanceof HTMLInputElement) started.value = String(startedAt);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearErrors(form);
    status.hidden = true;

    const data = new FormData(form);
    /** @param {string} key */
    const text = (key) => String(data.get(key) ?? '');
    const result = validateContact({
      name: text('name'),
      email: text('email'),
      phone: text('phone'),
      company: text('company'),
      service: text('service'),
      message: text('message'),
      consent: data.get('consent') === 'on',
      website: text('website'),
      startedAt,
    });

    // Robô preencheu o campo-armadilha: finge sucesso e não envia nada.
    if (result.spam) {
      setStatus(status, MSG.success, 'ok');
      form.reset();
      return;
    }
    if (!result.valid) {
      showErrors(form, result.errors);
      setStatus(status, MSG.invalid, 'error');
      return;
    }
    if (endpoint === '') {
      setStatus(status, MSG.notConfigured, 'error');
      return;
    }

    submit.disabled = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(result.values),
        credentials: 'omit',
        signal: controller.signal,
      });
      if (response.ok) {
        setStatus(status, MSG.success, 'ok');
        form.reset();
        if (started instanceof HTMLInputElement) started.value = String(Date.now());
      } else if (response.status === 429) {
        setStatus(status, MSG.tooMany, 'error');
      } else {
        setStatus(status, MSG.failed, 'error');
      }
    } catch {
      setStatus(status, MSG.failed, 'error');
    } finally {
      clearTimeout(timer);
      submit.disabled = false;
    }
  });
}

document.querySelectorAll('form[data-contact-form]').forEach((form) => {
  if (form instanceof HTMLFormElement) init(form);
});
