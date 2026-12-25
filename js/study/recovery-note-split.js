/**
 * Nota refeita pelas páginas que passou do limite (recuperação, reabertura da 14c).
 *
 * Ao refazer uma nota, o Markdown pode crescer: o texto ganha escapes (`snake_case` vira
 * `snake\_case`, `[a]` vira `\[a\]`) e os links ganham o título. Uma nota que cabia no Caderno
 * passa então de `MAX_NOTE_SIZE`. Nada do texto se perde (escolha do dono): a nota é dividida
 * em partes que cabem, e as partes seguintes viram notas "(continuação)" logo depois.
 *
 * A divisão só acontece entre as linhas (de um parágrafo, os itens de uma lista, os blocos) e,
 * numa linha que sozinha não cabe, entre as palavras. Dentro de cada parte, os pedaços voltam
 * a se juntar como estavam: nenhuma quebra de linha ou de parágrafo é acrescentada.
 *
 * Funções puras, sem DOM.
 */

import { toMarkdown } from '../core/markdown.js';

/** Maior palavra que fica inteira num pedaço (com os escapes, cabe com folga). */
const WORD_LIMIT = 1000;

const size = (blocks) => toMarkdown(blocks).length;

/** As linhas de um bloco: o título, as linhas do parágrafo ou os itens da lista. */
const rowsOf = (block) =>
  block.tipo === 'titulo'
    ? [block.trechos]
    : block.tipo === 'paragrafo'
      ? block.linhas
      : block.itens.map((item) => item.trechos);

/**
 * Os trechos em palavras (o espaço fica com a palavra). Um link continua inteiro; só o de
 * texto enorme se divide também, e cada pedaço continua sendo o mesmo link, para nenhum
 * pedaço passar do limite.
 */
function words(spans) {
  return spans.flatMap((span) => {
    if (!span.texto || (span.link && span.texto.length <= WORD_LIMIT)) return [span];
    return span.texto
      .match(/\S*\s+|\S+/g)
      .flatMap((word) =>
        word.length > WORD_LIMIT ? word.match(new RegExp(`[^]{1,${WORD_LIMIT}}`, 'g')) : [word]
      )
      .map((texto) => ({ ...span, texto }));
  });
}

/**
 * Monta os blocos de uma parte a partir dos seus pedaços: os pedaços seguidos do mesmo bloco
 * e da mesma linha voltam a ser uma linha só. Na lista numerada, a parte começa no número do
 * seu primeiro item; o item dividido entre duas partes aparece nas duas, com o mesmo número.
 */
function rebuild(pieces, blocks) {
  const groups = [];
  for (const piece of pieces) {
    let group = groups.at(-1);
    if (group?.block !== piece.block) groups.push((group = { block: piece.block, rows: [] }));
    const row = group.rows.at(-1);
    if (row?.index === piece.row) row.spans.push(...piece.spans);
    else group.rows.push({ index: piece.row, spans: [...piece.spans] });
  }
  return groups.map(({ block: index, rows }) => {
    const block = blocks[index];
    if (block.tipo === 'titulo') return { ...block, trechos: rows[0].spans };
    if (block.tipo === 'paragrafo') return { ...block, linhas: rows.map((r) => r.spans) };
    return {
      ...block,
      ...(block.ordenada ? { inicio: (block.inicio ?? 1) + rows[0].index } : {}),
      itens: rows.map((r) => ({ ...block.itens[r.index], trechos: r.spans })),
    };
  });
}

/** Pedaços da nota, na ordem: cada linha inteira ou, se sozinha não cabe, as palavras dela. */
function piecesOf(blocks, max) {
  return blocks.flatMap((block, b) =>
    rowsOf(block).flatMap((spans, row) => {
      const whole = { block: b, row, spans };
      if (size(rebuild([whole], blocks)) <= max) return [whole];
      return words(spans).map((word) => ({ block: b, row, spans: [word] }));
    })
  );
}

/**
 * Divide os blocos de uma nota em partes cujo Markdown cabe em `max`. Sem passar do limite,
 * devolve uma parte só, com os mesmos blocos.
 * @param {object[]} blocks blocos de `parseMarkdown`
 * @param {number} max
 * @returns {object[][]} os blocos de cada parte, na ordem
 */
export function splitNoteBlocks(blocks, max) {
  if (size(blocks) <= max) return [blocks];
  const parts = [];
  let current = [];
  let used = 0;
  for (const piece of piecesOf(blocks, max)) {
    // Cada pedaço é medido sozinho, com a marca do bloco e as da ênfase. Juntos, os pedaços
    // da mesma linha dividem essas marcas, e as linhas e os blocos se juntam com "\n" e
    // "\n\n", como em `toMarkdown`: a soma nunca fica abaixo do tamanho real da parte.
    const cost = size(rebuild([piece], blocks));
    const previous = current.at(-1);
    const gap = !previous
      ? 0
      : previous.block !== piece.block
        ? 2
        : previous.row !== piece.row
          ? 1
          : 0;
    if (previous && used + gap + cost > max) {
      parts.push(rebuild(current, blocks));
      current = [];
      used = 0;
    } else used += gap;
    current.push(piece);
    used += cost;
  }
  parts.push(rebuild(current, blocks));
  return parts;
}
