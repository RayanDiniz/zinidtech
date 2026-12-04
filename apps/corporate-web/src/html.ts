/**
 * Template de HTML com escape automático.
 * Todo valor interpolado é escapado, exceto o que foi marcado com raw()
 * ou produzido por outro html``. Conteúdo vindo de JSON (e, no futuro, da API)
 * nunca vira HTML ativo.
 */
const marker = Symbol('safe-html');

export interface Html {
  readonly [marker]: true;
  readonly value: string;
}

const make = (value: string): Html => ({ [marker]: true, value });

/** Marca uma string como HTML já seguro. Use apenas com texto produzido pelo próprio código. */
export const raw = make;

export function isHtml(v: unknown): v is Html {
  return typeof v === 'object' && v !== null && marker in v;
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(v: unknown): string {
  return String(v).replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);
}

function render(v: unknown): string {
  if (v === null || v === undefined || typeof v === 'boolean') return '';
  if (isHtml(v)) return v.value;
  if (Array.isArray(v)) return v.map(render).join('');
  return escapeHtml(v);
}

export function html(strings: TemplateStringsArray, ...values: unknown[]): Html {
  let out = strings[0] ?? '';
  values.forEach((v, i) => {
    out += render(v) + (strings[i + 1] ?? '');
  });
  return make(out);
}

export function htmlToString(h: Html): string {
  return h.value;
}

const LINE_SEP = String.fromCharCode(0x2028);
const PARA_SEP = String.fromCharCode(0x2029);

/** JSON-LD seguro para <script>: impede que "</script>" encerre o bloco. */
export function jsonLdScript(data: unknown): Html {
  const json = JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replaceAll(LINE_SEP, '\\u2028')
    .replaceAll(PARA_SEP, '\\u2029');
  return make(`<script type="application/ld+json">${json}</script>`);
}
