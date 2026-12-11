# 0003 — API de cada plataforma em `/api`, no mesmo endereço

- **Data:** 2026-12-11
- **Situação:** aprovada pelo responsável pela ZinidTech
- **Substitui:** o plano anterior de `api.zinidtech.com.br` como API compartilhada

## Contexto

Com a API única, o endereço `api.zinidtech.com.br` servia o site e a Academy. Depois da separação, cada plataforma tem a própria API. Um subdomínio de API por produto (`api-isp.`, `api-academy.`...) não escala e obriga CORS entre endereços.

## Decisão

Toda plataforma da ZinidTech serve a própria API no mesmo endereço em que roda, em `/api`, no próprio repositório:

| Plataforma | Site | API |
|---|---|---|
| Institucional | `zinidtech.com.br` | `zinidtech.com.br/api` |
| Academy | endereço da Academy | `<endereço da Academy>/api` |
| ISP (futuro) | `isp.zinidtech.com.br` | `isp.zinidtech.com.br/api` |

Não se usa subdomínio de API. O nome `api.zinidtech.com.br` fica livre, reservado para uma eventual API pública da companhia.

## Alternativas consideradas

- **Subdomínio de API por produto:** mais nomes para manter, CORS em toda chamada, cookies e cabeçalhos de segurança mais difíceis.
- **Uma API central para todos:** contraria a independência dos produtos (ADR 0001).

## Consequências

- O frontend chama caminhos relativos (`/api/v1/...`); o navegador não usa CORS.
- O proxy (Caddy/Nginx) de cada plataforma repassa `/api/*` para a API sem tirar o prefixo.
- Neste repositório: `API_URL` deixou de existir no site; o formulário usa `/api/v1/contact`; o `npm run serve` repassa `/api` em desenvolvimento.
- A Academy precisa aplicar a mesma regra no repositório dela (hoje configurada com `api.zinidtech.com.br`).
