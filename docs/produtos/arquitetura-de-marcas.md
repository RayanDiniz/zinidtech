# Arquitetura de marcas e produtos

**Situação:** aprovado

A ZinidTech é a marca principal. Cada produto tem identidade própria, mas sempre ligada à companhia pelo nome ("ZinidTech + produto") e pelo símbolo.

| Marca | Papel |
|---|---|
| ZinidTech | Companhia |
| ZinidTech Academy | Educação e capacitação profissional |
| ZinidTech ISP | Gestão para provedores de internet |
| ZinidTech CRM | Relacionamento com clientes (proposta de nome) |
| ZinidTech Cloud | Serviços em nuvem (proposta de nome) |

Os nomes de produtos futuros são propostas de organização, não compromisso de desenvolver todos.

## Princípios

- **Independência técnica:** cada produto tem repositório, endereço, API e banco próprios ([ADR 0001](../decisions/0001-um-repositorio-por-produto.md)).
- **Identidade comum:** todos seguem o [manual da marca](../marca/manual-da-marca.md) e a [regra de submarcas](../marca/submarcas.md).
- **Nada compartilhado em execução:** código, bancos, segredos e dados de clientes ficam em cada produto. Integração só quando houver necessidade real ([integração](../engenharia/integracao-produtos.md)).
