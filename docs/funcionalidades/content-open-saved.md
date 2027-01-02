# Abrir conteúdo salvo

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Conteúdos

| Ficha    |                                                                                                                                                                                                                                                                                                                            |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                 |
| Acesso   | Tela inicial, seção "Continuar", "Abrir conteúdo salvo"                                                                                                                                                                                                                                                                    |
| Módulos  | [`ui/homeActions.js`](../../js/ui/homeActions.js), [`study/content-editor.js`](../../js/study/content-editor.js) (`savedContentFrom`, `contentFromPackage`), [`files/importer.js`](../../js/files/importer.js), [`files/shn-importer.js`](../../js/files/shn-importer.js), [`epub/importer.js`](../../js/epub/importer.js) |
| Testes   | [`content-editor.test.js`](../../tests/content-editor.test.js), [`content-standalone.test.js`](../../tests/content-standalone.test.js), [`content-editor-standalone-screen.test.js`](../../tests/content-editor-standalone-screen.test.js), [`e2e/content.spec.js`](../../e2e/content.spec.js)                             |
| Formatos | [FORMATO-PDF, "Conteúdo avulso"](../FORMATO-PDF.md#conteúdo-avulso-3440-prompt-3-parte-1b-decisões-81a-e-83f-a-83h) e [FORMATO-SHN](../FORMATO-SHN.md)                                                                                                                                                                     |
| Decisões | 81(a), 83, 110 (o `.shn`)                                                                                                                                                                                                                                                                                                  |
| Origem   | [Estabilização 04](https://github.com/Joshpcbrrj/projeto-palavras/blob/be636210831942699f8079eca0cbf5ec4f34e4c7/prompts/estabilizacao/feitos/04-acessibilidade.md) · Prompt 3, parte 1b (feito)                                                                                                                            |

## Objetivo

Retomar no editor um conteúdo salvo avulso, para editar, estudar ou adicionar a um Caderno.

## Fluxo normal

1. A pessoa escolhe o `.shn`, o JSON, o PDF ou o EPUB salvo pelo app.
2. O conteúdo abre no editor geral, do tipo dele, com os campos e o texto.
3. Dali, "Salvar avulso" de novo ou "Adicionar ao caderno". Na volta ao início, o foco vai a "Abrir conteúdo salvo".

## Alternativas

- Um conteúdo de **Idiomas** reaberto mostra as palavras, as frases ou o texto só para leitura, com "Estudar agora" ("Este conteúdo é de Idiomas: para mudar as palavras, as frases ou o texto, use Estudar agora."). O título e a Nota podem mudar.

## Erros

Cada recusa indica o caminho certo:

- "Este arquivo é um Caderno: use Abrir Caderno."
- "Este arquivo é um Marcador: use Abrir marcador."
- "Este arquivo não é um conteúdo salvo pelo app. Para ler um arquivo de fora, use o cartão Ler."
- Um `.shn` alterado, incompleto ou grande demais é recusado com o [motivo](../FORMATO-SHN.md), sem abrir nada pela metade.

## Privacidade

O arquivo é lido no navegador. O arquivo original não muda.
