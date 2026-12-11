import { ok } from '../../http/envelope.ts';
import type { Route } from '../../http/types.ts';
import { LIMITS } from './schema.ts';
import { submitContact, type ContactDeps } from './service.ts';

const SUCCESS = 'Mensagem recebida. Entraremos em contato em breve.';

export function contactRoutes(deps: ContactDeps): Route[] {
  return [
    {
      method: 'POST',
      path: '/api/v1/contact',
      operationId: 'submitContact',
      cors: 'corporate',
      rateLimit: 'contact',
      hasBody: true,
      doc: {
        summary: 'Recebe uma mensagem do formulário de contato do site',
        description:
          'Valida os dados no servidor com as mesmas regras do formulário, grava em `contact_messages` e avisa a equipe por e-mail. ' +
          'Se o campo-armadilha `website` vier preenchido, responde como sucesso sem gravar. Limite de tentativas por IP.',
        tags: ['Site institucional'],
        requestBody: {
          description: 'Dados do formulário',
          schema: {
            type: 'object',
            required: ['name', 'email', 'phone', 'service', 'message', 'consent'],
            properties: {
              name: { type: 'string', minLength: LIMITS.nameMin, maxLength: LIMITS.nameMax },
              email: { type: 'string', format: 'email', maxLength: LIMITS.emailMax },
              phone: { type: 'string', description: 'Telefone brasileiro com DDD, com ou sem +55', example: '+5598912345678' },
              company: { type: 'string', maxLength: LIMITS.companyMax },
              service: { type: 'string', description: 'Slug de um serviço publicado ou "geral"', example: 'geral' },
              message: { type: 'string', minLength: LIMITS.messageMin, maxLength: LIMITS.messageMax },
              consent: { type: 'boolean', description: 'Deve ser true' },
              website: { type: 'string', description: 'Campo-armadilha: deve ficar vazio' },
              startedAt: { type: 'integer', description: 'Instante (ms desde 1970) em que o formulário foi aberto' },
            },
          },
          example: { name: 'Maria Souza', email: 'maria@exemplo.com.br', phone: '+5598912345678', company: '', service: 'geral', message: 'Gostaria de um orçamento.', consent: true, website: '', startedAt: 1700000000000 },
        },
        responses: [
          { status: 201, description: 'Mensagem recebida' },
          { status: 400, description: 'Corpo não é um objeto JSON válido' },
          { status: 415, description: 'Content-Type diferente de application/json' },
          { status: 422, description: 'Dados inválidos (detalhes por campo em meta.errors)' },
          { status: 429, description: 'Limite de tentativas excedido ou envio rápido demais' },
        ],
      },
      handler: async (req) => {
        await submitContact(deps, req.body);
        // Mesma resposta para mensagem gravada e para a ignorada (armadilha): o robô não distingue.
        return { status: 201, body: ok(null, SUCCESS) };
      },
    },
  ];
}
