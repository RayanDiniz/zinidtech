# Painel administrativo (Fase 11)

Administração da plataforma, em duas partes **separadas** no menu: **Educacional (Academy)** e **Institucional (ZinidTech)**. Disponível só para os papéis `ADMIN` e `SUPER_ADMIN`.

**Status: concluída em parte.** Tudo o que está descrito abaixo existe e foi testado, mas não foi executado contra o Express, o Prisma Client e o PostgreSQL ligados entre si (ver "O que não foi verificado").

## Onde fica e por quê

As telas ficam **dentro de `apps/academy-web`**, no caminho `/admin/*`, e não num aplicativo separado. Motivos:

- Nenhum documento do projeto prevê um domínio de administração (só `zinidtech.com.br`, `cursos.zinidtech.com.br` e `api.zinidtech.com.br`).
- Reaproveita a sessão, o cliente da API, o roteador, o escape de HTML e a CSP da Academy, sem refatorar dois aplicativos.
- A separação pedida (conteúdo institucional x educacional) é feita **no menu e nas rotas**, não em dois sites.

Trade-off: quem acessa `cursos.zinidtech.com.br` baixa também o código da administração (nenhum dado: sem papel de administrador, a API responde 403 e a tela mostra "sem permissão"). A proteção real está sempre na API; esconder a tela é só conveniência.

**Como separar depois**, se a estratégia dos repositórios mudar: os arquivos `src/client/admin-*.ts` não são importados pelas telas do aluno. Basta mover `admin-views.ts`, `admin-pages.ts`, `admin-actions.ts` e `admin-ui.ts` para um novo aplicativo que reaproveite `api.ts`, `router.ts`, `html.ts`, `format.ts` e `ui.ts`, e remover os dois pontos de ligação em `pages.ts` (`ADMIN_PAGES`) e `actions.ts` (`ADMIN_ACTIONS`). Os papéis exigidos ficam na própria tabela de páginas.

## Telas

| Seção | Tela | Caminho |
|---|---|---|
| Geral | Painel (números) | `/admin` |
| Geral | Relatório de vendas (dia ou mês, CSV) | `/admin/relatorios` |
| Geral | Auditoria (somente leitura, com filtros) | `/admin/auditoria` |
| Educacional | Cursos: lista, novo, edição, publicar, arquivar, voltar a rascunho | `/admin/cursos`, `/admin/cursos/novo`, `/admin/cursos/:id` |
| Educacional | Módulos e aulas: criar, reordenar (subir/descer), apagar; edição da aula e anexos (só metadados) | `/admin/cursos/:id`, `/admin/aulas/:id` |
| Educacional | Avaliação: criar, configurar, questões com gabarito, publicar | `/admin/cursos/:id/avaliacao` |
| Educacional | Categorias, instrutores | `/admin/categorias`, `/admin/instrutores` |
| Educacional | Pedidos: lista, detalhe, cancelar, reembolso total | `/admin/pedidos`, `/admin/pedidos/:id` |
| Educacional | Matrículas: lista, suspender, reativar, cancelar, liberar sem pagamento | `/admin/matriculas` |
| Educacional | Certificados: lista, PDF, revogar com motivo | `/admin/certificados` |
| Educacional | Alunos e usuários: busca, suspender, reativar, trocar papel (só `SUPER_ADMIN`) | `/admin/alunos` |
| Institucional | Serviços: criar, editar, publicar, tirar do ar, remover | `/admin/servicos`, `/admin/servicos/novo`, `/admin/servicos/:id` |
| Institucional | Mensagens do formulário de contato | `/admin/mensagens` |
| Institucional | Configurações do site (`public.*` e `company.*`) | `/admin/configuracoes` |

Regras da interface: ação destrutiva pede um segundo clique (o botão muda para "Clique de novo para confirmar" e mostra o aviso; vale por 8 segundos); erros do servidor aparecem embaixo do campo certo (`priceCents` aparece em "Preço"); o preço é digitado em reais (`196,99`) e convertido em centavos sem ponto flutuante; datas de promoção são em horário de Brasília.

## Os números do painel

Definições (valem para o painel, o relatório e o CSV):

- **Venda**: pedido `PAID` com valor maior que zero. Matrícula gratuita não é venda.
- **Faturamento**: soma dos pedidos `PAID`. Pedido `REFUNDED` **sai** do faturamento e aparece em "reembolsado".
- **Pagamento pendente**: pedido `PENDING` ainda dentro do prazo (`expires_at` no futuro). Pedido vencido não conta como pendente.
- **Aluno**: usuário com papel `STUDENT` que não foi apagado.
- **Matrícula com acesso**: `ACTIVE` e dentro da validade.
- Dias e meses seguem o horário de Brasília. O último dia do relatório é inclusivo.
- **Limitação:** o banco não guarda a data do reembolso. No relatório, um pedido reembolsado aparece no **dia do pagamento original**.
- Cursos mais vendidos: até 5 no painel e 10 no relatório, só vendas pagas, ordenados por vendas.

