# Estratégia de domínios

**Situação:** a regra de API em `/api` está aprovada ([ADR 0003](../decisions/0003-api-no-mesmo-endereco.md)); os demais endereços são sugestão. Nenhum endereço foi verificado.

## Regras

1. **Aprovado:** cada plataforma serve a própria API no mesmo endereço, em `/api`. Não se usa subdomínio de API.
2. **Sugestão:** cada produto em `<produto>.zinidtech.com.br`.
3. **Sugestão:** `api.zinidtech.com.br` fica reservado para uma eventual API pública da companhia.

| Endereço | Uso | Situação |
|---|---|---|
| `zinidtech.com.br` (+ `www` redirecionando) | Site institucional; API em `/api` | Em uso no código |
| `cursos.` ou `academy.zinidtech.com.br` | Academy; API em `/api` | Nome a decidir |
| `isp.zinidtech.com.br` | ERP para provedores | Sugestão |
| `crm.`, `cloud.` | Produtos futuros | Só reservar o nome |
| `status.zinidtech.com.br` | Página de status dos produtos | Sugestão futura |

## Subdomínio ou domínio próprio

Subdomínios da ZinidTech são o caminho mais simples e o que mais reforça a marca no início. Um domínio próprio entra só se um produto ganhar mercado ou marca que justifique (por exemplo, venda fora do Brasil).

| Critério | Subdomínio | Domínio próprio |
|---|---|---|
| Marca | Produto e companhia se reforçam | Produto parece independente |
| SEO | Pequena vantagem herdada | Começa do zero |
| Segurança | Cookies sem `Domain` evitam vazamento entre produtos | Isolamento natural |
| Custo | Um domínio, um DNS | Um domínio e DNS por produto |
| Internacional | `.com.br` sinaliza Brasil | Permite `.com` |

## Verificações pendentes

- [ ] Disponibilidade de `zinidtech.com` (registro defensivo).
- [ ] Onde está o DNS de `zinidtech.com.br` e quem tem acesso.
