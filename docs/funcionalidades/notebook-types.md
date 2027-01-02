# Tipos de Caderno e de conteúdo

[← Funcionalidades](../FUNCIONALIDADES.md) · Grupo: Cadernos

| Ficha    |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Estado   | Disponível                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Acesso   | Criar Caderno, Editar Caderno, "Novo conteúdo", editor geral e "Mais tipos"                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Módulos  | Catálogo em [`config.js`](../../js/config.js) (`NOTEBOOK_TYPE_CATALOG`, `LESSON_TYPE_CATALOG`, `LESSON_FIELDS`); regras em [`study/notebook-types.js`](../../js/study/notebook-types.js) e [`study/lesson-details.js`](../../js/study/lesson-details.js); campos em [`contracts/fields.js`](../../js/contracts/fields.js), "Este Caderno recebe:" em [`ui/receivedTypes.js`](../../js/ui/receivedTypes.js)                                                                                                    |
| Testes   | [`notebook-types.test.js`](../../tests/notebook-types.test.js), [`notebook-types-model.test.js`](../../tests/notebook-types-model.test.js), [`notebook-types-files.test.js`](../../tests/notebook-types-files.test.js), [`notebook-types-screen.test.js`](../../tests/notebook-types-screen.test.js), [`notebook-types-size.test.js`](../../tests/notebook-types-size.test.js), [`lesson-details.test.js`](../../tests/lesson-details.test.js)                                                                |
| Formatos | [FORMATO-CADERNO, "Tipos de Caderno e de conteúdo"](../FORMATO-CADERNO.md#tipos-de-caderno-e-de-conteúdo-e03-decisões-55-64-e-69)                                                                                                                                                                                                                                                                                                                                                                             |
| Decisões | 55, 64 e 69 (tipos), 71 (o que cada tipo aceita), 73 (Misto), 81(e, f) (Documentação, Diário, Conteúdo livre), 83(d) (Conteúdo livre no Misto), 125 (Texto com tradução e tipos à vista)                                                                                                                                                                                                                                                                                                                      |
| Origem   | [E03 1/2](https://github.com/Joshpcbrrj/projeto-palavras/blob/25c2e02295218b67985374860e82cd1b20b66a05/prompts/feitos/E03-tipos-de-caderno-e-de-licao-1-2-modelo-e-arquivos.md), [E03 2/2](https://github.com/Joshpcbrrj/projeto-palavras/blob/4d5a3ae81b1346be2ac942c77da57bf1438472ab/prompts/feitos/E03-tipos-de-caderno-e-de-licao-2-2-telas.md), [E11](https://github.com/Joshpcbrrj/projeto-palavras/blob/3b15fc7f9e2430b7ee3dd9983415eecb73aaf720/prompts/feitos/E11-criar-caderno-na-tela-inicial.md) |

## Objetivo

Dar a cada Caderno e a cada conteúdo um tipo que combina com o assunto, com os campos certos e a mesma aparência na tela, no PDF e no EPUB.

## Tipos de Caderno

Idiomas, Música, Poesia, Roteiro, Livro, Frases, Anotações, Culinária, Documentação, Diário e Misto (`NOTEBOOK_TYPE_CATALOG`). Sem o campo `tipo`, o Caderno é de Idiomas. `discografia` é reservado e recusado.

## Tipos de conteúdo e campos

| Tipo               | Corpo    | Campos (na ordem)                                  |
| ------------------ | -------- | -------------------------------------------------- |
| Palavras           | palavras | —                                                  |
| Frases             | frases   | Autor, Obra                                        |
| Texto              | texto    | —                                                  |
| Texto com tradução | texto    | —                                                  |
| Letra              | texto    | Artista, Título da música, Álbum, Ano              |
| Poema              | texto    | Autor, Obra, Ano                                   |
| Roteiro            | texto    | Obra, Cena                                         |
| Trecho             | texto    | Autor, Livro, Ano, Capítulo, Páginas               |
| Receita            | texto    | Cozinha, Rendimento, Tempo de preparo, Autor, Obra |
| Anotação           | texto    | —                                                  |
| Documentação       | texto    | —                                                  |
| Diário             | texto    | Data (já preenchida com hoje)                      |
| Conteúdo livre     | texto    | —                                                  |

`cifra` é reservado. Sem o campo `tipo`, o conteúdo tem o tipo igual ao `modo`.

## Regras e limites

- **O que cada Caderno aceita** (`acceptedLessonTypes`): os tipos sugeridos pelo tipo do Caderno, mais Anotação, Palavras, Frases, Texto e Texto com tradução. Idiomas aceita só esses quatro últimos. O Misto aceita todos. Fora disso, o aviso de tipo restrito oferece "Tornar Misto" ([Editar Caderno](notebook-edit.md)).
- **Tipos à vista** (Decisão 125): "Este Caderno recebe:" aparece ao criar e no Caderno aberto, onde cada tipo mostra quantos conteúdos já tem ("nenhum ainda"). No Misto, "todos os tipos" e os que ele já tem.
- **Campos:** texto curto de 1 a 200 caracteres, ano inteiro de 1 a 9999, data `AAAA-MM-DD` real. Trocar o tipo guarda os campos que o tipo novo não usa (Decisão 55d).
- **Etiquetas:** até 20 por conteúdo, cada uma com 1 a 40 caracteres, sem quebra de linha e sem " · ".
- **Idioma por conteúdo:** fora do tipo Idiomas, cada conteúdo pode ter o idioma dele (Decisão 64).
- O valor inicial de "Estudar este conteúdo" vem do tipo do Caderno: ligado em Idiomas, desligado nos outros ([Modo de revisão](review-mode.md)).

## Erros

"O tipo do Caderno ou de um conteúdo não existe ou não combina com o texto do conteúdo.", "Este tipo de Caderno não aceita conteúdos deste tipo…", "Um campo de um conteúdo não existe, está vazio ou passou de 200 caracteres." e as mensagens de ano e etiqueta, em `NOTEBOOK_MESSAGES`.

## Formatos

Os valores gravados no JSON continuam em português (`musica`, `letra`) até o Prompt 32. PDF e EPUB mostram o nome do tipo e os campos antes do corpo. A recuperação lê o tipo e os campos pelas páginas.

## Evolução

Corpo em Markdown na Documentação ([Prompt 10](../../prompts/abertos/10-editor-markdown-completo.md)), blocos de Música ([Prompts 11 a 11b](../../prompts/abertos/11-musica-pesquisa-e-contrato.md)), campos criados pela pessoa ([Prompt 12](../../prompts/abertos/12-campos-personalizados-do-caderno.md)), Conteúdo livre completo ([Prompt 13](../../prompts/abertos/13-conteudo-livre.md)) e tipos criados pela pessoa ([Prompt 13a](../../prompts/abertos/13a-tipos-de-conteudo-criados-pela-pessoa.md)).
