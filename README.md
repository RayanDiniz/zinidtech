# ZinidTech

Ecossistema digital da **ZinidTech**, empresa de tecnologia, e de sua unidade de educação, a **ZinidTech Academy**.

> **Status:** Fase 1 (arquitetura e estrutura do monorepositório). Nenhuma aplicação foi implementada ainda; os diretórios em `apps/` e `packages/` contêm apenas a descrição do que será construído nas próximas fases.

## Componentes

| Componente | Caminho | Domínio planejado | Fase |
|---|---|---|---|
| Site institucional | `apps/corporate-web` | zinidtech.com.br | 3 |
| API REST | `apps/backend` | api.zinidtech.com.br | 4 em diante |
| Plataforma Academy | `apps/academy-web` | cursos.zinidtech.com.br | 10 |
| Tipos compartilhados | `packages/shared-types` | n/a | 4 |
| Configuração compartilhada | `packages/shared-config` | n/a | 4 |
| Componentes de UI | `packages/ui` | n/a | 2 |

Os domínios são planejados; este repositório não assume que estejam registrados ou configurados (ver `docs/DEPLOYMENT.md`).

## Documentação

- [Arquitetura](docs/ARCHITECTURE.md)
- [Banco de dados](docs/DATABASE.md)
- [API](docs/API.md)
- [Instalação](docs/INSTALLATION.md)
- [Pagamentos](docs/PAYMENTS.md)
- [Certificados](docs/CERTIFICATES.md)
- [Implantação](docs/DEPLOYMENT.md)
- [Roadmap de desenvolvimento](docs/DEVELOPMENT-ROADMAP.md)
- [Identidade visual](docs/BRAND-GUIDELINES.md)

## Início rápido (infraestrutura local)

```bash
cp .env.example .env      # ajuste as senhas locais
docker compose up -d      # PostgreSQL e Mailpit
```

Detalhes em [docs/INSTALLATION.md](docs/INSTALLATION.md).

## Segurança

Nunca versione `.env` ou credenciais. Apenas `.env.example`, com valores fictícios, faz parte do repositório.
