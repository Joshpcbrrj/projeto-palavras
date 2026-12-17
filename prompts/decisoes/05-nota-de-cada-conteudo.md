# Decisão pendente 05 — A Nota de cada conteúdo e as "Notas" do Destaque

- [x] Respondida

Origem: análise da fila sob a Decisão 80 (b), que revê a resposta 79-07.

## Contexto

Pela Decisão 80 (b), cada conteúdo pode ter uma nota pessoal, chamada **Nota**, que aparece embaixo dele no app, no PDF e no EPUB. As notas gerais do Caderno (E02, Decisão 65) continuam. A E04 e a resposta 79-07 ("um único campo 'Notas' dentro de cada destaque reúne anotação e nota pessoal") são revistas a partir desta.

O que existe hoje:

- A lição do Caderno v1 não tem nota própria. As notas gerais ficam em `notas[]` (id, título, Markdown, datas, edições; até 200 notas de até 10.000 caracteres, `js/study/notebook.js`).
- Os itens do pacote já têm um campo `nota` por palavra ou frase (`ITEM_FIELDS`, `js/pdf/format.js`; `docs/ARQUITETURA.md`: "contexto, significado, nota e progresso opcional por item"). O nome `nota` já está em uso num nível de baixo.
- A E18 (2/2) e a E19 (2/2) criam a lição Destaque com um campo "Notas" para a anotação pessoal (79-07).

A Nota é um campo opcional novo da lição (Caderno v1) e, se a questão 01 escolher o pacote, também do conteúdo avulso.

## Quadro

- **Estado:** respondida em 17/12/2026 (ver "Resposta do dono"); antes, aberta.
- **Evidência:** Decisões 79 (07 A) e 80 (b); demo (o campo "Nota (opcional, pessoal)" no editor e "Nota · …" embaixo do conteúdo no livro); `js/study/notebook.js` (notas gerais, limites); `js/pdf/format.js` (`ITEM_FIELDS` com `nota`); prompts E18 (3.3) e E19 (3.3).
- **Alternativas e consequências:**

| Alternativa                                                                                                                       | Consequências                                                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Manter como está: sem Nota por conteúdo; só as notas gerais e as "Notas" do Destaque                                           | Nenhum campo novo. Contraria a 80 (b) e a demo aprovada.                                                                                                                                                                                                                    |
| B. Um campo opcional da lição para a Nota (texto simples, com limite), e o Destaque usa esse mesmo campo como as "Notas" da 79-07 | Um conceito só em toda parte: todo conteúdo, inclusive o Destaque, tem uma Nota embaixo. A 79-07 passa a ser "a Nota do conteúdo Destaque". O nome do campo precisa ser diferente do `nota` dos itens (por exemplo, `notaPessoal` ou `notaConteudo`, a confirmar no plano). |
| C. Campo opcional da lição para a Nota, e o Destaque mantém um campo "Notas" próprio, separado                                    | Dois campos parecidos no Destaque (a Nota do conteúdo e as Notas da 79-07). Mais confuso para quem estuda e para o PDF.                                                                                                                                                     |
| D. Nota em Markdown (como as notas gerais), em vez de texto simples                                                               | A Nota pode ter negrito, listas e links internos. Precisa do desenho do Markdown no PDF e no EPUB embaixo de cada conteúdo, e da recuperação dele: mais trabalho, que depende da E05.                                                                                       |

- **Recomendação:** B, com texto simples na etapa da Decisão 80. O Markdown na Nota (D) pode vir com a E05, como campo que já existe ganhando formatação, sem mudar o formato. Um campo só evita duas "notas" no mesmo Destaque e cumpre a 79-07 sem perder nada dela.
- **Bloqueio ou retomada:** bloqueia o plano da etapa da Decisão 80 (o campo novo) e a reescrita das E18 e E19. Depende da questão 01 (se o avulso é o pacote, o campo entra nele também). Retomada: antes da reescrita da fila.
- **Critério de aceite:** a escolha e o nome do campo registrados em `DECISOES.md`. Na etapa: um conteúdo com Nota e um sem Nota fazem a ida e volta idêntica (JSON, PDF e EPUB), e a recuperação traz a Nota de volta ou a registra em `LOSSES`.

## Prompts afetados

Etapa da Decisão 80, E04 (questão 06), E05, E18, E19, 46, 65, 76 (o que não vai no arquivo de quem manda) e 84 (a busca inclui as notas).

## Resposta do dono

Respondida em 17/12/2026. **Outra solução (perto da B e da D):** a Nota é um campo só, usado também pelo Destaque como as "Notas" da 79-07.

Palavras do dono: "Nota é um campo só. Ela pode ser editada em markdown na parte de edição do livro. Ali eu consigo editar o conteúdo e as notas dele. No livro, as notas viram textos comuns ao final do conteúdo, para facilitar a visualização do usuário. Ela só deve vir com título: Nota, para indicar que é parte complementar do conteúdo."

Esclarecimento no mesmo dia: no livro, a Nota mantém a formatação do Markdown (negrito, listas, links), no corpo normal do texto, sem caixa nem cor de destaque, sob o título "Nota", ao final do conteúdo.

Consequências para a reescrita: a Nota é editada em Markdown no editor do conteúdo; se a etapa da Decisão 80 vier antes da E05, ela usa o Markdown simples da E02, e a E05 amplia. O nome do campo fica diferente do `nota` dos itens do pacote (confirmar no plano da etapa).
