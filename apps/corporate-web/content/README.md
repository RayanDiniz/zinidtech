# Conteúdo do site institucional

Na Fase 3 o conteúdo vem destes arquivos JSON. Na Fase 4 a fonte passa a ser a API (tabelas `company_services` e `company_settings`), com o mesmo formato, e o painel administrativo (Fase 11) substitui a edição manual.

**Regra:** nada é exibido como disponível sem estar cadastrado e publicado. Seções sem conteúdo simplesmente não aparecem. Por isso os arquivos abaixo começam vazios, e os textos da empresa precisam ser fornecidos pela ZinidTech.

| Arquivo | O que controla |
|---|---|
| `site.json` | Nome, posicionamento, chamada principal, chamada da Academy, contatos (e-mail, telefone, endereço) e diferenciais |
| `about.json` | História, missão, visão, valores e áreas de atuação (página "Sobre") |
| `services.json` | Serviços. Só os com `"status": "published"` geram página, aparecem nas listas e no sitemap |
| `privacy.json` | Política de privacidade (página `/privacidade/`) |

## Exemplo de serviço

```json
{
  "slug": "desenvolvimento-de-sistemas",
  "name": "Desenvolvimento de sistemas",
  "summary": "Resumo em até 300 caracteres.",
  "description": ["Parágrafo 1.", "Parágrafo 2."],
  "benefits": ["Benefício 1", "Benefício 2"],
  "applications": ["Aplicação 1"],
  "status": "published",
  "order": 1
}
```

- `slug`: letras minúsculas, números e hífens; vira a URL `/servicos/<slug>/`.
- `status`: `published` ou `draft`. Rascunhos são validados, mas nunca publicados.
- `order`: número inteiro; menor aparece primeiro.

Erros de formato interrompem o build com a indicação do campo.
