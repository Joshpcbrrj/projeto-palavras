/**
 * O trecho escolhido no visualizador de arquivos (Prompt 5, parte 2): de onde ele saiu, o título, os
 * campos que o arquivo informa e o destino sugerido. Funções puras, sem DOM.
 */

import { LESSON_TYPES, NOTEBOOK_TYPES } from '../config.js';
import { MAX_FIELD_LENGTH } from '../contracts/fields.js';
import { hasChords, isChordLine } from '../text/verse.js';
import { isEditorType } from './content-editor.js';
import { PART_KINDS, rowAt, rowOf } from './file-parts.js';
import { FILE_VIEWER_TEXTS, viewerText } from './file-viewer-texts.js';
import { MAX_TITLE } from './notebook-manage.js';
import { suggestedLessonTypes } from './notebook-types.js';

const t = FILE_VIEWER_TEXTS;
/** Acima disto, a lista das partes separadas não ajuda a reconhecer o trecho. */
const MAX_RUNS = 3;
const NUMBERED = Object.freeze({
  [PART_KINDS.PAGE]: [t.placePage, t.placePages],
  [PART_KINDS.CUE]: [t.placeCue, t.placeCues],
  [PART_KINDS.PARAGRAPH]: [t.placeParagraph, t.placeParagraphs],
});

/** As partes escolhidas em grupos de vizinhas: `[2, 3, 4, 7]` → `[[2, 4], [7, 7]]`. */
function runsOf(selected) {
  const runs = [];
  for (const index of [...selected].sort((a, b) => a - b)) {
    if (runs.at(-1)?.[1] === index - 1) runs.at(-1)[1] = index;
    else runs.push([index, index]);
  }
  return runs;
}

/** A seleção vale o arquivo inteiro: nada escolhido (D1 da parte 2) ou tudo marcado. */
export const isWholeFile = ({ parts }, { selected, free }) =>
  !free && (!selected.size || selected.size === parts.length);

/** O nome de uma parte ou, sem ele, o número que a lista mostra. */
const partName = (doc, index, language) =>
  rowOf(doc, rowAt(doc, index)).title ||
  viewerText(t.partNumber, language, { n: String(index + 1) });

/**
 * De onde o trecho saiu.
 * @param {{kind: string, parts: object[], rows?: object[]}} doc
 * @param {{selected: Set<number>, free: string, freePart?: number}} choice a seleção livre vale sobre
 *   as partes; `freePart` é a página ou o capítulo em que ela foi feita
 * @param {string} language idioma da interface
 * @returns {{label: string, chapter?: string, pages?: string}} `label` vazio no arquivo inteiro;
 *   `chapter`, só o nome que o sumário ou o marcador dá
 */
export function excerptPlace(doc, choice, language) {
  if (isWholeFile(doc, choice)) return { label: '' };
  const { kind } = doc;
  if (choice.free && (kind === PART_KINDS.CUE || kind === PART_KINDS.PARAGRAPH)) {
    return { label: viewerText(t.placeFree, language) };
  }
  const runs = runsOf(choice.free ? [choice.freePart] : choice.selected);
  const [[from, to]] = runs;
  // Uma seção com as mesmas páginas do capítulo vale sobre ele, como no resto da lista.
  const row =
    runs.length === 1 && doc.rows?.findLast((entry) => entry.from === from && entry.to === to);
  const place = {
    ...(row && !row.unnamed ? { chapter: row.title } : {}),
    ...(kind === PART_KINDS.PAGE
      ? { pages: runs.map(([a, b]) => (a === b ? `${a + 1}` : `${a + 1}–${b + 1}`)).join(', ') }
      : {}),
  };
  if (place.chapter) return { label: place.chapter, ...place };
  if (runs.length > MAX_RUNS) return { label: viewerText(t.placeSome, language), ...place };
  const name = NUMBERED[kind]
    ? (index) => String(index + 1)
    : (index) => partName(doc, index, language);
  const list = runs
    .map(([a, b]) =>
      a === b ? name(a) : viewerText(t.placeRun, language, { n: name(a), ate: name(b) })
    )
    .join(', ');
  if (!NUMBERED[kind]) return { label: list, ...place };
  const [one, many] = NUMBERED[kind];
  const single = runs.length === 1 && from === to;
  return { label: viewerText(single ? one : many, language, { n: list }), ...place };
}

/** Encurta sem partir um caractere. O limite conta como o `maxlength` do campo. */
function shorten(text, limit) {
  if (text.length <= limit) return text;
  let short = '';
  for (const character of text) {
    if (short.length + character.length > limit - 1) break;
    short += character;
  }
  return `${short}…`;
}

/** "Livro — páginas 3 a 5"; no arquivo inteiro, só o nome dele. */
export function excerptTitle(name, { label }) {
  if (!label) return shorten(name, MAX_TITLE);
  const suffix = ` — ${shorten(label, MAX_TITLE / 2)}`;
  return `${shorten(name, MAX_TITLE - suffix.length)}${suffix}`;
}

/**
 * Os campos do conteúdo que o arquivo informa. O editor usa só os do tipo escolhido e guarda os
 * outros para quando a pessoa trocar de tipo.
 * @param {{title?: string, author?: string}} info o que o arquivo diz de si
 * @param {{chapter?: string, pages?: string}} place
 */
export function excerptFields({ title, author }, { chapter, pages }) {
  const values = { autor: author, livro: title, obra: title, capitulo: chapter, paginas: pages };
  return Object.fromEntries(
    Object.entries(values)
      .filter(([, value]) => value)
      .map(([key, value]) => [key, shorten(value, MAX_FIELD_LENGTH)])
  );
}

/**
 * O texto é uma cifra? Pede acordes com um verso logo embaixo: dois ou mais na mesma linha ou, com um
 * só em cada uma, que essas linhas sejam boa parte do texto. Num livro, "D3" pode ser uma figura.
 */
export function chordsOverLyrics(text) {
  const lines = text.split('\n');
  const pairs = lines.filter((line, i) => {
    const next = lines[i + 1]?.trim();
    return Boolean(next) && hasChords(line) && !isChordLine(next);
  });
  if (pairs.some((line) => /\S\s+\S/.test(line))) return true;
  return pairs.length > 1 && pairs.length * 4 >= lines.filter((line) => line.trim()).length;
}

/**
 * O destino sugerido para o trecho. A pessoa sempre pode escolher outro.
 * @param {{format: string, text: string, notebookTypes?: string[]}} options os tipos dos Cadernos
 *   abertos
 * @returns {{type: string|null, reason?: 'chords'|'notebook'|'book'}} `type` null sugere o estudo
 */
export function suggestDestination({ format, text, notebookTypes = [] }) {
  if (format === 'srt' || format === 'vtt') return { type: null };
  if (chordsOverLyrics(text)) return { type: 'letra', reason: 'chords' };
  const [notebook, ...others] = new Set(notebookTypes);
  if (notebook && !others.length && notebook !== NOTEBOOK_TYPES.MIXED) {
    // O "Texto com tradução" é estudo da língua: no Caderno de Idiomas, o destino segue sendo o estudo.
    const type = suggestedLessonTypes(notebook).find(
      (key) => isEditorType(key) && key !== LESSON_TYPES.TRANSLATED
    );
    return type ? { type, reason: 'notebook' } : { type: null };
  }
  return format === 'epub' ? { type: 'trecho', reason: 'book' } : { type: null };
}
