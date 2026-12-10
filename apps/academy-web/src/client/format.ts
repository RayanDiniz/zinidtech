const TZ = 'America/Sao_Paulo';

/** 19699 -> "R$ 196,99". Determinístico (não depende de ICU). */
export function brl(cents: number): string {
  const neg = cents < 0;
  const abs = Math.abs(Math.trunc(cents));
  const reais = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${neg ? '-' : ''}R$ ${reais},${String(abs % 100).padStart(2, '0')}`;
}

/** 5400 -> "1 h 30 min"; 2700 -> "45 min"; 0 -> "". */
export function duration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '';
  const min = Math.max(1, Math.round(seconds / 60));
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

export function hours(n: number): string {
  return n === 1 ? '1 hora' : `${n} horas`;
}

const dateFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** ISO -> "30/05/2026" no fuso de Brasília. Valor inválido ou nulo vira "—". */
export function dateBR(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : dateFmt.format(d);
}

export function dateTimeBR(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '—' : dateTimeFmt.format(d).replace(',', '');
}

export const LEVELS: Record<string, string> = { BEGINNER: 'Iniciante', INTERMEDIATE: 'Intermediário', ADVANCED: 'Avançado' };
export const LESSON_TYPES: Record<string, string> = { VIDEO: 'Vídeo', TEXT: 'Texto', FILE: 'Arquivo' };
export const ORDER_STATUS: Record<string, string> = { PENDING: 'Aguardando pagamento', PAID: 'Pago', CANCELLED: 'Cancelado', REFUNDED: 'Reembolsado', EXPIRED: 'Expirado' };
export const PAYMENT_STATUS: Record<string, string> = { PENDING: 'Pendente', CONFIRMED: 'Confirmado', FAILED: 'Falhou', REFUNDED: 'Reembolsado', CANCELLED: 'Cancelado' };

export const label = (map: Record<string, string>, key: string): string => map[key] ?? key;

/** Só aceita imagens https (a API valida na entrada; aqui é a segunda barreira). */
export function safeImage(url: unknown): string | null {
  if (typeof url !== 'string') return null;
  try {
    return new URL(url).protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

/** Código do certificado: tira espaços, maiúsculas. O servidor valida o formato de verdade. */
export const normalizeCode = (s: string): string => s.trim().toUpperCase();
