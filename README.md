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

Nenhum domínio é assumido como registrado ou configurado (ver `docs/site/DEPLOYMENT.md`).

## Documentação

Índice completo em [`docs/README.md`](docs/README.md): empresa, marca, produtos, estratégia, engenharia e decisões (ADRs).

- [Manual da marca](docs/marca/manual-da-marca.md)
- [Catálogo de produtos](docs/produtos/catalogo.md)
- [Governança dos repositórios](docs/engenharia/governanca-repositorios.md)
- [Arquitetura do site e da API](docs/site/ARCHITECTURE.md) · [API](docs/site/API.md) · [Instalação](docs/site/INSTALLATION.md) · [Implantação](docs/site/DEPLOYMENT.md)

## Início rápido

```bash
cp .env.example .env          # ajuste as senhas locais
docker compose up -d          # PostgreSQL e Mailpit
npm run corporate:build       # gera o site em apps/corporate-web/dist
npm run corporate:serve       # http://127.0.0.1:4173, com /api repassado para a API local
npm test                      # testes do site e da API
```

Detalhes em [docs/site/INSTALLATION.md](docs/site/INSTALLATION.md).

## Segurança

Nunca versione `.env` ou credenciais. Apenas `.env.example`, com valores fictícios, faz parte do repositório.
