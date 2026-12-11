# ZinidTech

Repositório institucional da **ZinidTech**: site da empresa, API institucional, marca oficial e documentação corporativa.

Os produtos da ZinidTech vivem em repositórios próprios. A **ZinidTech Academy** está em [`zinidtech-academy`](https://github.com/RayanDiniz/zinidtech-academy) desde 2026-12-10. O estado deste repositório antes da separação está guardado na branch `backup/pre-limpeza-academy`.

## Componentes

| Componente | Caminho | Endereço | Estado |
|---|---|---|---|
| Site institucional (estático) | `apps/corporate-web` | `zinidtech.com.br` | Pronto; faltam os textos da empresa |
| API institucional | `apps/corporate-api` | `zinidtech.com.br/api` | Núcleo e banco testados; Express, Prisma Client e SMTP ainda não executados |
| Marca: logotipos e scripts | `assets/branding` | — | Origem oficial da marca |
| Marca: design tokens | `packages/ui` | — | Origem oficial dos tokens |

**Regra de endereços:** cada plataforma serve a própria API no mesmo endereço, em `/api` (por exemplo, `zinidtech.com.br/api`). Não há subdomínio de API. Ver [`docs/decisions/0003-api-no-mesmo-endereco.md`](docs/decisions/0003-api-no-mesmo-endereco.md).

Nenhum domínio é assumido como registrado ou configurado (ver `docs/DEPLOYMENT.md`).

## Documentação

- [Arquitetura](docs/ARCHITECTURE.md)
- [API institucional](docs/API.md)
- [Banco de dados institucional](docs/DATABASE.md)
- [Instalação](docs/INSTALLATION.md)
- [Implantação](docs/DEPLOYMENT.md)
- [Roadmap](docs/DEVELOPMENT-ROADMAP.md)
- [Identidade visual (manual da marca)](docs/BRAND-GUIDELINES.md)
- [Decisões registradas (ADRs)](docs/decisions/)

## Início rápido

```bash
cp .env.example .env          # ajuste as senhas locais
docker compose up -d          # PostgreSQL e Mailpit
npm run corporate:build       # gera o site em apps/corporate-web/dist
npm run corporate:serve       # http://127.0.0.1:4173, com /api repassado para a API local
npm test                      # testes do site e da API
```

Detalhes em [docs/INSTALLATION.md](docs/INSTALLATION.md).

## Segurança

Nunca versione `.env` ou credenciais. Apenas `.env.example`, com valores fictícios, faz parte do repositório.
