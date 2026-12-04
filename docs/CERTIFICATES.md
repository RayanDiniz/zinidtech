# Certificados

**Estado:** plano da Fase 1. Implementação na Fase 9.

## Condições de emissão (todas obrigatórias)

1. Pagamento confirmado, quando aplicável.
2. Matrícula válida.
3. Ao menos 80% de conclusão dos conteúdos obrigatórios.
4. Avaliação realizada.
5. Nota igual ou superior a 7,0.

A verificação ocorre apenas no backend.

## Conteúdo do PDF

Nome do aluno, curso, carga horária, data de conclusão, data de emissão, identificação da ZinidTech Academy, código único e QR Code.

O certificado identifica o curso como **curso livre de capacitação** e não alega equivalência a diplomas de cursos técnicos ou de graduação reconhecidos pelo MEC.

## Validação pública

`https://cursos.zinidtech.com.br/validar/CODIGO` informa se o certificado é autêntico ou inexistente e mostra nome do aluno, curso, carga horária, datas e status (válido ou revogado). **Nunca** exibe CPF ou e-mail.

## Revogação

Somente por ação administrativa, com registro em `certificate_events` e `audit_logs`.
