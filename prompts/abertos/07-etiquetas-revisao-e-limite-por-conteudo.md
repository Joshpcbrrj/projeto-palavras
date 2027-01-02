# PROMPT 7 — Etiquetas de funcionalidade por conteúdo, revisão por conteúdo, limite e "Editar caderno" em dois níveis

- [ ] Feito

Segue o [contrato](../CONTRATO.md) e o [padrão das etapas E](../CONTRATO.md#padrão-das-etapas-e-decisão-78). Abaixo, só o que é deste prompt.

## Objetivo

Cada conteúdo escolhe os recursos que usa (revisão, tradução, shadowing), já com o padrão marcado, e o livro segue as escolhas. Nada muda para quem não mexe nelas.

Pedido do dono (12 e 17/12/2026): "O usuário também deve ter uma tag para as lições (repetir espaçado, repetir com tempo customizado e etc). Também quero que o usuário tenha a possibilidade de limitar o número de lições por caderno." "O livro deve refletir o que o usuário escolher. [...] Vamos ter uma opção para editar os dados do caderno e editar cada lição separadamente."

## Estado atual

- O modo de revisão é do Caderno inteiro (`revisao`), e `estudar` liga e desliga cada conteúdo. `inReview`, em `js/study/review-mode.js`, já decide a elegibilidade. O modo ainda é lido direto do Caderno em `js/study/error-session.js`, `notebook-content.js` (duas vezes), `lesson-review-flow.js` e `js/screens/manage/workspace.js`.
- O limite é fixo: `MAX_LESSONS = 500`, em `js/study/notebook.js`, com a recusa `muitasSessoes`.
- "Editar Caderno" já separa os dados do Caderno de "Editar um conteúdo" (Prompt 6, feito).
- A tradução alinhada do Texto sai embaixo no leitor e no EPUB, mas em duas colunas no PDF (`drawAlignedText`, em `js/pdf/exporter.js`), contra a Decisão 42. O Shadowing é um modo do leitor de Textos.

## Pré-condições e dependências

- Prompt 6 (feito), o ciclo 05 dele e a correção do foco ao voltar ao início mesclados na `main`.
- Demos aprovadas em 31/12/2026 (Decisão 124f e g): [opções de estudo, dois níveis, limite e contagem](../planejamento/saidas/telas/07-opcoes-de-estudo-demo.png) (1/2) e [tradução embaixo ou ao final](../planejamento/saidas/telas/07-traducao-demo.png) (2/2). Demo nova só para o que fugir delas.

## Decisões

- **Em vigor:** 9, 21, 33, 41, 42, 53, 73, 75, 79 (08 e 11 a 15), 81 (c, g e h), 94, 97e, 100 (l e p), 102n, 124 (f e g) e 129 (d). Onde a 53(d) mantém as datas ao trocar o modo, vale a 79-13, que recalcula a próxima.
- **Abertas, para o quadro da parte que as usa:** os itens "Analisar e propor no plano".
- **Aberta, para o quadro do PR 1a:** a [questão 12](../decisoes/12-modo-de-visualizacao.md) (V1 a V4) diz que bloqueia o plano deste prompt, e o ciclo 05 do Prompt 3 não a respondeu. Recomendação: a tela de visualização fica fora daqui, num prompt próprio, com a posição escolhida pelo dono.

## Leitura específica

- PRs #219, #221 e #222 e o [inventário do Prompt 6](../planejamento/saidas/06-subtelas-inventario.md).
- `js/study/`: `review-mode.js`, `notebook-manage.js` (`setReviewMode`, `setLessonStudy`), `lesson-review.js`, `notebook-study.js`, `review-calendar.js`, `notebook.js` e `notebook-type-change.js`.
- Telas: `js/ui/editNotebook.js`, `lessonDetailsForm.js`, `notebookEdit.js`, `notebookActions.js`, `addToNotebook.js`, `js/ui/openNotebooks/`, `js/screens/content/` e `js/screens/manage/`.
- Na 2/2: `js/screens/TextScreen.js`, `js/screens/text/`, `js/pdf/exporter.js`, `js/pdf/notebook-recovery.js`, `js/epub/exporter.js` e o [Prompt 24](24-camadas-do-texto-forma-latina-original-e-traducao.md), para não fazer o trabalho dele.
- [FORMATO-CADERNO](../../docs/FORMATO-CADERNO.md), [review-mode](../../docs/funcionalidades/review-mode.md), [notebook-edit](../../docs/funcionalidades/notebook-edit.md) e [translation](../../docs/funcionalidades/translation.md).

## Escopo e exclusões

Entram a revisão, a tradução e o Shadowing por conteúdo, o limite, os dois níveis e a contagem. Ficam para outros prompts: a Fonética, com o lugar reservado e sem aparecer na tela (14 a 16); o visual definitivo (28); a fila com tempo estimado e meta (66); os campos criados pela pessoa (12); o Caderno v2 (32).

## Partes

Duas partes, a 1/2 em três PRs (ciclo 05 do Prompt 6), nesta ordem, cada um com a própria versão. O 1a é o segundo PR da rodada de Idiomas; o 1b, o 1c e a 2/2 vêm depois dela (Decisão 125h):

- **1/2, PR 1a:** opções de estudo e revisão por conteúdo.
- **1/2, PR 1b:** limite de conteúdos e "Editar Caderno" em dois níveis.
- **1/2, PR 1c:** contagem de revisões e aberturas.
- **2/2:** tradução embaixo ou ao final e Shadowing.

## Requisitos

### Opções de estudo (1a; a 2/2 completa)

- **Decidido:** na interface, as etiquetas de funcionalidade se chamam "Opções de estudo". São separadas das etiquetas `#`, que só organizam.
- **Decidido:** cada conteúdo nasce com o padrão marcado: repetição espaçada nos de Idiomas; Shadowing em Texto; Tradução, com a posição, em Palavras, Frases, Texto e Texto com tradução (Decisão 125); Fonética em Palavras, reservada.
- **Decidido:** aparecem no editor do conteúdo, no card e no livro, na linha "Estudo: …" do início do conteúdo.
- **Precedência:** o valor gravado no conteúdo, depois o padrão do Caderno e, por último, o do tipo. Mudar um padrão nunca altera os conteúdos que já existem.
- **Regra num lugar só:** um módulo puro de `js/study/` calcula o padrão e o valor efetivo.
- **Decidido (129d):** o quiz também é uma opção de estudo, em Palavras e Frases, ligada por padrão e desligável na edição do conteúdo.
- **Analisar e propor no plano (129d):** o que "ligado" faz (o quiz oferecido em "Configurar" ou já marcado), o que acontece sem dois significados diferentes, que o quiz exige hoje, e se o quiz de Frases, que ainda não existe, cabe no 1a ou vai num PR próprio.
- **Analisar e propor no plano:** os nomes e o formato dos campos, o que o validador recusa e como a linha "Estudo: …" convive com as etiquetas `#`. Recomendação: Tradução e Shadowing só aparecem na tela na 2/2, quando funcionarem.

### Revisão por conteúdo (1a)

- **Decidido (125d):** a escolha aparece no editor do Texto com tradução, como na [demo](../planejamento/saidas/telas/idiomas-texto-com-traducao-demo.png), e em todos os outros tipos.
- **Decidido:** cada conteúdo tem o próprio modo: escada (`REVIEW_STEPS`), intervalo fixo de 1 a 360 dias ou nenhum. Sem o campo, o padrão do Caderno é copiado na primeira leitura e gravado no próximo download.
- **Decidido:** "Estudar este conteúdo" controla a pausa, independentemente do modo. Um conteúdo ativo pode estar num Caderno sem revisão.
- **Decidido:** trocar o modo conserva o histórico e recalcula a próxima data, sem simular estudo.
- **Decidido:** a elegibilidade e o modo por conteúdo saem de um ponto só, usado pelo calendário, pela fila do dia, pela sessão de erros e pelo status. Nenhum módulo lê o modo direto do Caderno.
- A unidade da revisão e o estado de agendamento seguem os [campos reservados](../../docs/FORMATO-SHN.md#campos-reservados) no contrato do 4c (100l).

### Limite de conteúdos (1b)

- **Decidido:** de 1 a 500, no "Editar Caderno", com 500 por padrão, e nunca abaixo do que o Caderno já tem.
- **Decidido:** uma regra só para criar, editar, adicionar ao caderno (no editor e no fim do estudo) e Gerenciar.
- **Decidido:** com o Caderno cheio, o conteúdo novo é recusado. O aviso diz que dá para aumentar o limite, oferece "Editar Caderno" e guarda o que a pessoa escreveu.

### "Editar Caderno" em dois níveis (1b)

- **Decidido:** os dados do Caderno (título, criador, tipo, limite e padrão dos conteúdos novos) e a lista dos conteúdos, com busca pelo título ou pela etiqueta. Cada um abre no editor dele, com as opções e os campos. O que mudou nos dados é salvo antes de abrir um conteúdo. Mover e apagar continuam no Gerenciar.

### Revisões e aberturas (1c)

- **Decidido:** dois números por conteúdo. **Revisões** soma 1 quando a pessoa conclui a revisão. **Aberturas** soma 1 quando ela abre o conteúdo no app para estudar ou revisar.
- **Decidido:** até 10.000. Acima disso, o texto é "Mais de 10 mil vezes", e o número guardado para de crescer.
- **Decidido:** ficam em campos opcionais do arquivo do Caderno, nunca no navegador, e só valem depois do próximo download. Sem os campos, a contagem começa agora, sem inventar o passado.
- **Decidido:** aparecem só no app, que não promete contar o PDF ou o EPUB aberto fora dele. Abrir não é dia de estudo nem muda a próxima revisão.
- **Analisar e propor no plano:** os nomes dos campos; se o avulso (`.shn`) conta; o que é uma abertura (voltar à mesma tela ou recarregar não deveria somar); se abrir marca o Caderno como não salvo. Recomendação: não avisar por isso e gravar a contagem no próximo download. Duas cópias da mesma versão que só diferem nas aberturas não viram conflito.

### Tradução e Shadowing (2/2)

- **Decidido:** a Tradução de cada conteúdo fica embaixo de cada linha, em sombra (o padrão), ou ao final, depois do texto inteiro. Tela, PDF e EPUB seguem a escolha. Nunca em outra coluna: as duas colunas do PDF saem.
- **Decidido:** a posição muda no editor do conteúdo e, como padrão, no "Editar Caderno". Continuam os botões que ligam cada camada e a escolha das camadas no download.
- **Decidido:** a recuperação pelas páginas reconhece as duas posições ou registra a perda em `LOSSES`.
- **Decidido:** com o Shadowing ligado, o leitor abre com o "Modo shadowing"; desligado, abre como hoje. Sem segunda cópia das ferramentas de áudio.
- **Analisar e propor no plano:** como a recuperação do PDF lê o desenho novo e o antigo, em colunas; se o Shadowing aparece no livro, como na linha "Estudo: …" da demo.

### Parar e perguntar

Os nomes dos campos, antes de criá-los; mudança no fluxo de estudo por tipo (princípio 3); qualquer coisa do Prompt 24 que a tradução ao final pedir.

## Contratos e fluxos

- O formato continua o Caderno v1, só com campos opcionais. Um Caderno sem eles abre e funciona como antes.
- Trocar opções dá uma versão nova por download e nenhum dia de estudo.
- Cancelar a edição não muda nada.
- O PDF e o EPUB não levam cópia do JSON (97e): o que o livro não mostra, como o limite e a contagem, entra na lista de perdas da recuperação.

## Privacidade e acessibilidade

- Nada no navegador. Textos novos nos 8 idiomas, inclusive singular e plural da contagem.
- Teclado em tudo, recusa anunciada e foco de volta a quem abriu, inclusive na ida ao "Editar Caderno" pelo Caderno cheio e na volta do editor à lista.

## Testes e aceite

- **1a:** padrão por tipo ao criar; primeira leitura sem campo, gravação e padrão mudado depois, sem propagação; pausa e retomada; troca de modo com o histórico intacto; conteúdo ativo em Caderno de recordação; os três modos na próxima revisão e no status. Calendário, fila e sessão de erros concordam sobre os mesmos conteúdos.
- **1b:** limite que cabe, que recusa, abaixo do número de conteúdos e sem o campo, por todos os caminhos; o texto escrito continua depois da recusa; busca e edição pelos dois níveis.
- **1c:** revisão concluída e cancelada; abertura para estudar e para revisar; 0, 1, 10.000 e a seguinte; sem os campos; valor inválido recusado; duas cópias que só diferem nas aberturas.
- **2/2:** as duas posições na tela, no PDF e no EPUB, em escrita latina e não latina, com a forma latina em cima; troca no conteúdo e no padrão; recuperação das duas posições e do PDF antigo; Shadowing ligado e desligado.
- **Em todos:** ida e volta pelo `.shn` e pelo JSON sem diferença; recriação pelo PDF e pelo EPUB com o valor ou a perda registrada; `npm run epubcheck`.
- **Ponta a ponta, com axe:** mudar o modo de um conteúdo (1a); limitar a 2 conteúdos, ver a recusa e aumentar o limite (1b); ver os números depois de abrir e revisar (1c); pôr a tradução ao final, baixar o PDF e o EPUB e conferir (2/2).
- **Roteiro manual:** o mesmo percurso, comparado com as demos, reabrindo e recuperando os arquivos.

## Documentação

ARQUITETURA, FORMATO-CADERNO, as páginas das funcionalidades mexidas, README e CHANGELOG em cada PR; FORMATO-PDF e FORMATO-EPUB quando o livro mudar. Os Prompts 14 a 16, 21 e 24 já citam este; o que mudar para eles fica em DECISOES, com "Prompts afetados" (121b).

## Rastreabilidade

ID 7 da matriz. Critério da revisão de qualidade (Decisão 94): manter as duas partes, fixar a precedência, sem propagação retroativa, e distinguir etiqueta de organização de opção de estudo. Incorporados: os ajustes das Decisões 102 e 124 e a divisão da 1/2.

## Pendências e retomada

Anotar aqui cada PR mesclado. Entre eles, retomar com `Execute o prompt prompts/abertos/07-etiquetas-revisao-e-limite-por-conteudo.md`.

## Encerramento

| PR  | Branch                        | Commit                                                         |
| --- | ----------------------------- | -------------------------------------------------------------- |
| 1a  | `feat/etiquetas-por-conteudo` | `feat: study options and review mode per content`              |
| 1b  | `feat/limite-e-dois-niveis`   | `feat: notebook content limit and two-level notebook editor`   |
| 1c  | `feat/contagem-por-conteudo`  | `feat: count reviews and openings per content`                 |
| 2/2 | `feat/traducao-ao-final`      | `feat: translation below each line or at the end, per content` |

O relatório diz onde se escolhe cada opção, os campos novos e o que muda para os Prompts 12, 13, 14 a 16, 24 e 28. O ciclo 05 vem depois da 2/2.
