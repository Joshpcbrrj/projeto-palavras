# Decisão pendente 06 — A E04 (notas como páginas) depois da Nota de cada conteúdo

- [ ] Respondida

Origem: análise da fila sob a Decisão 80 (b) ("a E04 … é revista a partir desta").

## Contexto

A E04 (Decisão 65) deixa a pessoa pôr cada nota geral depois de uma lição escolhida (campo opcional `depoisDaLicao`), com o livro na ordem mista no app, no sumário, no PDF, no EPUB e no mapa de páginas do Gerenciar. Ela também prepara o Caderno só de notas (65 (b)), que entra na v2 (Prompt 46). O pedido de origem era "o app reconhece uma nota como página, para o livro ter lições seguidas de notas, ou só notas".

Com a Decisão 80, duas coisas novas cobrem parte disso:

- A **Nota** de cada conteúdo (80 (b), questão 05) já fica embaixo dele, no lugar exato.
- Os tipos **Documentação** e **Anotação** (questão 07 e catálogo atual) são conteúdos de texto livre, que entram em qualquer posição do Caderno pelo "Adicionar ao caderno" ("Onde entra").

Uma "nota como página entre lições" passa a ser, na prática, um conteúdo do tipo Anotação ou Documentação. O Caderno só de notas passa a ser um Caderno só desses conteúdos, que a v1 já aceita (pelo menos uma lição).

## Quadro

- **Estado:** aberta.
- **Evidência:** Decisões 65 e 80 (b); prompt E04 (itens 3 a 7); `LESSON_TYPE_CATALOG` (`anotacao`, modo `texto`); demo ("Onde entra · No fim do caderno ▾").
- **Alternativas e consequências:**

| Alternativa                                                                                                                                                                                                                                                                 | Consequências                                                                                                                                                                                                      |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A. Manter a E04 como está (notas gerais com posição, além da Nota de cada conteúdo)                                                                                                                                                                                         | Três jeitos de escrever uma nota: a nota geral no fim, a nota geral depois de uma lição e a Nota do conteúdo. Campo novo `depoisDaLicao`, ordem mista no PDF, no EPUB e no Gerenciar, e a recuperação dessa ordem. |
| B. Reduzir a E04: a nota "entre lições" vira um conteúdo do tipo Anotação ou Documentação; as notas gerais continuam só na seção "Notas" do fim; a E04 passa a cuidar só do que falta (por exemplo, levar uma nota geral para virar conteúdo e o Caderno só de notas na v2) | Um conceito a menos, sem campo de posição para as notas. A ordem do livro já é a ordem dos conteúdos. O pedido de origem ("lições seguidas de notas, ou só notas") fica coberto pelos conteúdos de texto livre.    |
| C. Encerrar a E04: a Nota do conteúdo e os tipos de texto livre cobrem tudo; o Caderno só de notas fica no Prompt 46 como está                                                                                                                                              | Menos uma etapa. O caminho "transformar uma nota geral em conteúdo" fica sem dono, e o 46 precisa ser conferido para não perder o ajuste da E02.                                                                   |
| D. Adiar a decisão para o ciclo 05 depois da etapa da Decisão 80, com a Nota e os tipos já no app                                                                                                                                                                           | Decide com o uso real. A E04 fica na fila com o texto antigo até lá, e a reescrita do Bloco B fica incompleta.                                                                                                     |

- **Recomendação:** B. Mantém as notas gerais (65 e 80 (b)) e o Caderno só de notas da v2, e troca o campo de posição por um conceito que a Decisão 80 já traz (o conteúdo de texto livre no lugar escolhido). A E04 fica pequena e coerente com o "Adicionar ao caderno".
- **Bloqueio ou retomada:** bloqueia a reescrita da E04 e o ajuste da E02 no Prompt 46 (Caderno só de notas). Depende das questões 05 e 07. Não bloqueia a etapa da Decisão 80. Retomada: antes da reescrita da fila (ou no ciclo 05 da etapa da Decisão 80, na alternativa D).
- **Critério de aceite:** a escolha registrada em `DECISOES.md` e a E04 reescrita de acordo (ou encerrada, com a nota no `prompts/README.md`). O ajuste do Caderno só de notas continua no Prompt 46.

## Prompts afetados

E04, E05 (as notas que o editor formata), 46 (Caderno só de notas) e 84 (a busca nas notas).

## Resposta do dono

<!-- Escolha (A, B, C, D ou outra) e observações. -->
