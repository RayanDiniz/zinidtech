import type { Envelope } from './envelope.ts';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Requisição já neutra (independente do Express): é o que os handlers e os testes enxergam. */
export interface ApiRequest {
  method: string;
  /** Caminho sem query string. */
  path: string;
  query: Record<string, string | string[] | undefined>;
  headers: Record<string, string | undefined>;
  body: unknown;
  ip: string;
  requestId: string;
}

export interface ApiResponse {
  status: number;
  body: Envelope | null;
  headers: Record<string, string>;
}

export interface HandlerContext {
  params: Record<string, string>;
}

export interface HandlerResult {
  status?: number;
  body: Envelope | null;
  headers?: Record<string, string>;
}

export type Handler = (req: ApiRequest, ctx: HandlerContext) => Promise<HandlerResult>;

/**
 * Política de CORS. Em produção o site e a API ficam no MESMO endereço (zinidtech.com.br e zinidtech.com.br/api),
 * então o navegador nem usa CORS. `corporate` libera o próprio site e, fora de produção, as origens de desenvolvimento listadas.
 */
export type CorsPolicy = 'corporate' | 'none';

export interface RouteDoc {
  summary: string;
  description?: string;
  tags: string[];
  /** Respostas documentadas além dos erros gerais. */
  responses: { status: number; description: string }[];
  requestBody?: { description: string; schema: Record<string, unknown>; example?: unknown };
  parameters?: { name: string; in: 'path' | 'query'; description: string; required: boolean; schema: Record<string, unknown> }[];
}

export interface Route {
  method: HttpMethod;
  /** Ex.: /api/v1/site/services/:slug */
  path: string;
  operationId: string;
  cors: CorsPolicy;
  /** Nome do limitador específico desta rota, além do global. */
  rateLimit?: 'contact';
  /** Rota recebe corpo JSON. */
  hasBody?: boolean;
  /** Cache-Control da resposta de sucesso. Padrão: no-store. */
  cacheControl?: string;
  doc: RouteDoc;
  handler: Handler;
}
