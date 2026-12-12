/**
 * Tipos de Caderno e de lição (etapa E03, Decisões 55, 64 e 69).
 *
 * Regras puras sobre o catálogo de `js/config.js` e três campos opcionais do Caderno v1:
 * - `tipo` do Caderno: sem o campo, Idiomas (o estudo de hoje);
 * - `tipo` da lição: sem o campo, igual ao `modo` (os tipos `palavras`, `frases` e `texto`
 *   têm o nome dos modos, então o Caderno de hoje aparece igual);
 * - `campos` e `etiquetas` da lição: sem o campo, nenhum.
 *
 * O tipo muda os campos, os valores iniciais e a apresentação, nunca o fluxo de estudo
 * (princípio 3): o corpo da lição continua sendo um pacote de um dos três modos. "Misto" é
 * também calculado (`isMixed`): uma lição de tipo fora dos sugeridos pelo tipo do Caderno.
 * Nunca é gravado. O validador (`notebook.js`), a montagem do PDF e do EPUB, o card e a
 * recuperação consultam este módulo. Funções puras, que aceitam o Caderno sem os campos.
 */

import {
  LESSON_FIELDS,
  LESSON_TYPE_CATALOG,
  NOTEBOOK_TYPES,
  NOTEBOOK_TYPE_CATALOG,
} from '../config.js';
import { translate } from '../services/i18n.js';

/** Rótulo da linha do tipo do Caderno (capa, painel e card). */
export const TYPE_LABEL = 'Tipo';
/** Marca do Caderno misto calculado. */
export const MIXED_MARK = 'Misto';
/** Rótulo da linha das etiquetas no início da lição. */
export const TAGS_LABEL = 'Etiquetas';
/** Separador das etiquetas na página: uma etiqueta não pode conter esta sequência. */
export const TAG_SEPARATOR = ' · ';
/** Limites das etiquetas de uma lição (Decisão 55e). */
export const MAX_TAGS = 20;
export const MAX_TAG_LENGTH = 40;
/** Limites dos campos: texto curto e ano. */
export const MAX_FIELD_LENGTH = 200;
export const YEAR_LIMITS = Object.freeze({ min: 1, max: 9999 });

const DEFAULT_NOTEBOOK_TYPE = NOTEBOOK_TYPES.LANGUAGES;
const catalogEntry = (type) =>
  NOTEBOOK_TYPE_CATALOG[type] ?? NOTEBOOK_TYPE_CATALOG[DEFAULT_NOTEBOOK_TYPE];

/** Tipo efetivo do Caderno (sem o campo, Idiomas). */
export const notebookType = (notebook) => notebook?.tipo ?? DEFAULT_NOTEBOOK_TYPE;

/** Tipo efetivo da lição (sem o campo, igual ao modo). */
export const lessonType = (lesson) => lesson.tipo ?? lesson.modo;

/** Modo do corpo de um tipo de lição; tipo fora do catálogo (ou reservado), null. */
export const lessonTypeMode = (type) => LESSON_TYPE_CATALOG[type]?.modo ?? null;

/** Tipos de lição que um corpo de cada modo aceita, na ordem do catálogo. */
export const typesForMode = (mode) =>
  Object.keys(LESSON_TYPE_CATALOG).filter((type) => LESSON_TYPE_CATALOG[type].modo === mode);

/** O tipo é do catálogo e combina com o modo do corpo. */
export const typeFitsMode = (type, mode) => lessonTypeMode(type) === mode;

/** Tipos de lição sugeridos para um tipo de Caderno. */
export const suggestedLessonTypes = (type) => [...catalogEntry(type).licoes];

/** Valor inicial de "Estudar esta lição" nas lições novas de um tipo de Caderno (Decisão 53b). */
export const initialStudy = (type) => catalogEntry(type).estudar;

/**
 * Cada lição tem o próprio idioma (Decisão 64): fora do tipo Idiomas. No tipo Idiomas vale
 * a Decisão 22 (um idioma-base para todas as lições).
 */
export const perLessonLanguage = (notebook) => notebookType(notebook) !== DEFAULT_NOTEBOOK_TYPE;

/**
 * Caderno misto calculado: alguma lição tem um tipo fora dos sugeridos pelo tipo do Caderno.
 * O tipo Misto nunca leva a marca, porque o próprio tipo já diz.
 */
export function isMixed(notebook) {
  const type = notebookType(notebook);
  if (type === NOTEBOOK_TYPES.MIXED) return false;
  const suggested = new Set(suggestedLessonTypes(type));
  return notebook.sessoes.some((lesson) => !suggested.has(lessonType(lesson)));
}

/** Nome de um tipo de Caderno no idioma da interface. */
export const notebookTypeName = (type, uiLanguage) =>
  translate(catalogEntry(type).nome, uiLanguage);

/** Nome de um tipo de lição no idioma da interface ("Palavras", "Letra"). */
export const lessonTypeName = (type, uiLanguage) =>
  translate(LESSON_TYPE_CATALOG[type]?.nome ?? type, uiLanguage);

/** Rótulo de um campo no idioma da interface. */
export const fieldName = (key, uiLanguage) => translate(LESSON_FIELDS[key].nome, uiLanguage);

/** Valor da linha "Tipo": o nome do tipo do Caderno, com " · Misto" quando calculado. */
export function notebookTypeLine(notebook, uiLanguage) {
  const name = notebookTypeName(notebookType(notebook), uiLanguage);
  return isMixed(notebook) ? `${name}${TAG_SEPARATOR}${translate(MIXED_MARK, uiLanguage)}` : name;
}

/**
 * Campos preenchidos do tipo atual da lição, na ordem do catálogo: `[rótulo, valor]`. Os
 * campos guardados de outros tipos (Decisão 55d) ficam no JSON e não aparecem.
 */
export function lessonFieldLines(lesson, uiLanguage) {
  const fields = lesson.campos ?? {};
  const keys = LESSON_TYPE_CATALOG[lessonType(lesson)]?.campos ?? [];
  return keys
    .filter((key) => fields[key] !== undefined)
    .map((key) => [fieldName(key, uiLanguage), String(fields[key])]);
}

/** Etiquetas da lição (sem o campo, nenhuma). */
export const lessonTags = (lesson) => lesson.etiquetas ?? [];

/** Chave de comparação de uma etiqueta: sem espaços nas pontas, NFC e minúsculas. */
export const tagKey = (tag) => String(tag).normalize('NFC').trim().toLowerCase();
