/**
 * Textos do visualizador de arquivos (Prompt 5), traduzidos pelo catálogo nos 8 idiomas. As
 * contagens usam "Falas: 3", que não muda com o plural de cada idioma.
 */

import { translate } from '../services/i18n.js';
import { PART_KINDS, formatTime } from './file-parts.js';

export const FILE_VIEWER_TEXTS = Object.freeze({
  title: 'Ver arquivo',
  reading: 'Lendo o arquivo…',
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
  words: 'Palavras: {n}',
  cue: 'Fala {n}',
  selectAll: 'Selecionar tudo',
  clear: 'Limpar seleção',
  range: 'Intervalo…',
  select: 'Selecionar: {titulo}',
  selected: 'Selecionada',
  previousPage: 'Partes anteriores',
  nextPage: 'Próximas partes',
  page: 'Página {n} de {total}',
  previousPart: 'Parte anterior',
  nextPart: 'Próxima parte',
  partNumber: 'Parte {n}',
  part: 'Parte {n} de {total}',
  content: 'Conteúdo do arquivo',
  use: 'Usar o trecho',
  none: 'Nenhuma parte selecionada',
  chosen: 'Partes selecionadas: {n}',
  free: 'Seleção livre',
  hint: 'Marque as partes ou selecione direto no texto.',
  study: 'Estudar o arquivo inteiro',
  studyHelp: 'O estudo usa o texto todo, e não só a seleção.',
  nothing: 'Nada encontrado neste texto.',
  rangeTitle: 'Selecionar um intervalo',
  rangeHelp: 'Use o número da parte.',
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
});

/** Traduz a chave e só então põe os valores, que podem ser da pessoa. */
export const viewerText = (key, language, values = {}) =>
  translate(key, language).replace(/\{(\w+)\}/g, (_marker, name) =>
    typeof values[name] === 'number' ? values[name].toLocaleString(language) : values[name]
  );

/** "SRT · Falas: 412 · Palavras: 3.200". */
export const sizeText = ({ format, doc }, words, language) =>
  [
    format.toUpperCase(),
    viewerText(SIZES[doc.kind], language, { n: doc.parts.length }),
    viewerText(t.words, language, { n: words }),
  ].join(' · ');

/**
 * O que vem embaixo do nome de uma parte: o número e o tempo da fala ou as palavras. O número é o
 * que "Intervalo…" pede, então sai sem separador de milhar.
 */
export function partMeta(part, index, words, language) {
  const cue = part.from !== undefined;
  return [
    viewerText(cue ? t.cue : t.partNumber, language, { n: String(index + 1) }),
    cue ? formatTime(part.from) : viewerText(t.words, language, { n: words }),
  ].join(' · ');
}

/** A contagem da seleção: a livre, no texto, vale sobre as partes marcadas. */
export function selectionText({ selected, words, free }, language) {
  if (!free && !selected) return viewerText(t.none, language);
  return [
    free ? viewerText(t.free, language) : viewerText(t.chosen, language, { n: selected }),
    viewerText(t.words, language, { n: words }),
  ].join(' · ');
}
