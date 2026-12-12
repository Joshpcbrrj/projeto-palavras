# Ciclo 05 da E03: os Prompts 34 a 36 depois dos tipos (12/12/2026)

A Decisão 55 (f) manda rever os materiais com origem (Prompts 34 a 36) depois da E03, para não duplicar os tipos de lição. O ciclo 05 da E03 fez a análise; o dono do projeto escolheu registrar agora e reorganizar no ciclo 05 antes do Bloco C, quando esses prompts estiverem perto de rodar (Decisão 72). Este arquivo é o ponto de partida daquele ciclo. As linhas citadas são da `main` em 7067c54.

## O que a E03 já entregou

- Os tipos de lição `letra` (artista, título da música, álbum, ano), `poema` (autor, obra, ano), `roteiro` (obra, cena), `trecho` (autor, livro, ano, capítulo, páginas) e `anotacao`, em `js/config.js` (`LESSON_TYPE_CATALOG`, `LESSON_FIELDS`), com a escolha nas telas (`js/study/lesson-details.js`), o PDF, o EPUB e a recuperação (`docs/FORMATO-CADERNO.md`, "Tipos de Caderno e de lição").
- Todos esses tipos usam o corpo de texto: o tipo muda o rótulo e os campos, nunca o fluxo de estudo (`js/study/notebook-types.js`, princípio 3).
- O validador recusa campo fora do catálogo (`js/study/notebook.js`).
- Já existiam antes: o completar do leitor (cloze por frase, `js/screens/TextScreen.js`), a tradução alinhada (`traducaoAlinhada`, `js/pdf/format.js`) e o embaralhar opcional do modo Frases.

Não existem: link externo, leitura de LRC, tempo de cada frase das legendas (`js/text/subtitles.js` descarta os tempos), divisão por estrofe, anotação por linha e leitura dos metadados (`dc:creator`, Title) de um arquivo aberto.

Os três prompts dizem que "4 a 33 já estão concluídos"; os Prompts 27 a 33 não foram feitos.

## Prompt por prompt

| Prompt | O que a E03 já cobre                                                      | O que sobra                                                                                                   | Conflito com as decisões novas                                                                                                              | Classificação sugerida |
| ------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 34     | A origem do material é `tipo` + `campos`; "meu texto" é Anotação ou Texto | Divisão por linha e estrofe, refrão contado uma vez, estudo "embaralhado e depois na ordem", link ao original | Fluxo próprio da Letra (princípio 3); links externos não decididos (Decisão 66); o campo `source` e a "outra origem" duplicam a E03 e a E09 | Substituir             |
| 35     | Trecho de livro é o tipo `trecho`; o mais próximo de filme é `roteiro`    | LRC, tempo da cena, sugestão do tipo e dos campos pelos metadados                                             | Campos novos (direção, episódio, canal, ocasião): ficam para a E09 (Decisão 72b); depende dos Prompts 32 e 33                               | Dividir e mover        |
| 36     | Tradução alinhada e cloze por frase já existem                            | Completar o texto inteiro, montar na ordem, estrofes e "Refrão primeiro", nota por linha                      | A tradução embaixo de cada linha é o Prompt 39 (Decisões 42 e 59); quatro funções num PR só                                                 | Dividir                |

Nomes antigos que os prompts ainda usam: `ARQUIVOS_APP` → `APP_FILES`, `IDIOMAS_INTERFACE` → `UI_LANGUAGES`, `extrairTextoLegendas` → `extractSubtitleText`, "Aprendendo Palavras" → SkillHNotes. O Prompt 39 cita `js/pdf/caderno-recuperar.js`, hoje `js/pdf/notebook-recovery.js`, e diz depender do 36.

## Proposta para o ciclo antes do Bloco C

Os Prompts 34 a 36 viram dois prompts, e a tradução vai para o 39:

- **A — Versos, estrofes e exercícios do corpo de texto:** dividir por linha e estrofe e marcar o refrão (campos opcionais da v1, Decisão 72c), completar o texto ampliando o cloze que existe, montar na ordem, "Praticar as frases" (abre o modo Frases com as linhas sem mudar a lição), estrofes no PDF e no EPUB. Vale para todo corpo de texto, não só a Letra (princípio 3). Depois da E11 e da E04.
- **B — Origem pelo arquivo:** ler LRC, guardar o tempo de cada frase (campo opcional da v1, Decisão 72c), sugerir o tipo e os campos pelos metadados do EPUB, do PDF e do LRC. Depois do 33 e antes do 78, que supõe o LRC lido.
- **Para o 39:** toda a tradução embaixo de cada linha; tirar a dependência do 36.
- **Para o 73:** o índice "por tema" passa a agrupar pelo `tipo` e pelas etiquetas.
- **Sai:** o campo `source`, o nome automático da lição (a Decisão 69f já põe o tipo na etiqueta: "Lição 2 · Letra") e a "outra origem" (E09).

## Decidido pelo dono do projeto (Decisão 72)

- Filme, série, vídeo e discurso não ganham tipos nem campos no catálogo: a pessoa usa os campos próprios da E09 sobre Roteiro ou Trecho.
- Estrofes, tempo da cena e anotação por linha, quando entrarem, entram como campos opcionais do Caderno v1, sem esperar a v2.

## Perguntas que ficam para aquele ciclo

1. O link para o original entra? Os links externos continuam não decididos (Decisão 66).
2. O "embaralhado e depois na ordem" vira uma opção de exercício de todo texto?
3. A anotação por linha continua, ou basta a nota da E02 e da E04 ligada à lição?
4. O prompt A vai antes dos Prompts 27 a 33 ou espera por eles?
