# PROMPT 20 — Revisão do Caderno: regras e funções puras

- [ ] Feito

> **Revisto no ciclo 05 da E01 (11/12/2026):** nomes trocados pelos de hoje (prompts/nomes.md), a nota do planejamento 04 incorporada ao texto (a próxima data vem de `nextReviewByMode`, da E01), a correção da "Próxima revisão" apontada para onde o erro está hoje e o módulo novo chamado `js/study/lesson-review.js` (escolha do dono do projeto: `notebook-review` já é o nome do teste da tela "Revisar arquivo").

```txt
Escopo: regras e funções puras da revisão, sem tela. Fica para depois: tela e downloads (22); trocar o modo e marcar a lição no Gerenciar (24 a 26).

Contexto: Projeto SkillHNotes. Fase P6 do PLANO-DE-MELHORIAS.md e Decisões 9, 16, 21, 23 e 53. A etapa E01 (prompts/feitos/E01-modo-de-revisao-do-caderno-e-estudar-esta-licao.md, versão 3.28.0) criou os campos opcionais `revisao` e `estudar` e o módulo js/study/review-mode.js; este prompt usa esse módulo. A revisão foi dividida em dois prompts (Decisão 16): este cria as regras e as funções puras, sem interface; o Prompt 22 cria o fluxo na tela e os arquivos. Os identificadores estão em inglês (Prompt 16); os campos do JSON continuam em português (`versaoConteudo`, `etapaRevisao`, `dataRevisao`, `ultimaRevisao`, `sessoes`).

Como a revisão funciona (Decisão 23): a pessoa revisa uma lição estudando-a nos modos que já existem (Palavras e Frases: flashcards, escuta ativa, ditado ou quiz; Texto: leitura e shadowing). Durante o estudo, "Entendi" e "Revisar" marcam cada item (`nivel` 'forte' e 'fraca'); no Texto, valem as marcações "Revisar" dos trechos. Em "Concluir revisão", ela responde para a lição inteira: "Lembrei" avança a etapa; "Preciso rever" volta para 1 dia (na escada) ou mantém o intervalo fixo (Decisão 53). O app sugere a resposta pela proporção de "Entendi", mas quem decide é a pessoa. A unidade de revisão é a lição inteira, e só entram as lições na revisão (modo diferente de "nenhum" e `estudar` diferente de `false`).

Tarefa: Criar as funções puras da revisão: registrar a revisão de uma lição pelo modo do Caderno, sugerir o resultado, montar o resumo, a regra única de versão nova do Caderno e corrigir a "Próxima revisão".

## 1. Levantamento antes de editar
- js/study/review-mode.js: `reviewMode`, `inReview`, `reviewLessons`, `isKeepsake` e `nextReviewByMode(notebook, lesson, gotRight, reviewDate)`, que devolve `{etapaRevisao, dataRevisao}` ou `null` para a lição fora da revisão (o comentário do arquivo já aponta este prompt).
- js/study/notebook.js: `computeNextReview`, `recordStudyDay`, `validateNotebook`, `appendLesson` (soma `versaoConteudo`).
- js/study/notebook-edit.js: `editLesson` (soma `versaoConteudo`).
- js/study/notebook-study.js: `reviewSummary` (`nextReview` só entre as futuras), `reviewMarks` (marca "Pendente"), `notebookStatus`.
- js/study/open-notebooks.js: `openNotebookSummary`, que já calcula a revisão mais próxima entre todas as lições na revisão (a E01 corrigiu só o card).
- js/study/notebook-content.js (`buildDashboard`) e js/ui/openNotebooks.js (`notebookCalendarHtml`): os dois mostram "Nenhuma revisão futura" a partir de `reviewSummary`.
- js/study/study-result.js (Prompt 15): `sessionProgress`, `itemsProgress`, `markLevel`, `togglePassageMark`, o resultado do estudo.
- js/services/notebook-files.js: `notebookForDownload` só desconta o aviso da cópia quebrada; não soma 1 em `versaoConteudo`.
- js/study/notebook-recovery.js: a recuperação também soma `versaoConteudo + 1` (por volta da linha 699).
- js/pdf/format.js: `createPackage` e `validatePackage`.

## 2. Versão nova do Caderno (regra única)
- Função pura `newNotebookVersion(notebook, origin, {today})` em js/study/lesson-review.js: `versaoConteudo` = versão do Caderno enviado (`origin`) + 1 e `dataAtualizacao` = hoje. A base é sempre a versão do arquivo enviado: baixar de novo as mesmas mudanças não soma outra vez. Preserva os campos opcionais (`revisao`, `estudar`, os do Prompt 11).
- Usada uma vez por download pela revisão (Prompt 22) e pelo Gerenciar (Prompts 24 a 26), em que várias alterações e o "Desfazer" não podem fazer a versão pular números (Decisão 21).
- `appendLesson`, `editLesson` e a recuperação continuam somando dentro da operação (uma ação, um download). Se ficar mais simples, passam a usar a mesma função por dentro, sem mudar o comportamento, com teste.
- Atualizar o CLAUDE.md ("Versão nova do Caderno": trocar "`novaVersaoCaderno`, quando existir" pelo nome real).

## 3. Registrar a revisão de uma lição
- Função pura `recordLessonReview(notebook, lessonId, {remembered, content, today})`, em js/study/lesson-review.js (acrescentar a `APP_FILES` do sw.js):
  - recusa a lição fora da revisão (`inReview` falso: `estudar: false` ou modo "nenhum"), com erro claro e teste;
  - troca o `conteudo` da lição pelo resultado do estudo (progresso por item e marcações dos trechos), validado por `createPackage`; os itens e o texto não mudam (recusar se mudarem);
  - calcula a etapa e a data com `nextReviewByMode(notebook, lesson, remembered, today)`, a partir de hoje, inclusive para uma lição futura revisada antes da data; não chamar `computeNextReview` direto. No intervalo fixo, `etapaRevisao` não muda;
  - registra o dia de estudo (`recordStudyDay`) e `ultimaRevisao` = hoje (campo do Caderno; hoje nenhuma função o preenche);
  - não muda `versaoConteudo` (fica para `newNotebookVersion`), nem `revisao`, `estudar`, a variante, o título e as datas de criação.
- Lição de Texto: não tem nível por item; o resultado são as marcações "Revisar" dos trechos.

## 4. Sugestão de resultado
- Função pura `suggestResult(contentBefore, contentAfter)`: em Palavras e Frases, a proporção de itens marcados "Entendi" entre os estudados; em Texto, a proporção de trechos sem marcação "Revisar". Propor o limite (por exemplo, 80% sugere "Lembrei") e o que fazer quando nada foi marcado (sem sugestão). Reutilizar o que js/study/study-result.js já faz.

## 5. Resumo e situação
- Função pura `lessonReviewSummary(before, after, reviewedIds, {today})`: lições revisadas, "Lembrei" e "Preciso rever", pendentes que sobraram, próximas datas, sequência e Status do caderno (`notebookStatus`). Só as lições na revisão contam; num Caderno de recordação não há o que resumir.
- Próxima revisão: `reviewSummary.nextReview` considera só as futuras, e o painel do PDF e do EPUB (`buildDashboard`) e o calendário do app (`notebookCalendarHtml`) mostram "Nenhuma revisão futura" mesmo com lições atrasadas ou de hoje. Corrigir na origem, com uma regra só, igual à de `openNotebookSummary` (todas as lições na revisão), e fazer o card usar a mesma função. Atualizar docs/FORMATO-CADERNO.md (hoje diz "próxima revisão futura"). Testes com atrasadas, de hoje, só futuras e Caderno de recordação, no app, no PDF e no EPUB.
- Marca "Pendente" do sumário (`reviewMarks`): mantém o comportamento atual (some quando há revisão concluída no dia, porque `ultimaRevisao` é do Caderno). Agora que `recordLessonReview` preenche `ultimaRevisao`, conferir o comportamento com teste e manter docs/FORMATO-CADERNO.md coerente.

## 6. Termos (Decisão 23)
- O nível por item se chama "Entendi" e "Revisar" na interface, como no estudo avulso, e não "fácil" e "difícil". Reutilizar as chaves que já existem. Trocar "fácil/difícil" onde ainda aparece: docs/FORMATO-CADERNO.md (seção do nível por item) e os comentários de js/study/notebook.js e js/pdf/notebook-recovery.js. O PLANO-DE-MELHORIAS.md já não usa esses termos.

## 7. Documentação e testes
- Atualizar docs/FORMATO-CADERNO.md (revisão, versão nova, "Pendente", próxima revisão), docs/ARQUITETURA.md (módulo novo) e o CHANGELOG com a versão nova (Decisão 62: correção visível no app, PDF e EPUB; funcionalidade sem tela sobe o segundo número).
- Testes (os dois lados de cada condição): versão nova a partir da origem e sem somar duas vezes; revisão com "Lembrei" e com "Preciso rever" em cada etapa da escada e no intervalo fixo (a etapa não muda); lição fora da revisão recusada (desmarcada e modo "nenhum"); lição futura revisada antes; conteúdo com itens diferentes recusado; dia de estudo sem duplicar; `ultimaRevisao`; lição de Texto; sugestão com e sem marcações e no limite; resumo; próxima revisão com atrasadas, de hoje, só futuras e de recordação; imutabilidade; campos opcionais do Prompt 11 e da E01 preservados. Cobertura de 100% em js/study/.

## Parar e perguntar
- Se precisar de uma regra que não está nas Decisões 23 e 53.
- Se a correção da "Próxima revisão" mudar o layout do PDF ou do EPUB, ou a recuperação pelas páginas.
- Ideias novas vão para o relatório, sem aumentar o escopo.

## Validação
`npm run check`. Conferir no navegador (claro, escuro e celular) a linha "Próxima revisão" do card, do calendário e do painel do PDF e do EPUB com o Caderno de teste tests/fixtures/notebook-review-modes.json.

## Git
- Branch: `feat/caderno-revisao-regras`.
- Commit: `feat: add notebook review rules and content version helper`.
- Versão: sobe o segundo número (Decisão 62), com a entrada do CHANGELOG. Marcar "Feito" e mover este arquivo para prompts/feitos/, atualizando os links. Abrir PR contra a main. Não fazer push sem autorização.

## Relatório final
Funções, regra de versão, limite da sugestão, correção da próxima revisão, testes (com números), cobertura antes e depois e limitações.
```
