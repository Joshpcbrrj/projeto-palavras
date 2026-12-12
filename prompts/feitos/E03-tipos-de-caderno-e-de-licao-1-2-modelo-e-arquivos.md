# PROMPT E03 (1/2) — Tipos de Caderno e de lição: catálogo, modelo, PDF, EPUB e recuperação

- [x] Feito

```txt
Escopo: o catálogo de tipos, os campos opcionais `tipo` (Caderno e lição), `campos` e `etiquetas`, as regras puras de tipo, a regra de idioma da Decisão 64, o valor inicial de "Estudar" por tipo nas lições novas, a exibição no card "Cadernos abertos", no PDF e no EPUB, a recuperação e a medição do tamanho do JSON. Nesta parte, o tipo, os campos e as etiquetas chegam pelo JSON do Caderno (como a E01 fez com `revisao` e `estudar`); as telas para escolhê-los são da E03 (2/2). Fica para depois: as telas de criar, acrescentar e editar com tipo, campos e etiquetas (E03 2/2); a cifra e a tablatura com letra de largura fixa (horizonte, aprovado no planejamento 04); a estrutura da discografia (Decisão 56, horizonte), por isso o tipo Discografia fica só reservado; Matemática (Decisão 60); modelos criados pela pessoa (horizonte); ícones de cada tipo (43); revisão dos materiais com origem (34 a 36, depois da E03).

Contexto: Projeto SkillHNotes, etapa E03 da série E (Decisão 48), dividida em duas partes no ciclo 05 da E02 (11/12/2026), porque a E02 sozinha deu um PR de cerca de 5.000 linhas. Decisão 55 (tipos de Caderno e de lição; (d) campos guardados ao trocar o tipo, com a medição do tamanho; (e) etiquetas; (f) origem dos materiais), Decisão 64 (idioma por lição fora do tipo Idiomas), Decisão 53 (b): "Estudar" marcada em Idiomas e desmarcada nos outros tipos, Decisão 22 (idioma-base no tipo Idiomas), Decisões 1, 4, 11 e 13, Decisão 68 (d): lógica nova num módulo puro de js/study/, e não no card (js/ui/openNotebooks.js), para não aumentar o que a E07 vai dividir. Catálogo, campos de cada tipo, Caderno misto calculado e princípios 3 e 9 em PLANO-EVOLUCAO.md ("Modelo de dados", "Tipos"). Ler o "Diário de aprendizado" do PLANO-EVOLUCAO.md com o que a E01 e a E02 ensinaram: regras num módulo puro, os módulos antigos consultam o módulo, e a recuperação lê o campo de volta da página (linha do painel, marca do sumário ou marca invisível no PDF, como o estilo das palavras das notas em js/pdf/notes.js), com os padrões e um item em `LOSSES` quando a página não tem a informação.
Origem: Notion, modalidades de Caderno (contexto/CONFLITOS-E-SOBREPOSICOES.md, C2 e N4; respostas 3 e 4 em saidas/02-decisoes.md; contexto/02-visao-e-expansao.md, seção 3). Depende da E01 (modo de revisão e `estudar`), da E02 (notas, que valem em todos os tipos), do Gerenciar (24 a 26, mapa de páginas) e do Prompt 14 (palavras repetidas), que passa a comparar só lições de estudo do mesmo idioma.

Tarefa: Dar um tipo a cada Caderno e a cada lição, com o catálogo, os campos de cada tipo e as etiquetas no modelo, no PDF, no EPUB e na recuperação, sem mudar o fluxo de estudo.

## 1. Pré-condições
- O ciclo 05 da E02 está mesclado na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Se mesmo esta parte passar do tamanho de um PR revisável, parar e perguntar antes de cortar.

## 2. Levantamento antes de editar
- js/config.js (`TYPES`, `typeName`, `LANGUAGES`, `BASE_LANGUAGES`, `baseLanguage`).
- js/study/notebook.js (`validateNotebook`, `validateSession`, `newLesson`, `MAX_NOTEBOOK_SIZE`, a checagem com o código `idiomaLicao` e o erro `outroIdioma` em `NOTEBOOK_MESSAGES`), js/study/notebook-edit.js (a mesma checagem `idiomaLicao` ao editar), js/study/review-mode.js (E01), js/study/notebook-notes.js (E02) e `newNotebookVersion` (js/study/lesson-review.js).
- js/study/notebook-material.js (`createNotebookFromMaterial`, `appendLessonFromMaterial`, `notebookErrorMessage`) e js/study/notebook-repeated.js (Prompt 14).
- js/study/open-notebooks.js e js/ui/openNotebooks.js (card "Cadernos abertos").
- js/study/notebook-content.js (`buildNotebookContent`, sumário), js/pdf/notebook.js (sumário, `notebookPageMap`), js/pdf/raster.js, js/epub/notebook.js.
- O Gerenciar: js/study/notebook-manage.js, js/screens/ManageNotebookScreen.js e o mapa de páginas, que muda se o início da lição ganhar linhas.
- Leitores da recuperação: js/pdf/notebook-recovery.js, js/epub/notebook-recovery.js, js/study/notebook-recovery.js (`LOSSES`).
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. Catálogo
- Em js/config.js, congelado, uma fonte só para telas, validador, PDF, EPUB e i18n: tipos de Caderno (idiomas, musica, poesia, roteiro, livro, frases, anotacoes; discografia reservado, fora da escolha), tipos de lição (palavras, frases, texto, letra, poema, roteiro, trecho, anotacao), o modo de estudo do corpo de cada tipo de lição (palavras → palavras; frases → frases; os outros → texto), os tipos de lição sugeridos e o valor inicial de "Estudar" de cada tipo de Caderno, e os campos de cada tipo, com o formato (texto curto ou ano). Os valores gravados no JSON continuam em português até o Prompt 46 (regra dos formatos); o nome da constante, em inglês.
- Campos propostos no PLANO-EVOLUCAO.md: letra (artista, música, álbum, ano), poema (autor, obra, ano), roteiro (obra ou projeto, cena), trecho (autor, livro, ano, capítulo, páginas), frases (autor, fonte). Conferir e propor no plano antes de gravar.
- Regras puras num módulo novo (provisório: js/study/notebook-types.js; acrescentar a `APP_FILES`): tipo efetivo do Caderno e da lição (com os padrões), tipos de lição permitidos para cada corpo, Caderno misto calculado (lições de mais de um tipo; nunca gravado), valor inicial de "Estudar".

## 4. Modelo (campos opcionais da v1)
- Caderno: `tipo` (sem o campo, idiomas).
- Lição: `tipo` (sem o campo, igual ao `modo`), `campos` (sem o campo, objeto vazio), `etiquetas` (sem o campo, lista vazia).
- Validador: tipo do catálogo e compatível com o `modo` do corpo; `campos` aceita qualquer campo do catálogo, de qualquer tipo (Decisão 55d), com o formato certo; etiquetas sem repetição (maiúsculas e minúsculas não contam), com limite de quantidade e tamanho proposto no plano. Ida e volta idêntica com e sem os campos.
- Lição nova (`newLesson`, ao acrescentar pela tela de hoje): `estudar` vem do tipo do Caderno (Decisão 53b) e `tipo` fica sem o campo (igual ao `modo`).
- Medir o tamanho do JSON com um Caderno grande com campos de todos os tipos guardados (o que a troca de tipo da 2/2 vai produzir); se o efeito for significativo, parar e perguntar (Decisão 55d prevê apagar com aviso).

## 5. Idioma (Decisão 64)
- Tipo Idiomas: a regra de hoje continua (um idioma-base, material de outro idioma recusado).
- Outros tipos: cada lição tem o próprio idioma no `conteudo.idioma`; o idioma do Caderno é só o padrão das lições novas. A checagem `idiomaLicao` (em notebook.js e em notebook-edit.js) e o erro `outroIdioma` passam a valer só no tipo Idiomas, com teste dos dois lados.
- Palavras repetidas (Prompt 14, notebook-repeated.js): só entre lições de estudo do mesmo idioma.

## 6. Card "Cadernos abertos"
- O tipo do Caderno, a marca "Misto" quando calculada, e o tipo e as etiquetas de cada lição. Estilos com os tokens de css/base.css, sem depender só da cor; o visual definitivo é do Prompt 43.

## 7. PDF e EPUB (juntos, montagem única)
- Capa ou painel com o tipo do Caderno; no sumário, o tipo de cada lição quando o Caderno é misto; no início da lição, os campos preenchidos e as etiquetas.
- Escrita não latina pelo caminho de hoje (js/pdf/raster.js). EPUBCheck sem erros (acrescentar um exemplo de Caderno de Música em scripts/generate-sample-epubs.js).
- O mapa de páginas (`notebookPageMap`) e o Gerenciar (PDF e EPUB) continuam apontando para os itens certos com as linhas novas no início da lição, com teste.
- Recuperação: ler de volta o tipo, os campos e as etiquetas, ou listá-los em `LOSSES`, com teste.

## 8. Textos nos 8 idiomas
Nomes dos tipos de Caderno e de lição, dos campos, "Misto", etiquetas, mensagens e `LOSSES`, com o teste de paridade. Os textos das telas de escolha ficam para a 2/2.

## 9. Testes (os dois lados de cada condição)
- Catálogo congelado e completo nos 8 idiomas.
- Validador: com e sem os campos (o Caderno de hoje continua igual), tipo incompatível com o corpo, campo fora do catálogo, ano inválido, etiquetas repetidas com maiúsculas diferentes, limites; ida e volta idêntica (JSON, PDF e EPUB completos).
- Idioma: tipo Idiomas recusa outro idioma; tipo Música aceita lições em coreano e inglês no mesmo Caderno (ao acrescentar e ao editar).
- Misto calculado; "Estudar" inicial em Idiomas e em outro tipo.
- Palavras repetidas só entre lições de estudo do mesmo idioma.
- Card, PDF e EPUB; mapa de páginas e Gerenciar; recuperação com e sem perda. A cobertura não cai.

## 10. Critérios de aceitação
- Um Caderno de hoje abre como tipo Idiomas e se comporta exatamente como antes, no card, no PDF, no EPUB e no Gerenciar.
- Um Caderno de Música (JSON de teste), com letras em dois idiomas, campos e etiquetas, passa por JSON → PDF/EPUB → reabrir com o JSON idêntico; uma lição acrescentada pela tela de hoje aceita outro idioma e nasce sem "Estudar".
- O tamanho do JSON com os campos guardados está medido e registrado em docs/FORMATO-CADERNO.md.

## 11. Parar e perguntar
- Campo ou tipo que não está no PLANO-EVOLUCAO.md nem na Decisão 55; mudança no fluxo de estudo por tipo (princípio 3).
- Efeito significativo no tamanho do JSON (Decisão 55d).
- Qualquer mudança no pacote ou em campo existente do Caderno.
- Ideias novas (cifra, discografia, ícones) vão para o relatório.

## 12. Documentação
docs/FORMATO-CADERNO.md (campos, catálogo, regra de idioma, medição), docs/FORMATO-PDF.md e docs/FORMATO-EPUB.md, docs/ARQUITETURA.md (catálogo e módulo de tipos) e o CHANGELOG.

## Validação
`npm run check`, `npm run epubcheck`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): abrir um Caderno de hoje e um de Música pelo JSON, conferir o card, acrescentar uma lição em outro idioma, baixar o PDF e o EPUB, abrir no Gerenciar, reabrir e recuperar.

## Git
- Branch: `feat/caderno-tipos-modelo`.
- Commit: `feat: add notebook and lesson types to the model, PDF and EPUB`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Catálogo e campos, regra de idioma, o que aparece no card, no PDF e no EPUB, recuperação e perdas, tamanho do JSON medido, testes (com números), cobertura e o que a E03 (2/2) precisa saber.

Depois do merge, executar prompts/E10-nome-do-caderno-e-dos-arquivos.md (Decisão 70, entre as duas partes da E03; o ciclo 05 vem depois da 2/2).
```
