# Decisão pendente 07 — Tipos novos Documentação e Diário: catálogo, corpo em Markdown e data

- [x] Respondida

Origem: análise da fila sob a Decisão 80 (c) e (e).

## Contexto

A Decisão 80 (c) põe na tela inicial os cartões **Documentação** ("editor para documentação técnica ou Markdown em geral") e **Diário** ("uma página do diário, com a data de hoje"). A 80 (e) pede para os dois o editor no estilo do Joplin, com o menu de atalhos e os comandos com "/".

Nenhum dos dois existe hoje:

- `LESSON_TYPE_CATALOG` (`js/config.js`) tem Palavras, Frases, Texto, Letra, Poema, Roteiro, Trecho, Receita e Anotação. O corpo de todos os tipos que não são de idiomas é o modo `texto`: texto simples, sem Markdown.
- `NOTEBOOK_TYPE_CATALOG` não tem tipo de Caderno para Documentação nem para Diário.
- `FIELD_FORMATS` só tem `texto` (1 a 200 caracteres) e `ano`. Não há campo de data.
- O Markdown existe só nas notas gerais (E02, `js/core/markdown.js`), e a E05 o amplia para o editor completo, ainda só nas notas.

Criar os tipos é campo opcional no Caderno v1 (catálogo novo, como na E03). Já um corpo em Markdown é um modo de corpo novo, que o PDF, o EPUB e a recuperação precisam desenhar e ler de volta.

## Quadro

- **Estado:** respondida em 17/12/2026 (ver "Resposta do dono"); antes, aberta.
- **Evidência:** Decisão 80 (c) e (e); `js/config.js` (`LESSON_TYPE_CATALOG`, `NOTEBOOK_TYPE_CATALOG`, `FIELD_FORMATS`, `LESSON_FIELDS`); `js/core/markdown.js`; prompts E05 e E09.
- **Alternativas e consequências:**

| Alternativa                                                                                                                                                                                                                                        | Consequências                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A. Manter como está: sem tipos novos; os cartões Documentação e Diário abrem a Anotação                                                                                                                                                            | Nenhuma mudança no catálogo nem no formato. O livro diz "Tipo: Anotação" para uma documentação ou uma página de diário, e o Diário não tem data própria.                                                                                                           |
| B. Os dois tipos entram no catálogo (`documentacao` e `diario`), com o corpo num modo `markdown` novo (o Markdown das notas, ampliado pela E05) e o Diário com um campo `data` (formato novo de campo); tipos de Caderno "Documentação" e "Diário" | Cada cartão tem o próprio tipo, com o nome certo no livro, e a Documentação e o Diário ganham Markdown no corpo. Modo de corpo e formato de campo novos: validador, PDF, EPUB e recuperação, com o desenho do Markdown que a E02 já faz nas notas.                 |
| C. Os dois tipos entram com o corpo em texto simples (modo `texto`) na etapa da Decisão 80, e o modo `markdown` chega na E05 para a Documentação, o Diário e as notas de uma vez                                                                   | A etapa da Decisão 80 fica menor, e o Markdown no corpo chega com o editor completo, desenhado e testado uma vez só. Os conteúdos de Documentação escritos antes da E05 aparecem como texto simples até lá (o texto continua o mesmo, só ganha formatação depois). |
| D. Um tipo só, "Documentação", e o Diário é uma Documentação com a data no título                                                                                                                                                                  | Um tipo a menos. A data vira texto livre, sem ordem nem filtro, e o cartão Diário perde a identidade da demo.                                                                                                                                                      |

