# Submarcas e logos de produtos

**Situação:** regra aprovada (manual da marca, Fase 2)

## Regra

Todo produto usa o **símbolo da ZinidTech** + o **nome do produto em segunda linha** + um **elemento próprio sutil**. O símbolo nunca é alterado.

| Produto | Assinatura | Elemento próprio | Estado |
|---|---|---|---|
| ZinidTech Academy | "ZinidTech" + "ACADEMY" | Trilha de progresso de três módulos sob o símbolo | Pronto (`assets/branding/academy/`) |
| ZinidTech ISP | "ZinidTech" + "ISP" | A definir | Não criado |
| Outros (CRM, Cloud...) | "ZinidTech" + nome | A definir | Não criados |

## Como criar o logo de um produto novo

1. Acrescentar o produto ao script `assets/branding/_source/build_brand.py`, seguindo o modelo da Academy.
2. Gerar as 8 versões (horizontal e compacto em dark, light, mono preto e mono branco), favicon e ícones com `build_brand.py` e `build_png.sh`.
3. Conferir tamanhos mínimos e zona de proteção no [manual](manual-da-marca.md).
4. Registrar o elemento próprio nesta tabela.

## Proibido

- Representar a empresa inteira com o logo de um produto.
- Alterar o símbolo, as cores ou a fonte do wordmark.
