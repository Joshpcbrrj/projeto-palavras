/**
 * Partes de um arquivo de fora do app (Prompt 5, Decisões 14 e 74f): o que o visualizador lista,
 * mostra e seleciona. MD por títulos, TXT por parágrafos, SRT e VTT por falas com o tempo. As
 * páginas do PDF e os capítulos do EPUB saem de `page-parts.js`.
 *
 * O texto de cada parte é um pedaço do original, sem normalizar os espaços: uma cifra ou um poema
 * continuam alinhados. Funções puras, sem DOM.
 */

import { markdownText, parseMarkdown } from '../core/markdown.js';
import { countWords } from '../text/extract.js';
import { parseSubtitles } from '../text/subtitles.js';

export const PART_KINDS = Object.freeze({
  SECTION: 'section',
  PARAGRAPH: 'paragraph',
  CUE: 'cue',
  PAGE: 'page',
  CHAPTER: 'chapter',
});

/** Partes em cada página da lista: um livro em TXT tem milhares de parágrafos. */
export const PARTS_PER_PAGE = 50;
/** Até este número de palavras, o arquivo abre todo selecionado (D2 da parte 1). */
export const SMALL_FILE_WORDS = 300;
const TITLE_LIMIT = 80;

const EXTENSIONS = Object.freeze({
  txt: 'txt',
  text: 'txt',
  md: 'md',
  markdown: 'md',
  srt: 'srt',
  vtt: 'vtt',
  pdf: 'pdf',
  epub: 'epub',
});
const TYPES = Object.freeze({
  'text/markdown': 'md',
  'text/vtt': 'vtt',
  'application/pdf': 'pdf',
  'application/epub+zip': 'epub',
});
/** Formatos que têm leitor próprio, mesmo quando o navegador os informa como texto. */
const OTHER_READERS = new Set(['json', 'shn']);

/**
 * Formato do arquivo no visualizador, pela extensão ou, sem uma conhecida, pelo tipo.
 * @param {{name?: string, type?: string}} file
 * @returns {'txt'|'md'|'srt'|'vtt'|'pdf'|'epub'|null} null se outro leitor cuida do arquivo
 */
export function viewerFormat({ name = '', type = '' }) {
  const extension = name.toLowerCase().split('.').pop();
  if (Object.hasOwn(EXTENSIONS, extension)) return EXTENSIONS[extension];
  if (OTHER_READERS.has(extension)) return null;
  return TYPES[type] ?? (type.startsWith('text/') ? 'txt' : null);
}

/** Primeira linha com texto, com os espaços juntos, para o nome da parte. */
export function firstLine(text) {
  const line = text.trim().split('\n', 1)[0].replace(/\s+/g, ' ').trim();
  const characters = [...line];
  return characters.length > TITLE_LIMIT ? `${characters.slice(0, TITLE_LIMIT).join('')}…` : line;
}

/** Pedaço do original como parte, sem as linhas em branco das pontas; null se não tiver texto. */
function slicePart(source, start, end, title) {
  const raw = source.slice(start, end);
  if (!raw.trim()) return null;
  const from = start + raw.match(/^(?:[^\S\n]*\n)*/)[0].length;
  const to = start + raw.trimEnd().length;
  const text = source.slice(from, to);
  return { title: title ?? firstLine(text), text, start: from, end: to };
}

function paragraphs(source) {
  const parts = [];
  let start = 0;
  for (const gap of source.matchAll(/\n(?:[^\S\n]*\n)+/g)) {
    parts.push(slicePart(source, start, gap.index));
    start = gap.index + gap[0].length;
  }
  parts.push(slicePart(source, start, source.length));
  return parts.filter(Boolean);
}

