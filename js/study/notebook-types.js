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
 * (princípio 3): o corpo da lição continua sendo um pacote de um dos três modos. O que cada
 * tipo de Caderno aceita (`acceptedLessonTypes`, E11) vale em todas as telas e operações.
 * "Misto" é também calculado (`isMixed`): uma lição de tipo que o Caderno não aceita, vinda de
 * um arquivo de outra versão do app. Nunca é gravado. O validador (`notebook.js`), a montagem do PDF e do EPUB, o card e a
 * recuperação consultam este módulo. Funções puras, que aceitam o Caderno sem os campos.
 */

import {
  LESSON_FIELDS,
  LESSON_TYPES,
  LESSON_TYPE_CATALOG,
  NOTEBOOK_TYPES,
  NOTEBOOK_TYPE_CATALOG,
} from '../config.js';
import { translate } from '../services/i18n.js';

/** Rótulo da linha do tipo do Caderno (capa, painel e card) e do conteúdo no livro. */
export const TYPE_LABEL = 'Tipo';
/** Rótulo da linha do título do conteúdo no livro ("Título: …", Decisão 80a). */
export const TITLE_LABEL = 'Título';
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
export { MAX_FIELD_LENGTH, YEAR_LIMITS } from '../contracts/fields.js';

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

/** Valor inicial de "Estudar este conteúdo" nas lições novas de um tipo de Caderno (Decisão 53b). */
export const initialStudy = (type) => catalogEntry(type).estudar;

/**
 * Cada lição tem o próprio idioma (Decisão 64): fora do tipo Idiomas. No tipo Idiomas vale
 * a Decisão 22 (um idioma-base para todas as lições).
 */
export const perLessonLanguage = (notebook) => notebookType(notebook) !== DEFAULT_NOTEBOOK_TYPE;

/** Lições de estudo da língua, aceitas em todos os tipos (Decisão 71, regra B). */
const LANGUAGE_STUDY_TYPES = Object.freeze([
  LESSON_TYPES.WORDS,
  LESSON_TYPES.SENTENCES,
  LESSON_TYPES.TEXT,
  LESSON_TYPES.TRANSLATED,
]);

/**
 * Tipos de lição que um tipo de Caderno aceita (E11, Decisão 71, regra B), com os sugeridos
 * primeiro: o Idiomas aceita só as lições de estudo da língua (Decisão 22); o Misto, todos os
 * tipos (Decisão 69b); os outros, os sugeridos, a Anotação e as lições de estudo da língua.
 * Uma regra só para criar, acrescentar, trocar o tipo da lição e trocar o tipo do Caderno. O
 * validador não recusa: um arquivo de outra versão do app continua abrindo, com a marca
 * " · Misto" (`isMixed`).
 */
export function acceptedLessonTypes(type) {
  const suggested = suggestedLessonTypes(type);
  const effective = NOTEBOOK_TYPE_CATALOG[type] ? type : DEFAULT_NOTEBOOK_TYPE;
  if (effective === DEFAULT_NOTEBOOK_TYPE || effective === NOTEBOOK_TYPES.MIXED) return suggested;
  return [...new Set([...suggested, LESSON_TYPES.NOTE, ...LANGUAGE_STUDY_TYPES])];
}

/** O tipo de Caderno aceita o tipo de lição (tipo fora do catálogo nunca é aceito). */
export const acceptsLessonType = (notebookTypeKey, lessonTypeKey) =>
  acceptedLessonTypes(notebookTypeKey).includes(lessonTypeKey);

/**
 * Os tipos que o Caderno recebe e quantos conteúdos de cada um ele já tem (Decisão 125). O Misto
 * recebe todos (`todos`), e a lista traz só os que ele já tem.
 * @param {object} notebook o Caderno; sem conteúdos, só os tipos
 * @returns {{todos: boolean, tipos: {tipo: string, total: number}[]}}
 */
export function receivedTypes(notebook) {
  const type = notebookType(notebook);
  const totals = new Map();
  for (const lesson of notebook.sessoes ?? []) {
    const key = lessonType(lesson);
    totals.set(key, (totals.get(key) ?? 0) + 1);
  }
  const tipos = acceptedLessonTypes(type).map((tipo) => ({ tipo, total: totals.get(tipo) ?? 0 }));
  const todos = type === NOTEBOOK_TYPES.MIXED;
  return { todos, tipos: todos ? tipos.filter((entry) => entry.total) : tipos };
}

/** Lições do Caderno que um tipo de Caderno não aceita (a recusa de trocar o tipo). */
export const refusedLessons = (notebook, type) =>
  notebook.sessoes.filter((lesson) => !acceptsLessonType(type, lessonType(lesson)));

/**
 * Caderno misto calculado: alguma lição tem um tipo que o tipo do Caderno não aceita (vinda de
 * um arquivo de outra versão do app, E11). O tipo Misto nunca leva a marca, porque o próprio
 * tipo já diz.
 */
export function isMixed(notebook) {
  const type = notebookType(notebook);
  if (type === NOTEBOOK_TYPES.MIXED) return false;
  return refusedLessons(notebook, type).length > 0;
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
