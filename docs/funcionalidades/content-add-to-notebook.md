# Adicionar ao caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Conteúdos

| Ficha    |                                                                                                                                                                                                                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                          |
| Acesso   | Editor geral, botão "Adicionar ao caderno"                                                                                                                                                                                                                                                                          |
| Módulos  | [`study/content-editor.js`](../../js/study/content-editor.js) (`notebookTypeFor`, `positionOptions`, `addContentToOpen`), [`screens/content/add.js`](../../js/screens/content/add.js), [`study/open-notebooks.js`](../../js/study/open-notebooks.js), [`study/written-lesson.js`](../../js/study/written-lesson.js) |
| Testes   | [`content-editor.test.js`](../../tests/content-editor.test.js), [`content-editor-screen.test.js`](../../tests/content-editor-screen.test.js), [`open-notebooks-written.test.js`](../../tests/open-notebooks-written.test.js), [`e2e/content.spec.js`](../../e2e/content.spec.js)                                    |
| Formatos | [FORMATO-CADERNO](../FORMATO-CADERNO.md)                                                                                                                                                                                                                                                                            |
| Decisões | 80 (todo conteúdo nasce avulso), 83, 87 (destino e rascunhos), 73 (Tornar Misto)                                                                                                                                                                                                                                    |
| Origem   | [Estabilização 02](https://github.com/Joshpcbrrj/projeto-palavras/blob/0c4645b0e7aeed8f4a159395c8d3816b3a7b407f/prompts/estabilizacao/feitos/02-destinos-e-rascunhos.md) · Prompt 3, parte 1b (feito)                                                                                                               |

## Objetivo

Levar o conteúdo escrito no editor para um Caderno. O "Adicionar ao caderno" do fim do estudo fica em [Caderno a partir de um material](notebook-from-material.md).

## Fluxo normal

1. O diálogo oferece três destinos: um Caderno aberto nesta visita, outro arquivo de Caderno (`.shn`, JSON, PDF ou EPUB) ou um Caderno novo.
2. Num Caderno aberto, "Onde entra": no fim (o padrão), no início ou depois de um conteúdo.
3. Num Caderno novo, o tipo sugerido é o primeiro do catálogo que sugere o tipo do conteúdo (Música para a Letra, Diário para o Diário, Idiomas para o Texto com tradução); sem nenhum, o Misto.
4. O conteúdo entra no Caderno da visita. A linha de estado diz "As mudanças estão só neste Caderno aberto" até "Salvar meu Caderno".

## Alternativas e cancelamento

- Tipo que o Caderno não aceita: o aviso de tipo restrito, com "Tornar Misto".
- Ao reabrir um Caderno no diálogo, a escolha se mantém mesmo se a lista mudar de ordem. O título, o criador e as opções do Caderno novo ficam no diálogo até ele fechar.
- Se o destino ou a posição não existir mais, a pessoa escolhe de novo antes de adicionar.
- Cancelar não muda nenhum Caderno.

## Regras e limites

- O destino é confirmado pelo `id` do Caderno, não pela posição na lista.
- Um Caderno em conflito de cópias é recusado ([Cópias](notebook-conflicts.md)).
- A Nota do conteúdo vai junto e, no Caderno, fica na entrada do conteúdo, fora do pacote (Decisão 101).
- O conteúdo novo conta como dia de estudo. A versão nova sai uma vez por download.
- Limite de 500 conteúdos por Caderno.

## Privacidade

Tudo fica em memória até o download do Caderno.

## Acessibilidade e idiomas

Diálogo por `openDialog`, com rótulos e foco de volta ao botão. Textos nos 8 idiomas.
