# Diretrizes de desenvolvimento

**Situação:** sugestão, baseada no que os repositórios `zinidtech` e `zinidtech-academy` já fazem.

## Código

- Linguagem padrão: TypeScript em Node.js 22.18+ (executa TypeScript direto, sem etapa de compilação).
- A lógica de negócio não depende do framework web nem do banco: depende de interfaces (portas). Isso permite testar sem servidor e sem banco.
- Validação de entrada no servidor (Zod); o frontend valida só para ajudar o usuário.
- Configuração por variáveis de ambiente validadas na inicialização; o processo não sobe com configuração inválida.
- Logs em JSON, sem dados pessoais.

## API

- REST, JSON, versionada (`/api/v1`), servida no mesmo endereço da plataforma ([ADR 0003](../decisions/0003-api-no-mesmo-endereco.md)).
- Resposta padrão `{ success, message, data, meta }` e códigos de erro estáveis.
- Documentação OpenAPI gerada da mesma tabela de rotas.

## Banco

- PostgreSQL, um banco por produto.
- Migrações SQL versionadas são a fonte de verdade; regras de integridade ficam no banco (CHECK, UNIQUE, gatilhos).

## Testes

- Toda regra de negócio tem teste automatizado.
- Testes de banco rodam em PostgreSQL real, num banco temporário.
- O relatório de testes diz o que foi pulado e por quê; nada é dado como testado sem ter rodado.

## Commits e branches

- Branch principal `main` ([ADR 0004](../decisions/0004-branch-principal-main.md)); mudanças por pull request.
- Conventional Commits (`feat(escopo)`, `fix`, `docs`, `chore`, `test`).
