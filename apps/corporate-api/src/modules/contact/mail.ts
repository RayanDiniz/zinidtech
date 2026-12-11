import type { MailMessage } from '../../ports.ts';
import type { ContactValues } from './schema.ts';

/**
 * Monta o e-mail para a equipe. Texto puro (sem HTML, logo sem injeção de marcação).
 * Assunto fixo e Reply-To só com o e-mail já validado (sem espaços nem quebras de linha),
 * o que impede injeção de cabeçalhos.
 */
export function composeContactMail(values: ContactValues, serviceLabel: string, opts: { from: string; to: string }): MailMessage {
  const lines = [
    'Nova mensagem recebida pelo formulário de contato do site.',
    '',
    `Nome: ${values.name}`,
    `E-mail: ${values.email}`,
    `Telefone: ${values.phone}`,
    `Empresa: ${values.company === '' ? '(não informada)' : values.company}`,
    `Serviço de interesse: ${serviceLabel}`,
    '',
    'Mensagem:',
    values.message,
  ];
  return {
    from: opts.from,
    to: opts.to,
    replyTo: values.email,
    subject: 'Novo contato pelo site ZinidTech',
    text: lines.join('\n'),
  };
}
