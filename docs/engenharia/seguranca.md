# Padrões de segurança

**Situação:** sugestão

## Para todos os produtos

- **Segredos:** nunca no repositório; só `.env.example` com valores fictícios. Segredos diferentes por produto e por ambiente.
- **Dados de clientes:** cada produto é controlador dos próprios dados perante a LGPD. Cruzar dados entre produtos exige base legal e aviso ao titular.
- **HTTPS obrigatório** com HSTS; cabeçalhos de segurança (CSP, X-Content-Type-Options, Referrer-Policy).
- **Senhas** com Argon2id; tokens de sessão com rotação.
- **Limite de requisições** por IP nas rotas públicas e de login.
- **Erros** sem expor detalhes internos; logs sem dados pessoais.
- **Backups** do banco com teste de restauração.
- **Dependências:** varredura automática de vulnerabilidades (Dependabot) e de segredos (GitHub secret scanning).

## Repositórios

- Repositórios de produto **privados** (hoje `zinidtech` e `zinidtech-academy` estão públicos; decisão pendente).
- `SECURITY.md` em todo repositório, com como relatar uma vulnerabilidade.

A Academy já tem `SECURITY.md` e `LGPD.md` próprios, que podem servir de modelo.
