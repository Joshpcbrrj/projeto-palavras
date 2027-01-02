# PROMPT 21 — Materiais com origem (3/3): tradução embaixo de cada linha, completar o texto, estrofes e anotações

**Critério da revisão de qualidade (Decisão 94)** — Evitar uma segunda regra para posição de tradução. Usar a escolha do 7.

- [ ] Feito

> **Ajustes da auditoria geral (Decisões 49 a 63, 10/12/2026):** Revisto depois da etapa E03 (Decisão 55f). A tradução embaixo de cada linha passa a aceitar mais de uma língua (Decisão 59). Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajustes do planejamento 04 (10/12/2026):** Os complementos valem para os tipos de lição da etapa E03 com corpo em texto (letra, poema, roteiro, trecho). O ciclo 05 depois da E03 revê este prompt. Valem sobre o texto abaixo até a revisão deste prompt.

> **Ajuste da Decisão 81 (17/12/2026):** A tradução embaixo de cada linha passa a ser uma das duas posições da etiqueta Tradução de cada conteúdo: embaixo, em sombra (o padrão), ou ao final do texto (Decisões 81g e 81h, que reveem as 41 e 42), implementadas na [Prompt 7](07-etiquetas-revisao-e-limite-por-conteudo.md) (2/2). Completar o texto, as estrofes e as anotações por linha continuam aqui, como campos opcionais (Decisão 72c), e a anotação de cada conteúdo é a Nota ao final ([Prompt 3](https://github.com/Joshpcbrrj/projeto-palavras/blob/d49d30128f4c7ec186a67bfaaf124a63e572b262/prompts/feitos/03-fluxo-por-conteudo-etapa-base.md)). A reescrita no ciclo 05 antes do Bloco C confere o que sobra. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: complementos do material com origem: tradução embaixo de cada linha, em sombra, completar o texto de ouvido, montar na ordem, estrofes e refrão e anotação por linha. Fica para depois: coleções, índice por tema, linha de referência e palavras do material (Prompt 58).

Contexto: Projeto "Aprendendo Palavras". Decisões 37 e 38. Os prompts anteriores a este na fila já estão concluídos: o material com origem existe para letras, poemas, livros, filmes, séries, vídeos, discursos e textos da pessoa, com o estudo embaralhado e depois na ordem. O leitor já tem um treino cloze com áudio, e o PDF revisável já guarda uma nota por item. Os complementos fecham o ciclo: frases soltas → texto na ordem → texto completo de ouvido.

Tarefa: Acrescentar os complementos ao material com origem, todos opcionais, no app, no PDF e no EPUB.

## 1. Levantamento antes de editar
- Ler o material com origem (Prompts 19 e 20), o cloze do leitor, a nota por item do PDF revisável, o ditado e o rōmaji como entrada (Prompt 18). Apresentar o plano e aguardar aprovação.

## 2. Tradução embaixo de cada linha (Decisão 42)
- A pessoa cola a própria tradução, e o app alinha linha a linha com o texto, reaproveitando as traduções alinhadas que já existem (H6 do docs/plans/PLANO-DE-MELHORIAS.md). Com quantidades de linhas diferentes, o app avisa e deixa ajustar à mão.
- Em toda parte (tela, PDF e EPUB), cada linha do original vem com a tradução logo embaixo, em sombra: o original com a cor forte do texto, a tradução mais clara e menor, sempre legível (contraste mínimo de 4,5:1 nos dois temas). Nunca no fim do arquivo nem em outra coluna, para dar para acompanhar a música ou o texto sem perder a linha, inclusive sem internet nos arquivos baixados.
- Na parte embaralhada e na parte na ordem, a tradução acompanha cada frase.
- A tradução é da pessoa (campo opcional). A tradução nativa do navegador, onde existir, pode sugerir um rascunho marcado como automático.
- Os botões de ligar e desligar as camadas na tela e a escolha das camadas no download são do Prompt 24, que aplica a mesma regra a todos os modos.

## 3. Completar o texto e montar na ordem
- Completar o texto: no fim, o texto na ordem é falado com palavras escondidas (poucas, médias ou muitas), e a pessoa digita o que ouviu. Reaproveitar o cloze do leitor. Em japonês, aceita rōmaji (Prompt 18). As frases com erro podem ser marcadas como "Revisar".
- Montar na ordem: as linhas embaralhadas são postas na ordem, com o mouse, com o toque ou com o teclado (acessível).

## 4. Estrofes e refrão
- Letras e poemas agrupados por estrofe (as linhas em branco do Prompt 19). O refrão (estrofe ou linha repetida) é marcado, e a opção "Refrão primeiro" o põe no começo da parte embaralhada. O PDF e o EPUB mostram as estrofes e o refrão marcado.

## 5. Anotação por linha
- Uma nota curta da pessoa em cada linha ("gíria", "duplo sentido"), no app, no PDF e no EPUB. Reaproveitar a nota por item que já existe.

## 6. Arquivos, textos, documentação e testes
- Só campos opcionais no JSON e no Caderno; reabrir o PDF e o EPUB recupera a tradução, as estrofes e as notas. PDF e EPUB juntos.
- Textos nos 8 idiomas. Atualizar docs/ARQUITETURA.md, os docs/FORMATO-*.md, o guia de uso (fonte, se já existir) e o CHANGELOG com a versão nova (funcionalidade: sobe o número do meio). Atualizar P14 no docs/plans/PLANO-DE-MELHORIAS.md.
- Testes: alinhamento com e sem a mesma quantidade de linhas, tradução embaixo de cada linha em sombra na tela, no PDF e no EPUB (contraste nos dois temas), completar o texto (níveis, acertos, erros, rōmaji), montar na ordem pelo teclado, estrofes e refrão, "Refrão primeiro", notas, reabrir, acessibilidade (axe), textos nos 8 idiomas e teste de ponta a ponta.

## Validação
`npm run check` e EPUBCheck sem erros. Conferir num leitor real de EPUB, no PDF e no celular a tradução embaixo de cada linha.

## Git
- Branch: `feat/material-origem-complementos`.
- Commit: `feat: add side-by-side translation, fill-in, stanzas and line notes`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Complementos, escolhas de layout, testes e limitações.
```
