# Documentação da ZinidTech

Documentação corporativa da ZinidTech e técnica do site institucional. Cada produto documenta a própria parte técnica no repositório dele.

Cada arquivo diz no topo a sua **situação**:

- **Aprovado:** decidido pelo responsável pela ZinidTech.
- **Sugestão:** recomendação ainda não aprovada.
- **PENDENTE:** depende de informação que só a empresa pode dar. Nada foi inventado; as perguntas estão no próprio arquivo.

## Empresa

| Documento | Situação |
|---|---|
| [Apresentação institucional](empresa/apresentacao.md) | PENDENTE |
| [História e propósito](empresa/historia-e-proposito.md) | PENDENTE |
| [Missão, visão e valores](empresa/missao-visao-valores.md) | PENDENTE |
| [Posicionamento de mercado](empresa/posicionamento.md) | PENDENTE (atributos da marca aprovados) |

## Marca

| Documento | Situação |
|---|---|
| [Manual da marca](marca/manual-da-marca.md) | Aprovado (implementado na Fase 2) |
| [Design system](marca/design-system.md) | Tokens aprovados; acréscimos são sugestão |
| [Submarcas e logos de produtos](marca/submarcas.md) | Regra aprovada |

## Produtos

| Documento | Situação |
|---|---|
| [Arquitetura de marcas e produtos](produtos/arquitetura-de-marcas.md) | Aprovado |
| [Catálogo de produtos](produtos/catalogo.md) | Aprovado (estado de cada produto) |
| [ZinidTech Academy](produtos/academy.md) | Em desenvolvimento |
| [ZinidTech ISP](produtos/isp.md) | Planejado; detalhes PENDENTES |

## Estratégia

| Documento | Situação |
|---|---|
| [Estratégia comercial](estrategia/comercial.md) | PENDENTE |
| [Estratégia de domínios](estrategia/dominios.md) | Regra de `/api` aprovada; demais endereços são sugestão |
| [Roadmap corporativo](estrategia/roadmap-corporativo.md) | Sugestão |

## Engenharia

| Documento | Situação |
|---|---|
| [Diretrizes de desenvolvimento](engenharia/diretrizes-desenvolvimento.md) | Sugestão (baseada no que os repositórios já fazem) |
| [Padrões de segurança](engenharia/seguranca.md) | Sugestão |
| [Padrões de documentação](engenharia/padroes-documentacao.md) | Sugestão |
| [Governança dos repositórios](engenharia/governanca-repositorios.md) | Parte aprovada, parte sugestão |
| [Integração entre produtos](engenharia/integracao-produtos.md) | Sugestão |
| [Decisões registradas (ADRs)](decisions/README.md) | Aprovado |

## Site e API institucionais (técnico)

[Arquitetura](site/ARCHITECTURE.md) · [API](site/API.md) · [Banco de dados](site/DATABASE.md) · [Instalação](site/INSTALLATION.md) · [Implantação](site/DEPLOYMENT.md) · [Roadmap técnico](site/ROADMAP.md)

## Como manter

- Uma decisão nova vira um ADR em `decisions/` e atualiza o documento do tema.
- Ao preencher um item PENDENTE, troque a situação no topo do arquivo e nesta tabela.
