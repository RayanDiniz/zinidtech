# Design system

**Situação:** tokens e componentes do site aprovados e implementados; acréscimos abaixo são sugestão.

## Origem oficial

| Item | Onde fica |
|---|---|
| Tokens (cores, tipografia, espaçamento, raios) | `packages/ui/tokens/tokens.json` (fonte) e `tokens.css` (variáveis `--zt-*`) |
| Preset do Tailwind | `packages/ui/tailwind.preset.cjs` |
| Logotipos, favicons, ícones, padrão de trilhas | `assets/branding/` (gerados por script) |
| Regras de uso | [manual da marca](manual-da-marca.md) |

Cada produto guarda uma **cópia** desses arquivos, anotando a versão da marca copiada. Atualizar é decisão do produto ([governança](../engenharia/governanca-repositorios.md)).

## O que vale para todos os produtos

- Paleta: vermelho `#E32636` só como destaque, nunca como fundo geral; fundos escuros `#101114`, `#17181D`, `#202127`.
- Tipografia Inter, hospedada junto à aplicação (sem carregar de terceiros).
- Contraste WCAG AA no mínimo; vermelho de marca nunca em texto pequeno sobre fundo escuro.
- Navegação por teclado, foco visível e textos alternativos.
- Layout responsivo de 320 px ao desktop.

Cada produto pode ter interface própria (a Academy tem a sua; um ERP como o ISP terá outra), desde que siga esses pontos e use o logotipo de submarca.

## Acréscimos sugeridos (não aprovados)

| Acréscimo | Por quê |
|---|---|
| Tema claro nos tokens | ERPs são usados o dia inteiro com tabelas densas; muitos usuários preferem fundo claro |
| Cores semânticas: sucesso, alerta, erro, informação | Hoje não existem nos tokens; cada produto inventaria as suas |
| Vermelho de erro diferente do vermelho da marca | Evita confundir destaque de marca com mensagem de erro |
| Estados de foco e desabilitado padronizados | Consistência de acessibilidade entre produtos |
| Número de versão e registro de mudanças da marca | Permite saber qual versão cada produto copiou |

Se a Academy já criou cores semânticas próprias, o primeiro passo é trazê-las para cá e torná-las oficiais.