/** Onde começa cada título (`#`, `##` e `###`, os do Markdown do app), fora dos blocos de código. */
function headings(source) {
  const found = [];
  let fence = null;
  let start = 0;
  for (const line of source.split('\n')) {
    const [, mark, rest] = line.match(/^ {0,3}(`{3,}|~{3,})(.*)/) ?? [];
    if (fence) {
      if (mark?.[0] === fence[0] && mark.length >= fence.length && !rest.trim()) fence = null;
    } else if (mark && !(mark[0] === '`' && rest.includes('`'))) fence = mark;
    else if (/^#{1,3} +\S/.test(line)) {
      found.push({ start, title: firstLine(markdownText(parseMarkdown(line))) });
    }
    start += line.length + 1;
  }
  return found;
}

function sections(source) {
  const marks = headings(source);
  if (!marks.length) return null;
  return [
    slicePart(source, 0, marks[0].start),
    ...marks.map(({ start, title }, i) =>
      slicePart(source, start, marks[i + 1]?.start ?? source.length, title)
    ),
  ].filter(Boolean);
}

/**
 * Divide o arquivo em partes.
 * @param {'txt'|'md'|'srt'|'vtt'} format
 * @param {string} content
 * @returns {{kind: string, source: string, parts: {title: string, text: string, start?: number,
 *   end?: number, from?: number, to?: number}[]}} `start` e `end` são a posição em `source`;
 *   `from` e `to`, o tempo da fala, em segundos
 * @throws {Error} legenda sem falas com tempo
 */
export function fileParts(format, content) {
  const source = String(content)
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n');
  if (format === 'srt' || format === 'vtt') {
    const parts = parseSubtitles(source).map((cue) => ({ title: firstLine(cue.text), ...cue }));
    return { kind: PART_KINDS.CUE, source, parts };
  }
  const bySection = format === 'md' ? sections(source) : null;
  return bySection
    ? { kind: PART_KINDS.SECTION, source, parts: bySection }
    : { kind: PART_KINDS.PARAGRAPH, source, parts: paragraphs(source) };
}

/** Tempo de uma fala na tela, sem os milésimos ("00:01:03"). */
export function formatTime(seconds) {
  const total = Math.floor(seconds);
  return [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
}

/** Seleção ao abrir: tudo num arquivo pequeno, nada num maior. */
export function initialSelection(doc) {
  const all = rangeSelection(0, doc.parts.length - 1);
  return countWords(excerptText(doc, all)) <= SMALL_FILE_WORDS ? all : new Set();
}

/** Índices de um intervalo, com as duas pontas. */
export function rangeSelection(from, to) {
  return new Set(Array.from({ length: to - from + 1 }, (_, i) => from + i));
}

/**
 * Lê uma ponta do intervalo: o número da parte (a partir de 1) ou, nas legendas, o tempo.
 * @param {string} value por exemplo, "12", "1:03" ou "00:01:03"
 * @param {{kind: string, parts: object[]}} doc
 * @param {{end?: boolean}} [options] a ponta final: num tempo entre duas falas, vale a anterior
 * @returns {number|null} o índice da parte, ou null se não houver
 */
export function parsePosition(value, { kind, parts }, { end = false } = {}) {
  const text = value.trim();
  if (/^\d+$/.test(text)) {
    const index = Number(text) - 1;
    return index >= 0 && index < parts.length ? index : null;
  }
  if (kind !== PART_KINDS.CUE || !/^\d+(?::\d{1,2}){1,2}$/.test(text)) return null;
  const time = text.split(':').reduce((total, part) => total * 60 + Number(part), 0);
  // O tempo da tela não tem os milésimos: a fala das 00:01:03,500 é a do "1:03".
  if (end) {
    const last = parts.findLastIndex((part) => Math.floor(part.from) <= time);
    return last < 0 ? null : last;
  }
  // No começo, vale a fala que mostra esse tempo; sem ela, a que está em curso ou a seguinte.
  const shown = parts.findIndex((part) => Math.floor(part.from) === time);
  const index = shown < 0 ? parts.findIndex((part) => part.to > time) : shown;
  return index < 0 ? null : index;
}

/**
 * Lê um intervalo com as duas pontas, em qualquer ordem.
 * @returns {Set<number>|null} null se uma ponta não existe ou se não há parte entre elas
 */
export function parseRange(a, b, doc) {
  for (const [first, last] of [
    [a, b],
    [b, a],
  ]) {
    const from = parsePosition(first, doc);
    const to = parsePosition(last, doc, { end: true });
    if (from !== null && to !== null && from <= to) return rangeSelection(from, to);
  }
  return null;
}

/**
 * Texto das partes escolhidas, na ordem do arquivo. Partes vizinhas saem como no original, com as
 * linhas em branco entre elas; as separadas, com uma linha em branco. As falas, uma por linha.
 * @param {{kind: string, source: string, parts: object[]}} doc
 * @param {Set<number>} selected
 */
export function excerptText({ kind, source, parts }, selected) {
  const indexes = [...selected].sort((a, b) => a - b);
  if (kind === PART_KINDS.CUE) return indexes.map((index) => parts[index].text).join('\n');
  const passages = [];
  for (const [i, index] of indexes.entries()) {
    const { start, end } = parts[index];
    if (i && indexes[i - 1] === index - 1) passages.at(-1).end = end;
    else passages.push({ start, end });
  }
  return passages
    .map(({ start, end }) => source.slice(start, end))
    .filter(Boolean)
    .join('\n\n');
}

/** O arquivo inteiro como texto: o original ou, nas legendas, só as falas. */
export function documentText(doc) {
  return doc.kind === PART_KINDS.CUE ? doc.parts.map((part) => part.text).join('\n') : doc.source;
}

/** Página da lista em que uma parte está. */
export const pageOf = (index) => Math.floor(index / PARTS_PER_PAGE);

/** Uma página da lista: as partes e o índice da primeira e da última. */
export function partsPage({ parts }, page) {
  const first = page * PARTS_PER_PAGE;
  const slice = parts.slice(first, first + PARTS_PER_PAGE);
  return {
    parts: slice,
    first,
    last: first + slice.length - 1,
    pages: Math.ceil(parts.length / PARTS_PER_PAGE),
  };
}

const partRow = ({ title }, index) => ({ title, from: index, to: index, level: 0 });

/**
 * Uma página da lista. Cada linha cobre as partes de `from` a `to`: uma só, menos nos marcadores do
 * PDF e nos capítulos do EPUB (`rows`).
 * @returns {{rows: {title: string, from: number, to: number, level: number}[], first: number,
 *   pages: number}}
 */
export function rowsPage({ parts, rows }, page) {
  const first = page * PARTS_PER_PAGE;
  const all = rows ?? parts;
  const slice = all.slice(first, first + PARTS_PER_PAGE);
  return {
    rows: rows ? slice : slice.map((part, i) => partRow(part, first + i)),
    first,
    pages: Math.ceil(all.length / PARTS_PER_PAGE),
  };
}

/** Uma linha da lista, pelo índice. */
export const rowOf = ({ parts, rows }, index) => rows?.[index] ?? partRow(parts[index], index);

/** A linha da lista em que uma parte está: a mais de dentro. */
export const rowAt = ({ rows }, part) =>
  rows ? rows.findLastIndex(({ from, to }) => from <= part && part <= to) : part;
