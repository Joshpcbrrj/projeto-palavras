/**
 * Tipo, campos e etiquetas da lição nas telas (etapa E03 2/2, Decisões 53, 55, 64 e 69).
 *
 * A lógica dos diálogos de criar Caderno, acrescentar e editar lição (Decisão 68d): os tipos
 * oferecidos (só os compatíveis com o corpo, os sugeridos pelo tipo do Caderno primeiro), a
 * troca de tipo que guarda os `campos` que o tipo novo não usa (Decisão 55d), as etiquetas
 * (Decisão 55e) e o salvar da edição.
 *
 * Editar o tipo, os campos ou as etiquetas não conta como dia de estudo nem muda o conteúdo:
 * `applyLessonDetails` não mexe em `versaoConteudo`, `dataAtualizacao` nem `diasEstudo`. O
 * salvar (`saveLessonEdit`) gera a versão nova uma vez: pela edição do conteúdo, quando há
 * (Prompt 13, que conta o dia), ou por `newNotebookVersion`. Funções puras: nenhuma altera os
 * objetos recebidos. O formato do Caderno não muda (os campos opcionais da E03 1/2).
 */

import {
  FIELD_FORMATS,
  LESSON_FIELDS,
  LESSON_TYPE_CATALOG,
  NOTEBOOK_TYPES,
  REVIEW_MODES,
} from '../config.js';
import { contentNoteText } from '../contracts/fields.js';
import { NOTEBOOK_MESSAGES, NotebookError, checkTags, validateNotebook } from './notebook.js';
import { EDIT_MESSAGES, editLesson } from './notebook-edit.js';
import { newNotebookVersion } from './lesson-review.js';
import {
  acceptedLessonTypes,
  acceptsLessonType,
  lessonTags,
  lessonType,
  notebookType as typeOfNotebook,
  tagKey,
  typesForMode,
} from './notebook-types.js';

const fail = (key) => {
  throw new NotebookError(EDIT_MESSAGES[key], key);
};

/**
 * Tipos de lição oferecidos: os que o tipo do Caderno aceita (`acceptedLessonTypes`, E11), com
 * os sugeridos primeiro. Com o modo do corpo (um material), só os compatíveis com ele; sem o
 * modo (a lição escrita no app), todos os aceitos.
 */
export function lessonTypeOptions(notebookType, mode) {
  const accepted = acceptedLessonTypes(notebookType);
  if (!mode) return accepted;
  const fits = typesForMode(mode);
  return accepted.filter((type) => fits.includes(type));
}

/** Tipo inicial: o primeiro sugerido que combina com o corpo; sem nenhum, o tipo do modo. */
export const defaultLessonType = (notebookType, mode) => lessonTypeOptions(notebookType, mode)[0];

/** Campos de um tipo de lição, na ordem do catálogo. */
export const typeFieldKeys = (type) => [...(LESSON_TYPE_CATALOG[type]?.campos ?? [])];

/**
 * Tipo e modo de revisão escolhidos ao criar, só quando não são os padrões (Idiomas e a
 * escada): sem mexer nas opções, o Caderno sai igual ao de antes.
 */
export function notebookChoices({ tipo: type, revisao: mode } = {}) {
  return {
    ...(type && type !== NOTEBOOK_TYPES.LANGUAGES ? { tipo: type } : {}),
    ...(mode && mode.modo !== REVIEW_MODES.LADDER ? { revisao: { ...mode } } : {}),
  };
}

/**
 * Campos depois do formulário: só os do tipo atual mudam; os guardados de outros tipos
 * ficam (Decisão 55d). Campo vazio sai; o ano em algarismos vira número (outro texto fica
 * como veio, para o validador recusar). Sem nenhum campo, `undefined`.
 * @param {object|undefined} fields campos atuais da lição
 * @param {string} type tipo escolhido
 * @param {Record<string, string>} values valores do formulário, por campo
 */
export function mergeFieldValues(fields, type, values) {
  const result = { ...(fields ?? {}) };
  for (const key of typeFieldKeys(type)) {
    if (!Object.hasOwn(values, key)) continue;
    const value = String(values[key]).trim();
    if (!value) delete result[key];
    else if (LESSON_FIELDS[key].formato === FIELD_FORMATS.YEAR && /^\d+$/.test(value)) {
      result[key] = Number(value);
    } else result[key] = value;
  }
  return Object.keys(result).length ? result : undefined;
}

/** Acrescenta uma etiqueta, com as regras do validador (sem repetição, limites). */
export const addTag = (tags, tag) => checkTags([...tags, tag]);

