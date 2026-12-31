/**
 * Textos do visualizador de arquivos (Prompt 5), traduzidos pelo catálogo nos 8 idiomas. As
 * contagens usam "Falas: 3", que não muda com o plural de cada idioma.
 */

import { translate } from '../services/i18n.js';
import { PART_KINDS, formatTime } from './file-parts.js';

export const FILE_VIEWER_TEXTS = Object.freeze({
  title: 'Ver arquivo',
  reading: 'Lendo o arquivo…',
  progress: 'Páginas lidas',
  cancel: 'Cancelar',
  empty: 'Nenhum arquivo aberto. O arquivo fica só na memória desta visita.',
  choose: 'Escolher arquivo',
  another: 'Abrir outro arquivo',
  input: 'Arquivo para ver',
  ownFile: 'Este arquivo é do app e abriu no lugar próprio dele.',
  parts: 'Partes',
  sections: 'Seções: {n}',
  paragraphs: 'Parágrafos: {n}',
  cues: 'Falas: {n}',
  pages: 'Páginas: {n}',
  bookmarks: 'Marcadores: {n}',
  chapters: 'Capítulos: {n}',
  words: 'Palavras: {n}',
  cue: 'Fala {n}',
  selectAll: 'Selecionar tudo',
  clear: 'Limpar seleção',
  range: 'Intervalo…',
  select: 'Selecionar: {titulo}',
  selected: 'Selecionada',
  selectedSome: 'Selecionadas: {n} de {total}',
  previousPage: 'Partes anteriores',
  nextPage: 'Próximas partes',
  page: 'Página {n} de {total}',
  previousPart: 'Parte anterior',
  nextPart: 'Próxima parte',
  previousPdfPage: 'Página anterior',
  nextPdfPage: 'Próxima página',
  partNumber: 'Parte {n}',
  partNumbers: 'Partes {n}–{ate}',
  pageNumber: 'Página {n}',
  pageNumbers: 'Páginas {n}–{ate}',
  part: 'Parte {n} de {total}',
  content: 'Conteúdo do arquivo',
  view: 'Vista do arquivo',
  pagesView: 'Páginas',
  textView: 'Texto',
  noText: 'Esta parte não tem texto.',
  pageError: 'Não foi possível mostrar esta página. O texto dela está na vista Texto.',
  use: 'Usar o trecho',
  none: 'Nada selecionado: vale o arquivo inteiro.',
  chosen: 'Partes selecionadas: {n}',
  chosenPages: 'Páginas selecionadas: {n}',
  free: 'Seleção livre',
  hint: 'Marque as partes ou selecione direto no texto.',
  suggested: 'Sugerido',
  study: 'Estudar como idioma',
  newContent: 'Novo conteúdo',
  newContentOf: 'Novo conteúdo de {tipo}',
  newContentHelp: 'Abre no editor, para conferir antes de salvar.',
  chords: 'Há acordes sobre a letra.',
  notebook: 'Combina com o Caderno aberto.',
  book: 'Bom para o trecho de um livro.',
  otherType: 'Outro tipo…',
  chooseType: 'Escolher o tipo…',
  typeTitle: 'Tipo do conteúdo',
  openEditor: 'Abrir no editor',
  copy: 'Copiar o trecho',
  copyHelp: 'Para colar onde quiser.',
  copied: 'Trecho copiado.',
  copyRefused: 'O navegador não deixou copiar',
  copyManual: 'O trecho está selecionado abaixo: copie pelo teclado ou pelo menu do aparelho.',
  copyText: 'Trecho para copiar',
  close: 'Fechar',
  placePage: 'página {n}',
  placePages: 'páginas {n}',
  placeCue: 'fala {n}',
  placeCues: 'falas {n}',
  placeParagraph: 'parágrafo {n}',
  placeParagraphs: 'parágrafos {n}',
  placeRun: '{n} a {ate}',
  placeSome: 'trechos escolhidos',
  placeFree: 'trecho',
  nothing: 'Nada encontrado neste texto.',
  rangeTitle: 'Selecionar um intervalo',
  rangeHelp: 'Use o número da parte.',
  rangeHelpPages: 'Use o número da página.',
  rangeHelpCues: 'Use o número da fala ou o tempo, como 1:03.',
  from: 'De',
  to: 'Até',
  apply: 'Selecionar',
  rangeError: 'Não há partes nesse intervalo. Use números de 1 a {total}.',
});

const t = FILE_VIEWER_TEXTS;
const SIZES = Object.freeze({
  [PART_KINDS.SECTION]: t.sections,
  [PART_KINDS.PARAGRAPH]: t.paragraphs,
  [PART_KINDS.CUE]: t.cues,
  [PART_KINDS.PAGE]: t.pages,
});

/** Traduz a chave e só então põe os valores, que podem ser da pessoa. */
export const viewerText = (key, language, values = {}) =>
  translate(key, language).replace(/\{(\w+)\}/g, (_marker, name) =>
    typeof values[name] === 'number' ? values[name].toLocaleString(language) : values[name]
  );

/** "SRT · Falas: 412 · Palavras: 3.200", ou "PDF · Páginas: 24 · Marcadores: 4 · Palavras: 900". */
export function sizeText({ format, doc: { kind, parts, rows, bookmarks } }, words, language) {
  const count = (key, n) => viewerText(key, language, { n });
  return [
    format.toUpperCase(),
    ...(SIZES[kind] ? [count(SIZES[kind], parts.length)] : []),
    ...(bookmarks ? [count(t.bookmarks, bookmarks)] : []),
    ...(kind === PART_KINDS.CHAPTER ? [count(t.chapters, rows.length)] : []),
    count(t.words, words),
  ].join(' · ');
}

/** As partes de uma linha da lista: "Página 7", "Páginas 7–9", "Parte 2" ou "Partes 2–5". */
export function rowLabel({ kind }, { from, to }, language) {
  const [one, many] =
    kind === PART_KINDS.PAGE ? [t.pageNumber, t.pageNumbers] : [t.partNumber, t.partNumbers];
  return viewerText(from === to ? one : many, language, {
    n: String(from + 1),
    ate: String(to + 1),
  });
}

/**
 * O que vem embaixo do nome de uma parte: o número e o tempo da fala ou as palavras. O número é o
 * que "Intervalo…" pede, então sai sem separador de milhar.
 */
export function partMeta(part, index, words, language, label) {
  const cue = part.from !== undefined;
  return [
    cue ? viewerText(t.cue, language, { n: String(index + 1) }) : label,
    cue ? formatTime(part.from) : viewerText(t.words, language, { n: words }),
  ].join(' · ');
}

/** A contagem da seleção: a livre, no texto, vale sobre as partes marcadas. */
export function selectionText({ selected, words, free, kind }, language) {
  const chosen = kind === PART_KINDS.PAGE ? t.chosenPages : t.chosen;
  if (!free && !selected) return viewerText(t.none, language);
  return [
    free ? viewerText(t.free, language) : viewerText(chosen, language, { n: selected }),
    viewerText(t.words, language, { n: words }),
  ].join(' · ');
}
