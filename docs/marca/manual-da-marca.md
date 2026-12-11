# Diretrizes de marca ZinidTech

**Situação:** aprovado. Logotipos, ícones, tokens e regras de uso abaixo estão implementados no repositório (Fase 2). Regra de produtos novos: [submarcas](submarcas.md); tokens e acréscimos sugeridos: [design system](design-system.md).

## 1. Arquitetura de marcas

| Marca | Papel | Domínio |
|---|---|---|
| **ZinidTech** | Marca principal: empresa de tecnologia (sistemas, redes, infraestrutura, segurança, suporte, capacitação) | zinidtech.com.br |
| **ZinidTech Academy** | Submarca educacional: capacitação profissional em tecnologia | `cursos.` ou `academy.zinidtech.com.br` (a decidir) |

A Academy compartilha símbolo, paleta e tipografia da marca principal e acrescenta o nome "Academy" com hierarquia própria e uma trilha de progresso. Slogan sugerido: **"Aprenda tecnologia. Desenvolva seu futuro."**

Futuras submarcas seguem o mesmo modelo: símbolo da ZinidTech + nome da submarca em segunda linha + elemento próprio sutil.

## 2. O símbolo

Um **Z geométrico original**: duas barras horizontais (trilhas) ligadas por uma diagonal vermelha, que representa o caminho entre dois pontos (conexão, rede, fluxo de dados). Foi desenhado sobre grade de 64 x 64 unidades:

- barras de 48 x 8 unidades (x 8 a 56; y 10 a 18 e 46 a 54);
- diagonal paralelogramo, afastada 1 unidade de cada barra;
- a diagonal é o único elemento vermelho, o que mantém o vermelho como destaque e não como cor dominante.

Na **Academy**, o símbolo recebe abaixo uma **trilha de progresso** de três módulos (vermelho, cinza, cinza-escuro): sugere percurso de aprendizado sem alterar o Z.

## 3. Logotipos

Todos os SVGs têm o texto convertido em curvas (não dependem de fonte instalada). O wordmark usa Inter Bold ("Zinid") e Inter Regular ("Tech"); na Academy, "ZinidTech" em Inter Bold e "ACADEMY" em Inter Medium, espaçado para igualar a largura do nome acima.

### ZinidTech: `assets/branding/zinidtech/`

| Arquivo | Uso |
|---|---|
| `logo-horizontal-dark.svg` | Padrão, para fundos escuros |
| `logo-horizontal-light.svg` | Para fundos claros |
| `logo-horizontal-mono-black.svg` | Uma cor, preto (impressão, carimbos, fax) |
| `logo-horizontal-mono-white.svg` | Uma cor, branco (sobre foto ou sobre o vermelho da marca) |
| `logo-compact-{dark,light,mono-black,mono-white}.svg` | Só o símbolo, quando falta espaço (avatar, rodapé, selo) |
| `favicon.svg` / `favicon.ico` | Aba do navegador (ICO com 16, 32 e 48 px) |
| `app-icon.svg` | Ícone de aplicação, quadrado sem cantos arredondados (o sistema aplica a máscara) |
| `pattern-traces.svg` | Padrão de trilhas, tileável 160 x 160, para fundos e seções |
| `png/` | PNGs: horizontais 1600 px de largura (mais margem), compactos 512 px, favicons 16/32/48, ícones 192/512/1024 e `apple-touch-icon.png` (180) |

### ZinidTech Academy: `assets/branding/academy/`

Mesma estrutura, com nomes `logo-academy-horizontal-*`, `logo-academy-compact-*`, `favicon.*`, `app-icon.svg` e `png/`.

### Como regenerar

Os arquivos são gerados por script, para que qualquer ajuste seja reproduzível:

```bash
python3 assets/branding/_source/build_brand.py   # SVGs (requer fonttools e a fonte Inter)
bash assets/branding/_source/build_png.sh        # PNGs e ICO (requer rsvg-convert e ImageMagick)
```

## 4. Paleta oficial

| Uso | Token | Hex |
|---|---|---|
| Vermelho principal | `--zt-red` | `#E32636` |
| Vermelho secundário (hover, pressionado, versão para fundo claro) | `--zt-red-secondary` | `#C91D2B` |
| Fundo principal | `--zt-bg-primary` | `#101114` |
| Fundo secundário | `--zt-bg-secondary` | `#17181D` |
| Superfícies (cards, painéis) | `--zt-bg-surface` | `#202127` |
| Branco | `--zt-white` / `--zt-text-primary` | `#FFFFFF` |
| Cinza de texto | `--zt-text-muted` | `#A1A1AA` |
| Bordas | `--zt-border` | `#303139` |

### Uso do vermelho

Destaque, nunca fundo geral. Usar em: botões principais, links ativos, indicadores de progresso, elementos selecionados, ícones de destaque, indicadores de status, gráficos. Não usar em blocos grandes de fundo nem em parágrafos.

