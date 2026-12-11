import type { Service } from './content.ts';
import { html, type Html } from './html.ts';
import type { Ctx } from './layout.ts';

export const CONTACT_ENDPOINT_PATH = '/api/v1/contact';

export interface ContactFormOptions {
  /** Prefixo para ids únicos quando houver mais de um formulário na página. */
  id: string;
  /** Slug do serviço pré-selecionado (página do serviço). */
  selected?: string;
  submitLabel?: string;
}

export function contactForm(ctx: Ctx, opts: ContactFormOptions): Html {
  const { id } = opts;
  const services = ctx.content.services;
  // Caminho relativo: a API é servida no mesmo endereço do site (zinidtech.com.br/api), sem CORS.
  const endpoint = CONTACT_ENDPOINT_PATH;
  const field = (name: string) => `${id}-${name}`;
  const error = (name: string) =>
    html`<p class="field-error" id="${field(name)}-error" data-error-for="${name}" hidden></p>`;

  return html`<form class="form" method="post" action="${endpoint}" data-contact-form data-api-endpoint="${endpoint}" id="${id}">
  <p class="form-hint">Campos com <span aria-hidden="true">*</span><span class="sr-only">asterisco</span> são obrigatórios.</p>
  <div class="field">
    <label for="${field('name')}">Nome <span aria-hidden="true">*</span></label>
    <input id="${field('name')}" name="name" type="text" autocomplete="name" required maxlength="120" aria-describedby="${field('name')}-error">
    ${error('name')}
  </div>
  <div class="field">
    <label for="${field('email')}">E-mail <span aria-hidden="true">*</span></label>
    <input id="${field('email')}" name="email" type="email" autocomplete="email" required maxlength="254" aria-describedby="${field('email')}-error">
    ${error('email')}
  </div>
  <div class="field">
    <label for="${field('phone')}">Telefone com DDD <span aria-hidden="true">*</span></label>
    <input id="${field('phone')}" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="(00) 00000-0000" aria-describedby="${field('phone')}-error">
    ${error('phone')}
  </div>
  <div class="field">
    <label for="${field('company')}">Empresa (opcional)</label>
    <input id="${field('company')}" name="company" type="text" autocomplete="organization" maxlength="120" aria-describedby="${field('company')}-error">
    ${error('company')}
  </div>
  <div class="field">
    <label for="${field('service')}">Serviço de interesse <span aria-hidden="true">*</span></label>
    <select id="${field('service')}" name="service" required aria-describedby="${field('service')}-error">
      <option value=""${opts.selected ? '' : html` selected`} disabled>Selecione</option>
      ${services.map(
        (s: Service) => html`<option value="${s.slug}"${s.slug === opts.selected ? html` selected` : ''}>${s.name}</option>`,
      )}
      <option value="geral">Outro assunto ou informações gerais</option>
    </select>
    ${error('service')}
  </div>
  <div class="field">
    <label for="${field('message')}">Mensagem <span aria-hidden="true">*</span></label>
    <textarea id="${field('message')}" name="message" rows="5" required minlength="10" maxlength="2000" aria-describedby="${field('message')}-error"></textarea>
    ${error('message')}
  </div>
  <div class="field field-check">
    <input id="${field('consent')}" name="consent" type="checkbox" required aria-describedby="${field('consent')}-error">
    <label for="${field('consent')}">Concordo em ser contatado(a) pela ZinidTech sobre esta solicitação. Saiba mais na <a href="/privacidade/">Política de Privacidade</a>. <span aria-hidden="true">*</span></label>
    ${error('consent')}
  </div>
  <div class="hp" aria-hidden="true">
    <label>Não preencha este campo <input type="text" name="website" tabindex="-1" autocomplete="off"></label>
  </div>
  <input type="hidden" name="startedAt" value="">
  <p class="form-status" data-status role="status" aria-live="polite" hidden></p>
  <button class="btn btn-primary" type="submit">${opts.submitLabel ?? 'Enviar mensagem'}</button>
  <noscript><p class="form-hint">Ative o JavaScript do navegador para enviar a mensagem por este formulário.</p></noscript>
</form>`;
}

export function serviceCards(services: Service[]): Html {
  return html`<ul class="cards">
  ${services.map(
    (s) => html`<li class="card">
    <h3><a href="/servicos/${s.slug}/">${s.name}</a></h3>
    <p class="muted">${s.summary}</p>
  </li>`,
  )}
</ul>`;
}
