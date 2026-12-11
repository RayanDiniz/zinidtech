# Integração entre produtos

**Situação:** sugestão

Cada produto funciona sozinho. Integração só entra quando um gatilho concreto aparecer, para não criar dependências antes da hora.

| Nível | O que entra | Gatilho |
|---|---|---|
| 0 — hoje | Nada além da marca; links entre sites | Já vale |
| 1 — marca versionada | Pacote de marca com versão e registro de mudanças | Começo do ISP |
| 2 — conta única ZinidTech | Login único (OIDC) com provedor pronto (ex.: Keycloak, Zitadel), em vez de construir um | Clientes usando 2 produtos e pedindo um só login |
| 3 — organizações e assinaturas | Cadastro central de empresas clientes e cobrança recorrente | Venda de pacotes com mais de um produto |
| 4 — eventos entre produtos | Notificações e integrações por eventos (ex.: provedor do ISP matricula técnicos na Academy) | Caso de negócio concreto e pago |

## Preparação sem custo

Para chegar ao nível 2 sem retrabalho, cada produto já deve:

- usar o e-mail como identificador único do usuário;
- isolar o login num módulo próprio;
- usar emissor e audiência próprios nos tokens (a Academy usa `zinidtech-academy-api`).
