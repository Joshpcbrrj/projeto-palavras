# PROMPT 9 — Sumário Com Datas E Calendário De Estudo Do Caderno

- [x] Feito

```txt
Contexto: Projeto "Aprendendo Palavras". Fase P9 do PLANO-DE-MELHORIAS.md (sumário com datas e calendário). O Prompt 8 já está concluído (`diasEstudo`, sequência, status, `situacaoRevisoes`, `revisoesPendentes` e área de metadados).

Tarefa: Acrescentar ao sumário do Caderno a data de revisão de cada lição, com as marcas de atrasada, de hoje e de pendente, e mostrar um calendário visual das últimas semanas, com um quadrado por dia (estudou ou não), no PDF, no EPUB e no app.

## 1. Sumário (PDF e EPUB)
- Cada linha: rótulo 'Lição {n}' (chave do Prompt 7, que respeita a ordem de cada idioma, como "第 1 课") · Modo · nome e, abaixo, "Revisar em <dia da semana, data completa>".
- Marca colorida para lições atrasadas e para as de hoje (na data de geração), sempre com texto além da cor (acessibilidade e leitores de EPUB sem cor). A classificação vem de `situacaoRevisoes` (Prompt 8).
- Marca de pendente nas lições atrasadas ou de hoje quando, na data de geração, há dia de estudo registrado hoje (`diasEstudo`) e `ultimaRevisao` não é hoje: o dia veio de uma lição nova ou editada, sem revisão (Prompt 8).
- Manter os links internos do sumário do PDF e a navegação do EPUB válida no EPUBCheck.

## 2. Calendário: dados
- Função pura `calendarioEstudo(caderno, {hoje, semanas})`: semanas completas (por exemplo, as últimas 12), cada dia com a data e se houve estudo. Marcar hoje. Avaliar marcar os dias com revisão agendada, se não poluir.
- Primeiro dia da semana conforme o idioma da interface.

## 3. Calendário no PDF e no EPUB
- Calendário na área de metadados, antes do sumário (Prompt 8), sob "Situação em <data>".
- PDF: quadrados desenhados com o jsPDF, com uma marca de texto Latin-1 nos dias de estudo (por exemplo, "x"), para o calendário ser legível impresso sem cor e lido pela recuperação do Prompt 11. EPUB: grade em XHTML e CSS simples, válida no EPUBCheck, legível sem cor (marca ou texto) e com o mesmo período do PDF.

## 4. Calendário no app
- Ao enviar o JSON ou o Caderno (PDF ou EPUB), o calendário fica sempre visível na tela, para a pessoa consultar a qualquer momento, calculado com a data de hoje.
- Apresentar na proposta onde ele fica (tela Revisar, tela inicial ou painel fixo) e como se comporta no celular; aguardar aprovação. Usar os tokens de css/base.css (tema escuro).
- Acessível: cada dia com rótulo (data e "estudou" ou "não estudou").

## 5. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/FORMATO-CADERNO.md, docs/FORMATO-EPUB.md e docs/ARQUITETURA.md, e marcar no plano os itens do sumário e do calendário.
- Testes: linhas do sumário com 'Lição {n}' nos 8 idiomas, data e dia da semana, marcas de atrasada, de hoje e de pendente, links do sumário do PDF, semanas completas, virada de mês e de ano, primeiro dia da semana por idioma, dias com e sem estudo, hoje marcado, o mesmo calendário no PDF e no EPUB, EPUBCheck sem erros, calendário visível no app depois de abrir JSON, PDF e EPUB, tema escuro.

## Validação
`npm run check`. Conferir no navegador (claro, escuro e celular) e num leitor de EPUB.

## Git
- Branch: `feat/caderno-sumario-calendario`.
- Commit: `feat: add review dates to the notebook summary and a study calendar`.
- Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Sumário, calendário no PDF, no EPUB e no app, arquivos, testes e limitações.
```