### Contraste (WCAG 2.1), valores calculados

| Combinação | Razão | Situação |
|---|---|---|
| Branco sobre `#101114` | 18,88:1 | Passa AA e AAA |
| Branco sobre `#202127` | 16,05:1 | Passa AA e AAA |
| `#A1A1AA` sobre `#101114` | 7,37:1 | Passa AA e AAA |
| `#A1A1AA` sobre `#202127` | 6,26:1 | Passa AA |
| Branco sobre botão `#E32636` | 4,57:1 | Passa AA (texto normal) |
| Branco sobre `#C91D2B` | 5,68:1 | Passa AA |
| `#E32636` sobre `#101114` | **4,13:1** | **Não passa AA para texto pequeno**; só para texto grande (18 px negrito ou 24 px) e componentes gráficos (mínimo 3:1) |
| `#E32636` sobre `#17181D` | 3,88:1 | Só texto grande e componentes gráficos |
| `#E32636` sobre `#202127` | 3,51:1 | Só texto grande e componentes gráficos |

Regras que decorrem disso:
- **Não** usar `#E32636` como cor de texto corrido ou de links pequenos sobre fundo escuro; para links em texto corrido, usar branco com sublinhado e reservar o vermelho para o estado ativo em itens de navegação de tamanho adequado, ou acompanhar de sublinhado/indicador.
- Botão principal: fundo `#E32636` com texto branco.
- A cor `#303139` (bordas) tem 1,46:1 sobre o fundo e serve só como divisória decorativa; nunca como único indicador de estado.

## 5. Tipografia

- **Família:** Inter (licença SIL Open Font License 1.1, uso comercial permitido). Recomenda-se hospedar a fonte junto à aplicação (self-host) em vez de carregá-la de terceiros, por desempenho e LGPD.
- **Pilha:** `Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`.
- **Monoespaçada** (códigos, comandos): `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.
- **Pesos:** 400 (texto), 500 (rótulos), 600 (subtítulos), 700 (títulos e wordmark).
- **Escala:** 12, 14, 16 (base), 18, 20, 24, 30, 36 e 48 px (tokens `font.size`).
- Título com peso 700; texto de apoio em `#A1A1AA`.

## 6. Espaçamento e proteção do logotipo

- Base de 4 px: tokens `space` 4, 8, 12, 16, 24, 32, 48 e 64 px. Raios: 4, 8 e 12 px.
- **Zona de proteção:** margem livre ao redor do logotipo igual a **uma barra do símbolo** em cada lado, ou seja, a altura da barra do Z (8/44 da altura do símbolo, cerca de 18% dessa altura). Nenhum texto, borda ou imagem entra nessa zona. Os PNGs horizontais já trazem margem transparente.
- **Tamanhos mínimos:** logotipo horizontal ZinidTech, 120 px de largura (digital); horizontal Academy, 140 px; símbolo isolado, 16 px (favicon). Abaixo disso, usar só o símbolo.

## 7. Aplicação

**Permitido**
- Versão `dark` sobre `#101114`, `#17181D` e `#202127`.
- Versão `light` sobre branco ou cinzas muito claros.
- Versão monocromática branca sobre fotos escuras ou sobre o vermelho da marca; preta sobre fundos claros em impressão em uma cor.
- Usar o símbolo compacto onde o espaço for pequeno.

**Proibido**
- Esticar, distorcer, rotacionar, inclinar ou aplicar sombra, brilho ou contorno.
- Trocar as cores, inverter vermelho e branco, ou usar o vermelho em todo o logotipo.
- Reescrever o wordmark em outra fonte, ou separar "Zinid" de "Tech".
- Colocar o logotipo sobre fundos com pouco contraste ou sobre imagens carregadas sem usar a versão adequada.
- Usar o selo da Academy para representar a empresa como um todo; a empresa é sempre apresentada com a marca ZinidTech.

## 8. Design tokens

Em `packages/ui/tokens/`: `tokens.json` (fonte de verdade) e `tokens.css` (variáveis `--zt-*`). Em `packages/ui/tailwind.preset.cjs`, o preset do Tailwind que expõe cores (`brand`, `bg`, `content`, `line`), fontes e raios. As aplicações usarão esses tokens a partir da Fase 3.

Ainda **não definidos** (serão acrescentados com a interface da Academy e do painel, fases 10 e 11): cores semânticas de sucesso, alerta e erro, sombras, estados de foco e componentes.

## 9. Observações legais

- Antes do uso comercial amplo, convém registrar a marca "ZinidTech" no INPI e pesquisar anterioridade. Este repositório não faz essa verificação.
- A fonte Inter é livre (OFL 1.1); o arquivo de licença deve acompanhar a fonte quando ela for hospedada junto à aplicação.