/** Tira uma etiqueta (sem diferenciar maiúsculas e minúsculas). */
export const removeTag = (tags, tag) => tags.filter((t) => tagKey(t) !== tagKey(tag));

/** Etiquetas já usadas no Caderno, na ordem em que aparecem, sem as que a lição já tem. */
export function tagSuggestions(notebook, tags) {
  const seen = new Set(tags.map(tagKey));
  const result = [];
  for (const lesson of notebook.sessoes) {
    for (const tag of lessonTags(lesson)) {
      if (seen.has(tagKey(tag))) continue;
      seen.add(tagKey(tag));
      result.push(tag);
    }
  }
  return result;
}

/** Tipo, campos e etiquetas efetivos da lição (com os padrões). */
export function lessonDetails(lesson) {
  return {
    tipo: lessonType(lesson),
    campos: { ...(lesson.campos ?? {}) },
    etiquetas: [...lessonTags(lesson)],
  };
}

/**
 * Detalhes para gravar na lição: sem o tipo igual ao modo e sem campos, etiquetas ou Nota
 * vazios, para a lição de hoje continuar sem os campos.
 */
export function lessonDetailsPatch(details, mode) {
  const { tipo: type, campos: fields, etiquetas: tags } = details ?? {};
  const note = contentNoteText(details?.notaConteudo);
  return {
    ...(type && type !== mode ? { tipo: type } : {}),
    ...(tags?.length ? { etiquetas: [...tags] } : {}),
    ...(fields && Object.keys(fields).length ? { campos: { ...fields } } : {}),
    ...(note ? { notaConteudo: note } : {}),
  };
}

/**
 * Troca o tipo, os campos, as etiquetas ou a Nota de uma lição e devolve um Caderno novo, validado.
 * O que não vem em `details` fica como está. Não conta como dia de estudo e não muda a
 * versão (ver `saveLessonEdit`).
 * @param {object} notebook
 * @param {string} lessonId
 * @param {{tipo?: string, campos?: object, etiquetas?: string[], notaConteudo?: string}} details
 * @throws {NotebookError}
 */
export function applyLessonDetails(notebook, lessonId, details = {}) {
  const current = validateNotebook(notebook);
  const position = current.sessoes.findIndex((session) => session.id === lessonId);
  if (position < 0) fail('semLicao');
  const session = current.sessoes[position];
  const merged = { ...lessonDetails(session), notaConteudo: session.notaConteudo };
  for (const key of ['tipo', 'campos', 'etiquetas', 'notaConteudo']) {
    if (Object.hasOwn(details, key)) merged[key] = details[key];
  }
  // A regra do tipo do Caderno (E11) vale na troca: a lição de um arquivo antigo, fora da
  // regra, continua com o tipo dela enquanto a pessoa não o troca.
  if (
    merged.tipo !== lessonType(session) &&
    !acceptsLessonType(typeOfNotebook(current), merged.tipo)
  ) {
    throw new NotebookError(NOTEBOOK_MESSAGES.tipoRecusado, 'tipoRecusado');
  }
  const {
    tipo: _type,
    campos: _fields,
    etiquetas: _tags,
    notaConteudo: _note,
    conteudo: content,
    ...rest
  } = session;
  const lesson = { ...rest, ...lessonDetailsPatch(merged, session.modo), conteudo: content };
  return validateNotebook({
    ...current,
    sessoes: current.sessoes.map((s, i) => (i === position ? lesson : s)),
  });
}

/**
 * Salva o diálogo "Editar conteúdo": a edição do conteúdo (`editLesson`, que conta o dia de
 * estudo e soma a versão) e o tipo, os campos, as etiquetas e a Nota. Sem mudança no conteúdo, a
 * versão nova sai por `newNotebookVersion`, sem dia de estudo. Sem mudança nenhuma,
 * `semMudanca`.
 * @param {object} notebook
 * @param {string} lessonId
 * @param {{conteudo?: object, detalhes?: object}} edit
 * @param {{hoje?: Date}} [options]
 * @throws {NotebookError}
 */
export function saveLessonEdit(
  notebook,
  lessonId,
  { conteudo: contentEdit = {}, detalhes: details = {} } = {},
  { hoje: today = new Date() } = {}
) {
  const current = validateNotebook(notebook);
  let edited = null;
  try {
    edited = editLesson(current, lessonId, contentEdit, { hoje: today });
  } catch (error) {
    if (error?.motivo !== 'semMudanca') throw error;
  }
  const result = applyLessonDetails(edited ?? current, lessonId, details);
  if (edited) return result;
  if (JSON.stringify(result) === JSON.stringify(current)) fail('semMudanca');
  return newNotebookVersion(result, current, { hoje: today });
}
