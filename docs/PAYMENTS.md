# Pagamentos

**Estado:** plano da Fase 1. Implementação na Fase 8.

## Escopo

- Gateways candidatos: Asaas e Mercado Pago. A escolha do primeiro gateway **está em aberto** e depende do responsável pelo projeto.
- Arquitetura com interface de gateway (adapter), para trocar ou adicionar provedores sem alterar o domínio.
- Meios: PIX e cartão, conforme suporte do gateway escolhido.
- Fluxo: pedido → pagamento → webhook validado → confirmação → matrícula liberada.
- Reembolsos, cancelamentos e histórico de transações.

## Regras

- O backend nunca libera acesso com base em confirmação do frontend; somente webhook validado ou consulta direta ao gateway.
- Webhooks: validação de autenticidade conforme o gateway, registro em `payment_webhook_events` e idempotência por (`provider`, `provider_event_id`).
- Valores em centavos.
- Credenciais apenas em variáveis de ambiente.

## Dados empresariais

A configuração de dados da empresa e da conta PJ será feita em `company_settings`/ambiente. Não se presume que o banco do MEI ofereça API de cobrança; o recebimento depende do gateway escolhido e de sua conta vinculada à empresa.