- **Recomendação:** C. Os dois tipos (e os tipos de Caderno) entram na etapa da Decisão 80, com o Diário já com o campo `data`, e o modo `markdown` do corpo chega na E05, que já é a etapa do Markdown completo. Assim a etapa da Decisão 80 não precisa desenhar Markdown no corpo, e a E05 passa a valer para os conteúdos e para as notas.
- **Bloqueio ou retomada:** bloqueia o plano da etapa da Decisão 80 (os cartões, questão 02) e a reescrita da E05. Retomada: antes da reescrita da fila. Os nomes exatos dos tipos e dos campos ficam para o plano da etapa (parada obrigatória para campos novos).
- **Critério de aceite:** a escolha registrada em `DECISOES.md`. Na etapa: um conteúdo de Documentação e um de Diário (com data) fazem a ida e volta idêntica (JSON, PDF e EPUB), um Caderno v1 sem os tipos novos abre igual, e os rótulos aparecem nos 8 idiomas.

## Prompts afetados

Etapa da Decisão 80, E05, E09 (campos próprios sobre os tipos), 43, 46 (os tipos e o modo no formato final), 51 e 52 (guia).

## Resposta do dono

Respondida em 17/12/2026. **Alternativa C** (a primeira da lista, "opção 1": os tipos entram agora, e o corpo em Markdown chega com a E05), **ampliada pelo dono com campos e etiquetas por tipo.**

Palavras do dono: "Quero que cada tipo de conteúdo tenha campos equivalentes. No markdown de documentação, só preciso do título e o corpo. No diário, preciso de um campo de data, que vem marcado automaticamente, mas que pode ser modificado. No de estudo de idiomas, preciso que o conteúdo já venha com as tags de repetição espaçada. Aí, para cada caso específico, tags específicas. Dando um exemplo, no modo palavras, ele deve ter uma tag de: Fonética (que mostra a fonética das palavras). No de texto, ele tem a tag do Shadowing, por exemplo, que vai fazer o recurso no texto. Nos 3 casos uma tag de tradução, que pode ser configurada para ficar abaixo do texto original com shadow, ou ao final do texto. Essa parte aqui é importante. Quero que cada conteúdo tenha campos específicos e tags associados a eles para fazer as funcionalidades. Isso tudo pode ser editado em editar caderno, mas, dependendo do conteúdo criado, ele já deve vir com os campos pré-determinados para facilitar. O livro deve refletir o que o usuário escolher. Por exemplo: se ele tem um caderno de texto e marcou a tradução para vir ao final, o livro segue isso. Começa apresentando o texto e mostra a tradução ao final. Caso o usuário escolha a tradução embaixo com shadow, o texto no caderno vai ter a mesma característica. Essa opção pode ser mudada ao editar o caderno e ao escolher essa lição para editar. A edição do caderno deve ser assim. Vamos ter uma opção para editar os dados do caderno e editar cada lição separadamente."

Esclarecimento no mesmo dia: a tradução ao final **revê as Decisões 41 e 42** e a regra "Camadas do texto" do `CLAUDE.md`. Cada conteúdo escolhe entre a tradução embaixo de cada linha, em sombra (o padrão de hoje), e a tradução ao final do texto, e o livro (PDF e EPUB) segue a escolha.

O que fica decidido, para a reescrita:

- **Campos por tipo, já preenchidos ao criar:** Documentação, título e corpo; Diário, título, corpo e data (hoje por padrão, editável); os outros tipos com os campos do catálogo atual.
- **Etiquetas de funcionalidade por conteúdo**, que ligam e desligam recursos, com o padrão de cada tipo: nos conteúdos de Idiomas, a repetição espaçada (o modo de revisão por conteúdo da E17); em Palavras, Fonética (Prompts 27 a 29); em Texto, Shadowing; em Palavras, Frases e Texto, Tradução, com a posição (embaixo com sombra ou ao final).
- **O livro reflete as escolhas** de cada conteúdo (por exemplo, a tradução ao final).
- **Edição em dois níveis:** "Editar caderno" tem os dados do Caderno e a edição de cada conteúdo separadamente; as etiquetas e os campos mudam nos dois lugares (o padrão no Caderno, sem propagar, como na 79-11; o valor em cada conteúdo).
- Os tipos Documentação e Diário (e os tipos de Caderno) entram na etapa da Decisão 80; o corpo em Markdown chega na E05.
- Os nomes dos campos e das etiquetas no JSON ficam para o plano de cada etapa (parada obrigatória para campos novos).
