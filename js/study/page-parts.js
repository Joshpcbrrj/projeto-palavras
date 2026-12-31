/**
 * Partes de um PDF ou EPUB de fora do app (Prompt 5, parte 1b). A unidade da seleção é a página, no
 * PDF, ou o trecho de uma entrada do sumário, no EPUB. A lista mostra os marcadores ou os
 * capítulos: cada linha cobre um intervalo de unidades, com o que estiver dentro dela. Uma linha
 * `unnamed` não tem nome no arquivo: o dela é a primeira linha do texto.
 * Funções puras, sem DOM.
 */

import { PART_KINDS, firstLine } from './file-parts.js';

/**
 * Os níveis de um sumário que a lista mostra: os dois primeiros. Um título único que embrulha o
 * livro todo sai, e valem os de dentro dele.
 * @param {{title: string, items: object[]}[]} items
 * @returns {object[]} as entradas em ordem, com `level` 0 ou 1
 */
export function chosenLevels(items) {
  let top = items;
  while (top.length === 1 && top[0].items.length) top = top[0].items;
  return top.flatMap((entry) => [
    { ...entry, level: 0 },
    ...entry.items.map((inner) => ({ ...inner, level: 1 })),
  ]);
}

/** A próxima entrada que encerra esta: a do mesmo nível ou de um acima. */
const nextOf = (entries, i) =>
  entries.slice(i + 1).find((entry) => entry.level <= entries[i].level);

/**
 * @param {string[]} texts o texto de cada página
 * @param {{title: string, page: number, level: number, shared?: boolean}[]} [bookmarks] `page` a
 *   partir de 0; `shared` diz que o marcador começa no meio da página, que fica também com o anterior
 */
export function pagesDoc(texts, bookmarks = []) {
  let start = 0;
  const parts = texts.map((text) => {
    const part = { title: firstLine(text), text: text.trimEnd(), start };
    part.end = start + part.text.length;
    start += text.length + 1;
    return part;
  });
  const doc = { kind: PART_KINDS.PAGE, source: texts.map((text) => `${text}\n`).join(''), parts };
  if (!bookmarks.length) return doc;
  const marks = [...bookmarks].sort((a, b) => a.page - b.page);
  const rows = marks.map(({ title, page, level }, i) => {
    const next = nextOf(marks, i);
    const last = next ? next.page - (next.shared ? 0 : 1) : texts.length - 1;
    return { title, from: page, to: Math.max(page, last), level };
  });
  if (rows[0].from > 0) {
    rows.unshift({
      title: parts[0].title,
      from: 0,
      to: rows[0].from - (marks[0].shared ? 0 : 1),
      level: 0,
      unnamed: true,
    });
  }
  return { ...doc, rows, bookmarks: marks.length };
}

/**
 * @param {{file: string, anchor: string|null, text: string, image?: boolean}[]} pieces o livro na ordem de leitura:
 *   cada arquivo começa por um pedaço sem âncora e se divide nas âncoras do sumário
 * @param {{title: string, file: string, anchor: string|null, level: number}[]} entries o sumário
 */
export function bookDoc(pieces, entries) {
  const key = (file, anchor) => JSON.stringify([file, anchor]);
  const named = new Map(pieces.map(({ file, anchor }) => [key(file, anchor), []]));
  for (const entry of entries) {
    const exact = named.get(key(entry.file, entry.anchor));
    const start = named.get(key(entry.file, null));
    if (exact) exact.push(entry);
    // Uma âncora que não existe vale o começo do arquivo, se ele ainda não tiver nome.
    else if (start && !start.length) start.push(entry);
  }
  // Um sumário que não leva a nenhum arquivo da leitura vale como sem sumário.
  const hasNames = [...named.values()].some((names) => names.length);
  const units = [];
  for (const { file, anchor, text, image } of pieces) {
    const names = named.get(key(file, anchor));
    if (!names.length && !text && !image) continue;
    if (names.length || !hasNames || !units.length) {
      units.push({
        names: names.length ? names : [{ title: firstLine(text), level: 0, unnamed: true }],
        texts: [],
        pieces: [],
      });
    }
    units.at(-1).pieces.push({ file, anchor });
    if (text) units.at(-1).texts.push(text);
  }
  let source = '';
  const parts = units.map(({ names, texts, pieces: places }) => {
    const text = texts.join('\n\n');
    if (source && text) source += '\n\n';
    const start = source.length;
    source += text;
    return { title: names.at(-1).title, text, start, end: source.length, pieces: places };
  });
  const marks = units.flatMap(({ names }, from) => names.map((name) => ({ ...name, from })));
  const rows = marks.map(({ title, from, level, unnamed }, i) => {
    const next = nextOf(marks, i);
    const to = Math.max(from, (next?.from ?? units.length) - 1);
    return { title, from, to, level, ...(unnamed ? { unnamed } : {}) };
  });
  return { kind: PART_KINDS.CHAPTER, source, parts, rows };
}
