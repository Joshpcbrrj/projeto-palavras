# PROMPT 7 — Etiquetas de funcionalidade por conteúdo, revisão por conteúdo, limite e "Editar caderno" em dois níveis

**Critério da revisão de qualidade (Decisão 94)** — Manter as duas partes. Fixar precedência de valores e ausência de propagação retroativa. Distinguir etiqueta de organização de opção de estudo.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** As demos saem na mesma sessão das do [Prompt 6 (feito)](https://github.com/Joshpcbrrj/projeto-palavras/blob/3c9e110d86b357d1ab6d957c663b2fdf65bc3603/prompts/abertos/06-subtelas-da-tela-inicial.md) (Decisão 102n). A revisão por conteúdo muda a elegibilidade num lugar só, usado pelo calendário (4), pela fila do dia e pela sessão de erros (4b); testar que os três concordam (Decisão 100p). A unidade da revisão e o estado de agendamento seguem os campos previstos no contrato do 4c (Decisão 100l). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

> **Ajuste da Decisão 124 (31/12/2026):** As demos estão aprovadas: [opções de estudo, dois níveis, limite e contagem](../planejamento/saidas/telas/07-opcoes-de-estudo-demo.png) (1/2) e [tradução embaixo ou ao final](../planejamento/saidas/telas/07-traducao-demo.png) (2/2). Na interface, as etiquetas de funcionalidade se chamam "Opções de estudo". A contagem aparece só no app. A tradução alinhada do Texto sai hoje em duas colunas no PDF (`drawAlignedText`), e não embaixo: a parte 2/2 corrige isso e propõe, no plano, como a recuperação lê o desenho novo e o antigo. Vale sobre o texto abaixo.

```txt
Escopo: em duas partes. 1/2: as etiquetas de funcionalidade de cada conteúdo (Decisão 81g), começando pela repetição espaçada (o modo de revisão por conteúdo, independente, iniciado pelo padrão do Caderno, Decisão 75); o limite de conteúdos escolhido pela pessoa (o padrão continua o máximo, 500); e o "Editar caderno" em dois níveis (os dados do Caderno e a edição de cada conteúdo). 2/2: as etiquetas Tradução (embaixo de cada linha, em sombra, ou ao final do texto, Decisão 81h) e Shadowing, no app, no PDF, no EPUB e na recuperação. Fica para depois: a etiqueta Fonética, reservada aqui e ligada pelos Prompts 14 a 16; o visual definitivo das etiquetas (Prompt 28); a fila com tempo estimado e meta (Prompt 66); os campos criados pela pessoa (Prompt 12); o Caderno v2 (Prompt 32).

Segue o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é desta etapa.

Contexto: Projeto SkillHNotes, Prompt 7 (a antiga etapa E17 da série E, Decisão 48), ampliada pela Decisão 81 (g) e (h). O tipo do Caderno já é a etiqueta do Caderno: um tipo só ou Misto, na capa, no painel e no card (Decisões 55, 69 e 73). O modo de revisão hoje é do Caderno inteiro (Decisão 53: escada `REVIEW_STEPS`, intervalo fixo de 1 a 360 dias ou nenhum, com "Estudar esta lição" por lição), e o limite é fixo em 500 (`muitasSessoes`). A tradução hoje vai só embaixo de cada linha, em sombra (Decisão 42), e o Shadowing é um modo do leitor de Textos. Depois da etapa base (Prompt 3), a interface diz "conteúdo", o editor geral tem rota própria e cada conteúdo tem a Nota. Decisões 9 (dia de estudo), 21 (versão uma vez por download), 41, 42, 53, 73 (o "Editar Caderno"), 75, 79 (11 B a 14 C), 81 e as regras "Camadas do texto" e "Formatos" do CLAUDE.md (o Caderno está na v1: só campos opcionais).
Origem: pedido do dono do projeto, 12/12/2026 (Decisão 75): "O usuário também deve ter uma tag para as lições (repetir espaçado, repetir com tempo customizado e etc). Também quero que o usuário tenha a possibilidade de limitar o número de lições por caderno." E na resposta à questão 07 (17/12/2026, Decisão 81g): "Quero que cada conteúdo tenha campos específicos e tags associados a eles para fazer as funcionalidades. Isso tudo pode ser editado em editar caderno, mas, dependendo do conteúdo criado, ele já deve vir com os campos pré-determinados para facilitar. O livro deve refletir o que o usuário escolher. [...] Vamos ter uma opção para editar os dados do caderno e editar cada lição separadamente." Depende do Prompt 6; o Prompt 4 vem antes (79-15).

Tarefa: Deixar cada conteúdo escolher os recursos que usa (revisão, tradução, shadowing), com o padrão do tipo já marcado, e o livro seguir essas escolhas, sem mudar nada para quem não mexe nelas.

## 1. Pré-condições e divisão
- Duas partes, cada uma um PR com a própria versão:
  - **1/2 Etiquetas, revisão por conteúdo, limite e "Editar caderno":** itens 3.1 a 3.4.
  - **2/2 Tradução e Shadowing:** itens 3.5 e 3.6.
- Demo em imagem antes do código: na 1/2, as etiquetas no editor do conteúdo e o "Editar caderno" com os dois níveis; na 2/2, um texto com a tradução embaixo e o mesmo texto com a tradução ao final, na tela e no livro.

## 2. Levantamento antes de editar
- js/study/review-mode.js (`reviewMode`, `inReview`, `isKeepsake`), js/study/notebook-manage.js (`setReviewMode`, `setLessonStudy`), js/study/lesson-review.js, js/study/notebook-study.js (próxima revisão, status, fila), js/study/review-calendar.js ou o nome final (Prompt 4) e js/study/notebook.js (`newLesson`, `computeNextReview`, `muitasSessoes`, o validador dos campos opcionais).
- O editor geral (Prompt 3) e o "Editar Caderno" (js/ui/editNotebook.js, js/study/notebook-type-change.js), js/ui/lessonDetailsForm.js, js/ui/notebookActions.js, js/ui/notebookEdit.js e o Gerenciar (js/screens/ManageNotebookScreen.js), onde o modo do Caderno é escolhido hoje; o que o Prompt 6 reorganizou.
- 2/2: o leitor de Textos (js/screens/TextScreen.js, o modo shadowing), a tradução na tela e no download (as camadas e a escolha no download), o desenho do texto no PDF (js/pdf/) e no EPUB (js/epub/), a recuperação e o Prompt 24 (camadas do texto), para não fazer o trabalho dele.
- docs/FORMATO-CADERNO.md e docs/ARQUITETURA.md.
- A lógica das etiquetas (padrão por tipo, valor do conteúdo, padrão do Caderno sem propagar) vai num módulo puro de js/study/.

## 3. O que muda
### 3.1 Etiquetas de funcionalidade (1/2; Decisão 81g)
- **Decidido:** cada conteúdo tem etiquetas que ligam e desligam recursos, com o padrão do tipo já marcado ao criar: nos conteúdos de Idiomas, a repetição espaçada; em Palavras, a Fonética (reservada: aparece só quando os Prompts 14 a 16 a ligarem); em Texto, o Shadowing; em Palavras, Frases e Texto, a Tradução, com a posição.
- **Decidido:** as etiquetas aparecem no editor do conteúdo, no card e no livro (uma linha no início do conteúdo, como as etiquetas da E03), e o livro segue as escolhas.
- **Analisar e propor no plano (parada obrigatória):** os nomes e o formato do campo das etiquetas no JSON, o que o validador recusa e como as etiquetas de hoje (as da E03) convivem com as de funcionalidade.

### 3.2 Repetição espaçada por conteúdo (1/2; Decisão 75)
- **Decidido:** cada conteúdo pode ter o próprio modo de revisão: escada (`REVIEW_STEPS`), intervalo fixo de 1 a 360 dias ou nenhum. Sem campo, copiar o padrão na primeira leitura e gravar o modo individual no próximo download. Alterar o padrão não modifica conteúdos existentes. "Estudar esta lição" (Decisão 53) continua e controla a pausa independentemente do modo. Um conteúdo ativo pode pertencer a um Caderno sem revisão. Ao trocar o modo, conservar o histórico e recalcular a próxima data sem simular estudo.
- **Decidido:** o calendário (Prompt 4), a fila e o status usam a elegibilidade por conteúdo num ponto só.

### 3.3 Limite de conteúdos (1/2; Decisão 75)
- **Decidido:** o Caderno pode ter um limite de conteúdos escolhido no "Editar caderno", de 1 a 500 (o padrão é o máximo, 500). O limite não fica abaixo do número de conteúdos que o Caderno já tem. Com o limite cheio, o conteúdo novo (inclusive pelo "Adicionar ao caderno" do Prompt 3) é recusado, com uma mensagem que diz que a pessoa pode aumentar o limite no "Editar caderno". Uma regra só para criação, edição, "Adicionar ao caderno" e Gerenciar (79-14).

### 3.4 "Editar caderno" em dois níveis (1/2; Decisão 81g)
- **Decidido:** o "Editar caderno" tem os dados do Caderno (título, criador, tipo, limite e o padrão das etiquetas e dos campos) e a edição de cada conteúdo separadamente (o editor geral do Prompt 3, com as etiquetas e os campos do conteúdo). O padrão do Caderno não propaga para os conteúdos que já existem (79-11).
- **Analisar e propor no plano:** como a pessoa chega a cada conteúdo a partir do "Editar caderno" (lista, busca simples), sem repetir o Gerenciar.

### 3.4a Revisões e aberturas de cada conteúdo (1/2; pedido do dono, 31/12/2026)
- **Decidido:** cada conteúdo mostra dois números separados. **Revisões:** soma 1 quando a pessoa conclui a revisão do conteúdo. **Aberturas:** soma 1 quando ela abre o conteúdo no app para estudar ou revisar.
- **Decidido:** a contagem vai até 10.000. Acima disso, o texto passa a ser "Mais de 10 mil vezes", e o número guardado para de crescer.
- **Decidido:** os números ficam no arquivo do Caderno, em campos opcionais, e nunca no navegador (Decisão 33): só valem depois do próximo download. O app não vê o PDF ou o EPUB aberto fora dele, e o texto da tela não promete isso. Um Caderno sem os campos começa a contar a partir da versão nova, sem inventar o passado.
- **Decidido:** abrir não conta como dia de estudo nem muda a próxima revisão.
- **Analisar e propor no plano:** os nomes dos campos; se o conteúdo avulso (`.shn`) também conta; onde os números aparecem (card, conteúdo, PDF e EPUB); o que é uma abertura (voltar para a mesma tela ou recarregar a página não deveria somar de novo).
- **Analisar e propor no plano:** se só abrir marca o Caderno como não salvo. Recomendado: não avisar por isso, e gravar a contagem junto no próximo download. Conferir também que duas cópias da mesma versão, diferentes só nas aberturas, não viram um conflito (Estabilização 09).
- O Prompt 53 (estatísticas) usa estes números, sem criar outra contagem.

### 3.5 Tradução embaixo ou ao final (2/2; Decisões 81g e 81h)
- **Decidido:** a etiqueta Tradução de cada conteúdo (Palavras, Frases e Texto) tem a posição: embaixo de cada linha, em sombra (o padrão, como hoje), ou ao final do texto (o texto inteiro primeiro e, depois dele, a tradução). A tela, o PDF e o EPUB seguem a escolha de cada conteúdo. Nunca em outra coluna.
- **Decidido:** a escolha muda no editor do conteúdo e no "Editar caderno" (o padrão do Caderno). Os botões que ligam e desligam cada camada na tela e a escolha das camadas no download continuam.
- **Decidido:** a recuperação pelas páginas reconhece as duas posições, ou registra a perda em `LOSSES`.

### 3.6 Shadowing (2/2)
- **Decidido:** a etiqueta Shadowing de um conteúdo de Texto abre o leitor com o "Modo shadowing" ligado; desligada, o leitor abre como hoje. Nenhuma segunda cópia das ferramentas de áudio do leitor.
- **Analisar e propor no plano:** se o Shadowing aparece no livro (por exemplo, uma marca no início do conteúdo) ou só no app.

## 4. Textos
As etiquetas, as opções do modo de revisão, o campo do limite, a recusa com o caminho para o "Editar caderno", os dois níveis do "Editar caderno", os números de revisões e aberturas (inclusive singular e "Mais de 10 mil vezes"), as posições da tradução e as mensagens do validador e de `LOSSES`.

## 5. Testes
- 1/2: o padrão das etiquetas por tipo ao criar; primeira leitura sem campo, gravação, mudança posterior do padrão sem propagação, pausa e retomada, histórico e conteúdo ativo em Caderno de recordação; com o campo, o próprio modo (escada, intervalo e nenhum) na próxima revisão, na fila, no status, no calendário e no jardim; o limite (cabe, passa e é recusado, abaixo do número de conteúdos, sem o campo é 500, pelo "Adicionar ao caderno"); os dois níveis do "Editar caderno".
- 1/2, contagem: revisão concluída e cancelada; abertura para estudar e para revisar; 0, 1, 10.000 e a seguinte; Caderno sem os campos; valor inválido recusado; ida e volta pelo `.shn` e pelo JSON; abrir sem mudar o dia de estudo nem a próxima revisão; duas cópias que só diferem nas aberturas.
- 2/2: a tradução embaixo e ao final na tela, no PDF e no EPUB, em escrita latina e não latina (a forma latina em cima continua); a troca da posição no conteúdo e no padrão do Caderno; a recuperação das duas posições; o Shadowing ligado e desligado.
- Nas duas: ida e volta JSON → PDF/EPUB → reabrir, com os campos individuais preservados; versão nova uma vez por download e nenhum dia de estudo pelas trocas.
- Ponta a ponta: (1/2) mudar o modo de um conteúdo, limitar o Caderno a 2 conteúdos, ver a recusa e aumentar o limite pelo "Editar caderno"; (2/2) pôr a tradução de um Texto ao final, baixar o PDF e o EPUB e conferir.

## 6. Critérios de aceitação
- 1/2: cada conteúdo mostra as etiquetas do tipo e pode trocá-las, sem mudar nada no Caderno que não usa a opção; o limite vale em toda parte; o "Editar caderno" tem os dois níveis; cada conteúdo mostra as revisões e as aberturas.
- 2/2: o livro segue a posição da tradução escolhida em cada conteúdo, e a recuperação a reconhece.
- O formato continua o Caderno v1, com os campos opcionais no docs/FORMATO-CADERNO.md.

## 7. Parar e perguntar (além do padrão)
- Os nomes dos campos, antes de criá-los.
- Mudança no fluxo de estudo por tipo (princípio 3).
- Qualquer coisa do Prompt 24 (camadas, forma latina) que a tradução ao final pedir.

## 8. Documentação
docs/ARQUITETURA.md, docs/FORMATO-CADERNO.md (os campos), docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md (a tradução ao final, na 2/2), README.md, o "Ajuste" nos Prompts 14 a 16 (a etiqueta Fonética já existe) e 39 (a posição da tradução já existe) e o CHANGELOG em cada parte.

## Validação (roteiro manual)
Mexe no Caderno, no PDF e no EPUB: rodar o `npm run epubcheck`. No navegador: trocar o modo de um conteúdo, limitar o Caderno, pôr a tradução ao final, baixar o PDF e o EPUB, reabrir e recuperar.

## Git
- Branches: `feat/etiquetas-por-conteudo` (1/2) e `feat/traducao-ao-final` (2/2).
- Commits: `feat: feature tags per content, review mode per content and notebook limit` (1/2) e `feat: translation below each line or at the end, per content` (2/2).

## Relatório final (além do padrão)
As etiquetas e onde se escolhem, o modo de revisão por conteúdo, o limite, os dois níveis do "Editar caderno", a tradução ao final no livro, os campos novos e o que muda para o Prompt 28, os Prompts 14 a 16 e 24, o Prompt 12 e o Prompt 13 (Conteúdo livre: regras customizáveis).
```
