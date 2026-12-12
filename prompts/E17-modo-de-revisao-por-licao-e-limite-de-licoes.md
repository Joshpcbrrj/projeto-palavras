# PROMPT E17 — Modo de revisão por lição e limite de lições do Caderno

- [ ] Feito

```txt
Escopo: dois campos opcionais novos do Caderno v1: o modo de revisão de cada lição (a etiqueta de revisão da lição, que herda o modo do Caderno e pode ser trocada) e o limite de lições escolhido pela pessoa no "Editar Caderno" (o padrão continua o máximo, 500). Fica para depois: o visual definitivo das etiquetas (Prompt 43), a fila com tempo estimado e meta (Prompt 81), o calendário (E14), os campos criados pela pessoa (E09), o Caderno v2 (Prompt 46).

Contexto: Projeto SkillHNotes, etapa E17 da série E (Decisão 48). Decisão 75 (pedido do dono do projeto durante a E12, 12/12/2026). O tipo do Caderno já é a etiqueta do Caderno: um tipo só ou Misto, na capa, no painel e no card (Decisões 55, 69 e 73). O modo de revisão hoje é do Caderno inteiro (Decisão 53: escada `REVIEW_STEPS`, intervalo fixo de 1 a 360 dias ou nenhum, com "Estudar esta lição" por lição), e o limite de lições é fixo em 500 (`muitasSessoes`). Decisões 9 (dia de estudo), 21 (versão uma vez por download), 53, 73 (o "Editar Caderno") e a regra dos formatos do CLAUDE.md (o Caderno está na v1: só campos opcionais). Ler o relatório do PR da E12 e o "Diário de aprendizado" do PLANO-EVOLUCAO.md.
Origem: pedido do dono do projeto, 12/12/2026: "O tipo de caderno é uma tag para cadernos, e aparece na capa. O caderno pode ter uma só tag (tipo) ou tipo misto. O usuário também deve ter uma tag para as lições (repetir espaçado, repetir com tempo customizado e etc). Também quero que o usuário tenha a possibilidade de limitar o número de lições por caderno. Por padrão, vem com limite máximo, mas ele pode escolher por exemplo: 500 lições, 100 lições e por aí vai." Escolhas do dono do projeto no mesmo dia: a lição herda o modo do Caderno e pode trocar; com o limite cheio, o app recusa a lição nova e indica que a pessoa pode editar o Caderno para aumentar o limite. Depende da E12.

Tarefa: Deixar a pessoa escolher como cada lição é revisada e quantas lições o Caderno pode ter, sem mudar nada para quem não mexe nessas opções.

## 1. Pré-condições
- A E12 e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Se o plano passar do tamanho de um PR revisável, parar e propor a divisão (sugestão: 1/2 o modo de revisão por lição; 2/2 o limite de lições).

## 2. Levantamento antes de editar
- js/study/review-mode.js (`reviewMode`, `inReview`, `isKeepsake`), js/study/notebook-manage.js (`setReviewMode`, `setLessonStudy`), js/study/lesson-review.js, js/study/notebook-study.js (próxima revisão, status, fila) e js/study/notebook.js (`newLesson`, `computeNextReview`, `muitasSessoes`, o validador dos campos opcionais).
- js/study/notebook-type-change.js e js/ui/editNotebook.js (E12): o "Editar Caderno" recebe o limite.
- js/ui/lessonDetailsForm.js (a seção "Lição"), js/ui/writtenLesson.js, js/ui/notebookActions.js, js/ui/notebookEdit.js e o Gerenciar (js/screens/ManageNotebookScreen.js), onde o modo do Caderno é escolhido hoje.
- O PDF e o EPUB (js/pdf/notebook.js, js/epub/notebook.js, js/study/notebook-content.js) e a recuperação (js/study/notebook-recovery.js): a etiqueta de revisão da lição e o limite precisam aparecer e voltar na ida e volta.
- docs/FORMATO-CADERNO.md e docs/ARQUITETURA.md.
- Regra 68(d): a lógica nova num módulo puro de js/study/, sem aumentar o js/ui/openNotebooks.js.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. O que muda (Decisão 75)
- **Decidido:** o tipo do Caderno continua sendo a etiqueta do Caderno: um tipo só ou Misto (nada muda aqui).
- **Decidido:** cada lição pode ter o próprio modo de revisão: escada (`REVIEW_STEPS`), intervalo fixo de 1 a 360 dias ou nenhum. Sem o campo, a lição segue o modo do Caderno, como hoje. A etiqueta aparece no card, no PDF e no EPUB. "Estudar esta lição" (Decisão 53) continua.
- **Decidido:** o Caderno pode ter um limite de lições escolhido pela pessoa no "Editar Caderno", de 1 a 500 (o padrão é o máximo, 500). O limite não fica abaixo do número de lições que o Caderno já tem. Com o limite cheio, a lição nova é recusada, com uma mensagem que diz que a pessoa pode aumentar o limite no "Editar Caderno".
- **Analisar e propor no plano:**
  - Os nomes e o formato dos dois campos novos (por exemplo, `revisao` na lição, com o mesmo formato do `revisao` do Caderno, e `limiteLicoes` no Caderno) e o que o validador recusa.
  - Onde a pessoa escolhe o modo da lição: na seção "Lição" (criar, "Nova lição", "Incrementar", "Editar lição"), no Gerenciar, ou nos dois. Trocar o modo da lição não conta como dia de estudo; a etapa e a data de revisão: recalcular ou manter.
  - O modo "nenhum" na lição e o "Estudar esta lição": se viram uma coisa só ou continuam separados. O Caderno de recordação (Decisão 53c) com lições em revisão.
  - Onde o limite recusa: "Nova lição", "Criar Caderno", "Incrementar ao Caderno" e o Gerenciar, com a função única da regra.
  - Como a etiqueta da lição aparece no PDF e no EPUB (linha no início da lição, como as etiquetas da E03) e na recuperação.

## 4. Estilo e acessibilidade
- Estilos com os tokens de css/base.css, sem depender só da cor; o visual definitivo é do Prompt 43. Diálogos por `openDialog`. Acessível pelo teclado, com rótulos, e o foco volta para quem abriu.

## 5. Textos nos 8 idiomas
As opções do modo da lição, a etiqueta, o campo do limite, a recusa com o caminho para o "Editar Caderno" e as mensagens do validador, com o teste de paridade.

## 6. Testes (os dois lados de cada condição)
- Lição sem o campo segue o modo do Caderno; com o campo, o próprio (escada, intervalo e nenhum), na próxima revisão, na fila, no status e no jardim.
- Limite: a lição que cabe entra; a que passa é recusada com a mensagem; o limite abaixo do número de lições é recusado; sem o campo, 500.
- Ida e volta: JSON → PDF/EPUB → reabrir com o JSON idêntico, com e sem os campos; a recuperação pelas páginas.
- Versão nova uma vez por download e nenhum dia de estudo pelas trocas.
- Teste de ponta a ponta com o axe: escolher o modo de uma lição, limitar o Caderno a 2 lições, ver a recusa e aumentar o limite pelo "Editar Caderno"; baixar e reabrir. A cobertura não cai.

## 7. Critérios de aceitação
- Cada lição mostra a etiqueta do modo de revisão e pode trocá-lo, sem mudar nada no Caderno que não usa a opção.
- O limite de lições vale em toda parte, com a recusa que indica o "Editar Caderno".
- O formato continua o Caderno v1, com os dois campos opcionais no docs/FORMATO-CADERNO.md.

## 8. Parar e perguntar
- Os itens "Analisar e propor no plano" do item 3, inclusive os nomes dos campos antes de criá-los.
- Mudança no fluxo de estudo por tipo (princípio 3).
- Ideias novas vão para o relatório.

## 9. Documentação
docs/ARQUITETURA.md, docs/FORMATO-CADERNO.md (os dois campos), README.md e o CHANGELOG.

## Validação
`npm run check`, `npm run test:e2e` e, antes do PR, os arquivos de ponta a ponta que a etapa mexe com `--project=webkit --repeat-each=5`. `npm run epubcheck`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): trocar o modo de uma lição, limitar o Caderno, baixar o PDF e o EPUB, reabrir e recuperar.

## Git
- Branch: `feat/modo-da-licao-e-limite`.
- Commit: `feat: let each lesson choose its review mode and limit the notebook lessons`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
O modo de revisão por lição (onde se escolhe e como aparece), o limite (onde recusa), os campos novos, testes (com números), cobertura e o que muda para o Prompt 43, a E14 e a E09.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
