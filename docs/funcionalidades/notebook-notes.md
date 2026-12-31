# Notas pessoais do Caderno

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Acesso   | Botão "Notas" de cada Caderno no card "Cadernos abertos"                                                                                                                                                                                                                                                                                                                                                                                                             |
| Módulos  | [`study/notebook-notes.js`](../../js/study/notebook-notes.js), [`study/notebook.js`](../../js/study/notebook.js) (modelo e validação), [`core/markdown.js`](../../js/core/markdown.js), [`study/internal-links.js`](../../js/study/internal-links.js), [`ui/notebookNotes.js`](../../js/ui/notebookNotes.js), [`ui/noteToolbar.js`](../../js/ui/noteToolbar.js) (a barra), [`pdf/notes.js`](../../js/pdf/notes.js)                                                   |
| Testes   | [`notebook-notes.test.js`](../../tests/notebook-notes.test.js), [`notebook-notes-operations.test.js`](../../tests/notebook-notes-operations.test.js), [`notebook-notes-panel.test.js`](../../tests/notebook-notes-panel.test.js), [`notes-files.test.js`](../../tests/notes-files.test.js), [`markdown.test.js`](../../tests/markdown.test.js), [`internal-links.test.js`](../../tests/internal-links.test.js), [`e2e/notebook.spec.js`](../../e2e/notebook.spec.js) |
| Formatos | [FORMATO-CADERNO, "Notas pessoais"](../FORMATO-CADERNO.md#notas-pessoais-e02-decisão-57)                                                                                                                                                                                                                                                                                                                                                                             |
| Decisões | 57 (notas, Markdown simples, links internos), 50 (diário como nota)                                                                                                                                                                                                                                                                                                                                                                                                  |
| Origem   | [E02](https://github.com/Joshpcbrrj/projeto-palavras/blob/5ae2da418f421036525de73e48091509ba808fa3/prompts/feitos/E02-notas-pessoais-markdown-e-links-internos.md)                                                                                                                                                                                                                                                                                                   |

## Objetivo

Escrever notas livres no fim do Caderno, independentes dos conteúdos. A Nota de cada conteúdo é outro recurso: fica no fim do próprio conteúdo ([Criar conteúdo](content-create.md) e [Editar um conteúdo](content-edit.md)).

## Fluxo normal

1. "Notas" abre o painel com a lista, "Nova nota", "Editar" e "Apagar" (com confirmação).
2. A nota tem título e texto em Markdown simples. A barra ajuda a formatar e a criar um link para um conteúdo ou outra nota do mesmo Caderno.
3. A caixa liga e desliga a seção "Notas" no PDF e no EPUB.
4. A primeira mudança marca o Caderno como editado. A versão nova sai uma vez por download.

## Regras e limites

- Até 200 notas e 10.000 caracteres por nota.
- Seção desligada esconde as notas do PDF e do EPUB sem apagá-las: o `.shn`, o JSON e a cópia embutida continuam com elas, e o card diz "Notas desligadas · N guardadas".
- As notas não contam como dia de estudo nem entram na revisão.
- O link interno usa o `id` (`#licao:ID` ou `#nota:ID`), com o número e o título no título do link.

## Erros

"A nota passou do limite de 10.000 caracteres.", "O Caderno chegou ao limite de 200 notas." e "Uma nota do Caderno está incompleta ou corrompida." (validação ao abrir).

## Formatos

As notas aparecem no fim do PDF e do EPUB, com os links internos funcionando nos dois. A recuperação pelas páginas devolve as notas visíveis. Se a Nota de um conteúdo, ao ser refeita, passar do limite, o resto dela entra aqui como "título do conteúdo (continuação)".

## Acessibilidade e idiomas

Painel e diálogos por `openDialog`. Ao fechar, o foco volta ao botão das notas, mesmo depois de o card ser redesenhado; o link para um conteúdo leva o foco a ele. Textos nos 8 idiomas.

## Evolução

O editor Markdown completo: [Prompt 10](../../prompts/abertos/10-editor-markdown-completo.md).
