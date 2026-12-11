import type { Route } from './http/types.ts';
import { buildOpenApi } from './openapi.ts';
import { ok } from './http/envelope.ts';
import { contactRoutes } from './modules/contact/handlers.ts';
import type { ContactDeps } from './modules/contact/service.ts';
import { healthRoutes } from './modules/health/handlers.ts';
import { siteRoutes } from './modules/site/handlers.ts';
import type { HealthRepository, ServiceRepository, SettingsRepository } from './ports.ts';

export interface RouteDeps {
  contact: ContactDeps;
  services: ServiceRepository;
  settings: SettingsRepository;
  health: HealthRepository;
  startedAt: number;
  now: () => number;
  swaggerEnabled: boolean;
  version: string;
  serverUrl: string;
}

/**
 * Tabela única de rotas da API institucional. Todas começam com /api, porque a API é servida
 * no mesmo endereço do site (zinidtech.com.br/api). A documentação OpenAPI nasce desta tabela.
 */
export function buildRoutes(deps: RouteDeps): { routes: Route[]; openapi: Record<string, unknown> } {
  const routes: Route[] = [
    ...healthRoutes({ health: deps.health, startedAt: deps.startedAt, now: deps.now }),
    ...siteRoutes({ services: deps.services, settings: deps.settings }),
    ...contactRoutes(deps.contact),
  ];
  let openapi: Record<string, unknown> = {};
  if (deps.swaggerEnabled) {
    routes.push({
      method: 'GET',
      path: '/api/v1/openapi.json',
      operationId: 'getOpenApi',
      cors: 'none',
      doc: { summary: 'Documento OpenAPI desta API', tags: ['Documentação'], responses: [{ status: 200, description: 'Especificação OpenAPI 3.0' }] },
      handler: async () => ({ body: ok(openapi, 'Especificação OpenAPI') }),
    });
  }
  // Gerado depois de montar a tabela completa, para que tudo o que existe esteja documentado.
  openapi = buildOpenApi(routes, { version: deps.version, serverUrl: deps.serverUrl });
  return { routes, openapi };
}
