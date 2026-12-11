# ZinidTech Academy

**Situação:** em desenvolvimento em repositório próprio

- **Repositório:** [`zinidtech-academy`](https://github.com/RayanDiniz/zinidtech-academy)
- **O que é:** plataforma de ensino e capacitação profissional: aplicação do aluno, painel administrativo, cursos, avaliações, certificados com QR Code, pagamentos e suporte ao aluno.
- **API e banco:** próprios, só da Academy. Separada do repositório principal em 2026-12-10 ([ADR 0002](../decisions/0002-separacao-da-academy.md)).
- **Marca:** submarca com trilha de progresso ([submarcas](../marca/submarcas.md)).

## Pendências que envolvem a companhia

- [ ] Endereço definitivo: `cursos.zinidtech.com.br` ou `academy.zinidtech.com.br` (decidir antes da primeira implantação, porque o QR Code dos certificados grava o endereço).
- [ ] Aplicar a regra de API em `/api` no próprio endereço ([ADR 0003](../decisions/0003-api-no-mesmo-endereco.md)); hoje a Academy está configurada com `api.zinidtech.com.br`.

O roteiro técnico, a documentação e as decisões da Academy ficam no repositório dela.
