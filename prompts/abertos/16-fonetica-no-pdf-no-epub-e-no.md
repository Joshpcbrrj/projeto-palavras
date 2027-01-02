# PROMPT 16 — Fonética no PDF, no EPUB e no Caderno

**Critério da revisão de qualidade (Decisão 94)** — Usar o mesmo conjunto de exemplos do 15 em PDF e EPUB. Conferir glifos e linhas longas.

- [ ] Feito

> **Ajuste do ciclo do Prompt 3 (Decisão 102, 27/12/2026):** O PDF e o EPUB levam só o conteúdo, sem a cópia do JSON (Decisão 97e): o teste "JSON → PDF/EPUB → reabrir com o Caderno idêntico" passa a ser a ida e volta do `.shn` e do JSON, mais a recriação pelo PDF e pelo EPUB com a lista das perdas. Depois deste vem o [16a](16a-imagem-da-palavra.md), que põe a imagem nos mesmos cartões e livros. Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 que o prepara.

> **Ajuste da Decisão 81 (17/12/2026):** A fonética no PDF, no EPUB e no Caderno segue a etiqueta Fonética de cada conteúdo (Decisão 81g, [Prompt 7](07-etiquetas-revisao-e-limite-por-conteudo.md)): o livro mostra a fonética só nos conteúdos com a etiqueta ligada. Na interface e no livro, "Lição" se lê "Conteúdo" (Decisão 81c). Vale sobre o texto abaixo até a reescrita deste prompt no ciclo 05 antes do bloco (Decisão 81j).

```txt
Escopo: fonética no PDF, no EPUB e no Caderno, sem mudar a tela.

Contexto: Projeto "Aprendendo Palavras". Fase P11 do docs/plans/PLANO-DE-MELHORIAS.md e Decisões 11, 12, 18 e 21. Os prompts anteriores a este na fila já estão concluídos: a opção de fonética, a tela e os campos `fonetica` e `leituraKana` existem desde o Prompt 15.

Tarefa: Levar a fonética, quando a opção estiver ligada, ao PDF e ao EPUB, avulsos e do Caderno, e à recuperação do JSON.

## 1. Levantamento antes de editar
- Ler js/pdf/exporter.js (Escritor, rasterizador), js/epub/exporter.js, js/study/caderno-conteudo.js, js/pdf/caderno.js, js/epub/caderno.js, o mapa de páginas do Prompt 24 (feito) e os leitores da recuperação (Prompt 11, feito).

## 2. PDF e EPUB
- EPUB: a fonética como texto ao lado da palavra, no EPUB avulso e no do Caderno.
- Japonês: a leitura sai na escrita escolhida; no PDF, a leitura em kana usa o rasterizador que já desenha japonês. O rōmaji (Decisão 35) é texto latino, mas as vogais com mácron (ō, ū, ā, ē) ficam fora do Latin-1: segue a mesma escolha do IPA abaixo, e com a opção (b) sai como texto selecionável.
- PDF: os símbolos do IPA ficam fora das fontes padrão (Latin-1). Comparar: (a) o rasterizador que já existe (imagem, sem trabalho novo, mas o texto não fica selecionável nem recuperável pelo PDF); (b) embutir uma fonte livre com IPA (por exemplo, da família Noto, licença OFL), medindo quanto o PDF cresce. Apresentar a medição e aguardar a escolha. Vale para o PDF avulso e para o do Caderno.
- Opção desligada: nada de fonética nos arquivos.
- O mapa de páginas do Caderno (Prompt 24, feito) passa a considerar a fonética: atualizar a função e os testes (Decisão 21).

## 3. Recuperação do JSON (Prompt 11, feito)
- A fonética visível no EPUB (e no PDF, se a opção b for escolhida) entra no que é recuperável; atualizar a lista do que se perde. A leitura em kana sai como imagem no PDF e só é recuperável pelo EPUB (Decisão 11). O rōmaji visível não refaz `leituraKana`, porque o Hepburn é ambíguo (ō pode ser おう ou おお; ji pode ser じ ou ぢ): a leitura volta pelo EPUB ou pelo JSON.

## 4. Textos, documentação e testes
- Textos nos 8 idiomas. Atualizar docs/FORMATO-PDF.md, docs/FORMATO-EPUB.md, docs/FORMATO-CADERNO.md, docs/ARQUITETURA.md, o README (fonética, fontes e créditos) e o CHANGELOG com a versão nova; marcar no docs/plans/PLANO-DE-MELHORIAS.md os itens de P11.
- Testes: fonética nos arquivos com a opção ligada e ausente com ela desligada (PDF, EPUB e Caderno), japonês nas quatro escritas nos arquivos (rōmaji com mácron no PDF e no EPUB), mapa de páginas com a fonética ligada e desligada, recuperação incluindo a fonética visível, ida e volta JSON → PDF/EPUB → reabrir com o Caderno idêntico, EPUBCheck sem erros.

## Validação
`npm run check`. Conferir num PDF e num EPUB, avulsos e do Caderno, em alemão e japonês (nas quatro escritas).

## Git
- Branch: `feat/fonetica-arquivos`.
- Commit: `feat: include IPA phonetics in PDF and EPUB files`.
- Abrir PR contra a main, com a versão nova. Não fazer push sem autorização.

## Relatório final
Escolha do PDF (com a medição), mapa de páginas, recuperação, arquivos, testes e limitações.
```
