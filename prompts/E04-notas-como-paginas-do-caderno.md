# PROMPT E04 — Notas como páginas do Caderno

- [ ] Feito

```txt
Escopo: a posição de cada nota no livro (Decisão 65a): depois de uma lição escolhida ou na seção "Notas" do fim, como na E02; a ordem mista no app, no sumário, no PDF, no EPUB e no mapa de páginas do Gerenciar; mover a nota de lugar; a recuperação pelas páginas. Prepara o Caderno só de notas (Decisão 65b), que só entra na v2 do formato final (Prompt 46): nesta etapa, o Caderno continua exigindo pelo menos uma lição. Fica para depois: páginas dentro de páginas, blocos e links entre Cadernos (horizonte, Decisão 49d), links a partir das lições, tipos de Caderno (E03, já feita).

Contexto: Projeto SkillHNotes, etapa E04 da série E (Decisão 48). Decisão 65 (notas como páginas), Decisão 57 (notas, Markdown e links internos), Decisão 53c (Caderno sem revisão), Decisão 13 e regra do CLAUDE.md (só campos opcionais na v1). Ler o que a E02 e a E03 registraram no "Diário de aprendizado" do PLANO-EVOLUCAO.md: a seção de notas, o desenho do Markdown no PDF, os links internos e a recuperação.
Origem: pedido do dono do projeto durante a E02 (11/12/2026): "o app reconhece uma nota como página, para o livro ter lições seguidas de notas, ou só notas".

Tarefa: Deixar a pessoa pôr cada nota depois de uma lição, com o livro seguindo essa ordem, sem perder a seção "Notas" do fim.

## 1. Pré-condições
- A E16 (Decisão 74c, subtelas da tela inicial), que vem depois da E12 (Decisão 73, "Editar Caderno"), da E13 (tela inicial pelo Caderno) e da E14 (calendário de revisões), e o ciclo 05 dela estão mesclados na `main` e `npm run check` passa. Nomes em inglês (prompts/nomes.md).
- Se o plano passar do tamanho de um PR revisável, parar e propor a divisão (por exemplo, 1/2 modelo, app e Gerenciar; 2/2 PDF, EPUB e recuperação).

## 2. Levantamento antes de editar
- O módulo das notas da E02 (validador, operações, `js/core/markdown.js`, `js/study/internal-links.js`) e o painel de notas.
- A montagem do Caderno (`buildNotebookContent`), o sumário do PDF e do EPUB, o mapa de páginas (`notebookPageMap`) e o Gerenciar (operações de lição e visualizadores).
- Os leitores da recuperação e `LOSSES`.
- Usar superpowers:test-driven-development. Nada de /cartographer:audit.

## 3. Modelo (campo opcional da v1)
- Na nota, o campo opcional `depoisDaLicao` (proposta; conferir o nome no plano): o id da lição depois da qual a nota aparece. Sem o campo, a nota fica na seção "Notas" do fim, como na E02. Várias notas depois da mesma lição seguem a ordem de criação.
- Apagar ou mover a lição: a nota vai junto com ela; apagar a lição leva a nota para a seção do fim (propor e confirmar no plano). O campo inválido recusa o Caderno como corrompido.
- Mover a nota não conta como dia de estudo nem como edição da nota (`edicoes` não muda); a versão nova sai uma vez por download, por `newNotebookVersion`.

## 4. App e Gerenciar
- No painel de notas, escolher "Depois da lição…" ou "Na seção Notas". Na lista de lições do card, as notas aparecem no lugar delas, marcadas como nota, sem botão "Revisar".
- No Gerenciar (PDF e EPUB), o mapa de páginas conhece as páginas das notas no meio das lições; as operações de página das lições continuam só nas lições.

## 5. PDF e EPUB (juntos, montagem única)
- O livro segue a ordem mista: a nota começa numa página nova depois da lição dela, com a etiqueta "NOTA N". O sumário mostra a ordem do livro. A seção "Notas" do fim só aparece se tiver notas.
- Os links internos da E02 continuam valendo; os números das notas seguem a ordem de criação (o link guarda o número e o título).
- EPUB: um capítulo por nota posicionada (proposta) e o capítulo da seção do fim, na navegação e no spine; EPUBCheck sem erros.

## 6. Recuperação
- Ler a posição de cada nota pela ordem das páginas. O que não voltar entra em `PERDAS`, com teste.

## 7. Caderno só de notas (Decisão 65b)
- Não entra nesta etapa: a v1 exige uma lição. Registrar no relatório o que o Prompt 46 precisa (validador da v2 aceita zero lições quando há notas, criar o Caderno pela primeira nota, painel e PDF sem a parte de revisão) e conferir que o ajuste está no Prompt 46.

## 8. Textos nos 8 idiomas
Escolha da posição, marca de nota na lista, avisos e as entradas de `PERDAS`, com o teste de paridade.

## 9. Testes (os dois lados de cada condição)
- Validador: com e sem o campo (o Caderno da E02 continua igual), lição inexistente, ida e volta idêntica (JSON, PDF e EPUB completos).
- Operações: mover, apagar a lição da nota, reordenar lições; não contam como dia de estudo; versão nova uma vez por download.
- PDF e EPUB: ordem do livro, sumário, links, mapa de páginas, EPUBCheck; recuperação com e sem perda.
- Textos nos 8 idiomas. A cobertura não cai.

## 10. Critérios de aceitação
- Um Caderno da E02 (notas só no fim) abre, revisa e baixa como antes.
- Uma lição seguida de duas notas aparece nessa ordem no app, no sumário, no PDF e no EPUB, e a recuperação mantém a ordem.

## 11. Parar e perguntar
- Se a ordem mista exigir mudar um campo existente do Caderno ou o pacote.
- Se o Gerenciar precisar de operações novas além de mover a nota.
- Ideias novas vão para o relatório.

## 12. Documentação
docs/FORMATO-CADERNO.md, docs/FORMATO-PDF.md, docs/FORMATO-EPUB.md, docs/ARQUITETURA.md e o CHANGELOG.

## Validação
`npm run check`. superpowers:verification-before-completion antes de declarar pronto. No navegador (claro, escuro e celular): pôr notas depois de lições, mover, apagar a lição, baixar o PDF e o EPUB, reabrir e recuperar.

## Git
- Branch: `feat/notas-como-paginas`.
- Commit: `feat: place notes between lessons as notebook pages`.
- Versão: funcionalidade, sobe o segundo número, com a entrada do CHANGELOG. Abrir PR contra a main com o template. Não fazer push sem autorização.

## Relatório final
Campo e regras, ordem do livro, Gerenciar, PDF e EPUB, recuperação, perdas, testes (com números), cobertura e o que o Prompt 46 precisa para o Caderno só de notas.

Depois do merge, executar prompts/planejamento/05-ciclo-validar-e-replanejar.md.
```
