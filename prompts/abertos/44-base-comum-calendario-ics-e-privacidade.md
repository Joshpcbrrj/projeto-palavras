# PROMPT 44 — Base comum (2/2): lembretes por calendário (.ics) e página de privacidade

**Critério da revisão de qualidade (Decisão 94)** — Reusar datas do 4 e testar fusos, duplicatas e cancelamento de eventos.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** O `.ics` é, com a extensão (Prompt 47), o único jeito de avisar com o app fechado (Decisão 61a). Só entram as lições marcadas como "Estudar esta lição" (Decisão 53). Valem sobre o texto abaixo até a revisão deste prompt.

```txt
Escopo: calendário (.ics) das revisões e página de privacidade, no site. Fica para depois: a extensão (Prompts 45 a 48).

Contexto: Projeto SkillHNotes. docs/plans/PLANO-EXTENSOES.md, seções 5, 7 e 9. O Prompt 43 criou a porta de plataforma. Os lembretes pelo calendário valem no site (inclusive no navegador do celular) e na extensão, e não guardam nada no aparelho. As lojas exigem uma página de privacidade com endereço público.

Tarefa: Gerar um arquivo de calendário com as revisões de um Caderno e publicar a página de privacidade do app.

## 1. Levantamento antes de editar
- Ler o modelo do Caderno, a classificação das revisões (a função única: `reviewCalendar` (`js/study/review-calendar.js`)), o card do Caderno na tela de revisão e o painel de download (Prompt 21, feito).
- Conferir o formato iCalendar (RFC 5545): eventos de dia inteiro, `UID`, `SEQUENCE`, `VALARM`, quebra de linhas e escape de texto. Apresentar o plano e aguardar aprovação.

## 2. Calendário (.ics)
- Função pura que recebe o Caderno e as opções (horário do lembrete, só atrasadas e de hoje ou todas as futuras) e devolve o texto do arquivo: um evento de dia inteiro por lição, na data de revisão, com o título do Caderno e o número da lição, sem os itens da lição.
- `UID` estável (id do Caderno + id da lição) e `SEQUENCE` igual à versão do conteúdo, para o calendário atualizar o evento ao importar de novo, onde o aplicativo respeitar isso.
- Botão "Adicionar as revisões ao calendário" no card do Caderno e no painel da versão nova, com a escolha do horário. Aviso: o horário depende do aplicativo de calendário, e alguns (como o Google Agenda) podem duplicar eventos ao importar de novo.
- Nome do arquivo no padrão do projeto (prefixo em inglês, como os outros arquivos depois do Prompt 32).

## 3. Página de privacidade
- Página estática do site, nos 8 idiomas, com o que o app faz e não faz (nada sai do aparelho; agenda opcional só na extensão (D1); vozes online e tradução dependem do navegador; o modelo do MP3 e os dicionários vêm de servidores públicos sem levar nada da pessoa).
- Link no rodapé do app e no guia de uso. Endereço estável, para as lojas.
- Se for uma página HTML nova, conferir a CSP e o sw.js.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Documentação técnica (três idiomas): o calendário em notebook.md e a privacidade em security.md. Guia de uso: como adicionar as revisões ao calendário. CHANGELOG com a versão nova.
- Testes: arquivo válido (validador simples de iCalendar no teste), uma lição e muitas, datas na virada do mês e do ano, `UID` e `SEQUENCE`, escape de vírgula, ponto e vírgula e quebra de linha no título, títulos em japonês e russo, opção só atrasadas e de hoje, nenhum item da lição no arquivo, página de privacidade nos 8 idiomas e com os links.

## Validação
`npm run check`. Importar o arquivo no Google Agenda (computador e celular), no calendário do iPhone (se houver aparelho) e no do Windows ou do Thunderbird, e registrar o resultado de importar de novo depois de uma revisão.

## Git
- Branch: `feat/calendario-privacidade`.
- Commit: `feat: export notebook reviews to calendar and add privacy page`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Formato gerado, resultado em cada calendário testado, página de privacidade, testes e limitações.
```