Os cálculos são duas funções SQL (`admin_dashboard` e `admin_sales_report`, migração `20260107000000_admin_reports`), só leitura, que recebem "agora" como parâmetro. Foram testadas **em PostgreSQL real** com datas fixas (`test/db/admin-reports.test.ts`): banco vazio, só `PAID` com valor entra, gratuito/pendente/cancelado/reembolsado fora, pendente dentro do prazo, matrícula vencida, 30 dias, mais vendidos, fuso de Brasília (23:30 do dia 1 e 00:30 do dia seguinte) e os limites do período.

O relatório aceita até 366 dias por dia, ou 5 anos por mês. O CSV usa `;` como separador, vírgula decimal e BOM UTF-8 (abre direto no Excel em português) e neutraliza células que começariam com `=`, `+`, `-` ou `@` (injeção de fórmula).

## API do painel (`/api/v1/admin/...`)

Todas exigem `ADMIN` ou `SUPER_ADMIN`; as de escrita gravam auditoria. Documentadas no OpenAPI.

| Rota | O que faz |
|---|---|
| `GET /dashboard` | Números do painel |
| `GET /reports/sales?from&to&groupBy=day\|month` | Relatório de vendas |
| `GET /audit-logs?action&entityType&entityId&actorUserId&page` | Trilha de auditoria; **sem** rota de escrita |
| `GET/POST /site/services`, `GET/PATCH/DELETE /site/services/:id` | Serviços da empresa (`DRAFT` ou `PUBLISHED`; o `slug` não muda) |
| `GET /contact-messages?status`, `PATCH /contact-messages/:id` | Mensagens (`NEW`, `READ`, `ANSWERED`, `SPAM`) |
| `GET /site/settings`, `PUT/DELETE /site/settings/:key` | Configurações; só chaves `public.*` e `company.*`, valor JSON até 20.000 bytes |

As demais telas usam rotas que já existiam (cursos, módulos, aulas, avaliações, pedidos, matrículas, certificados, usuários); ver `API.md`.

Serviços: **nenhum serviço aparece no site sem estar cadastrado e publicado aqui.** Categorias de serviço se adicionam, editam e removem sem mexer em código.

Configurações: tudo em `public.*` é servido a qualquer visitante em `GET /site/content`. A tela avisa disso. As `company.*` ficam internas. O site institucional **ainda lê os arquivos JSON** em vez de `/site/content` e `/site/services` (decisão pendente desde a Fase 3): cadastrar um serviço aqui hoje **não** muda o site público até essa ligação ser feita.

A trilha de auditoria não guarda dados pessoais: a mudança de situação de uma mensagem grava só o identificador e a nova situação (há teste para isso).

## Papéis

- `ADMIN` e `SUPER_ADMIN`: entram no painel.
- Só `SUPER_ADMIN` troca o papel de alguém e gerencia outros administradores (regra que já existia em `/users`); a tela esconde o botão para `ADMIN`, e a API recusa de qualquer forma.
- Ninguém altera a própria conta pela tela de usuários.
- `INSTRUCTOR` **não** tem acesso ao painel nesta fase (a especificação não define o que um instrutor administra).

## Testes

- Backend: `test/unit/admin.test.ts` (acesso 401/403 em todas as rotas, validação, serviços, mensagens, configurações, relatório, auditoria; achou um defeito real: a decisão entre "publicar" e "atualizar" lia o estado já alterado) e `test/db/admin-reports.test.ts` (SQL em PostgreSQL real). O teste de SQL bruto dos repositórios inclui `admin-repositories.ts`.
- Academy: `test/admin.test.ts` com respostas **reais** da API do painel (`test/fixtures/admin.json`, gerado por `scripts/capture-admin-fixtures.ts`): todas as páginas, conteúdo hostil escapado, carregadores, ações (corpo enviado a cada rota), formatos de dinheiro/data/CSV.
- Chrome real (Playwright) contra o núcleo HTTP real com repositórios em memória: 42 verificações (aluno bloqueado; criar categoria, curso, módulo, aulas; reordenar; avaliação com questão; publicar e ver na vitrine; arquivar com duplo clique; serviço rascunho → publicado → fora do ar, visível ou não em `/site/services`; slug duplicado; mensagem com HTML escapada; configuração pública em `/site/content` e chave inválida recusada; CSV; período inválido; auditoria com filtro; suspender e reativar aluno; celular de 390 px sem rolagem horizontal). **Esse teste não está no repositório.**

## O que não foi verificado

- Os repositórios Prisma do painel (`admin-repositories.ts`) **não foram executados**: só o SQL bruto foi conferido no PostgreSQL e os nomes de modelos e campos foram conferidos contra o `schema.prisma`. Express, Prisma Client e SMTP continuam sem execução.
- No teste de navegador, o painel mostrou números fixos do repositório de mentira; os números reais vieram só do teste de SQL.
- Reembolso: o botão **registra** o reembolso total no sistema; ele não devolve dinheiro (o gateway não foi validado). A tela avisa.
- Só Chrome. Leitor de tela e contraste não foram auditados.

## O que não existe

- Envio de arquivos, vídeo e download de anexos (sem provedor definido); o anexo registra só nome e chave.
- Gráficos (os números são tabelas e cartões), reembolso parcial, filtro de relatório por curso.
- Papel `INSTRUCTOR` com painel próprio.
- Edição de questão de prova com tentativas já feitas (a API trava, a tela também).
- Busca de aluno por CPF (o CPF nunca aparece nas telas).
