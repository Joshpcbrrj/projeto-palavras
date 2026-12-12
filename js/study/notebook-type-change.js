/**
 * "Editar Caderno", tipo restrito, "Tornar Misto" e "Desfazer" (etapa E12, Decisão 73).
 *
 * A pessoa pode acrescentar uma lição de qualquer tipo em qualquer Caderno: quando o tipo do
 * Caderno não aceita o da lição (`acceptedLessonTypes`, E11), a tela avisa que o tipo é
 * restrito e oferece "Tornar Misto". O "Desfazer" volta ao tipo anterior e mantém as lições de
 * outros tipos (com a marca " · Misto" calculada, `isMixed`); daí em diante, uma lição nova
 * fora da regra pede o aviso de novo. Trocar para qualquer tipo fixo segue a mesma regra: as
 * lições ficam. No Idiomas, o validador continua exigindo um idioma-base (Decisão 22).
 *
 * O tipo anterior só existe na visita (nada é gravado no Caderno). Nenhuma função mexe em
 * `versaoConteudo`, `dataAtualizacao` nem `diasEstudo`: a troca não conta como dia de estudo, e
 * a versão nova sai uma vez por download (`newNotebookVersion`), como no "Renomear". Funções
 * puras: nenhuma altera o que recebe.
 */

import { LESSON_TYPE_CATALOG, NOTEBOOK_TYPE_CATALOG, NOTEBOOK_TYPES } from '../config.js';
import { NOTEBOOK_MESSAGES, NotebookError, validateNotebook } from './notebook.js';
import { renameNotebook } from './notebook-manage.js';
import { acceptsLessonType, notebookType, typesForMode } from './notebook-types.js';

/** O tipo do Caderno não aceita o tipo da lição: a tela avisa e oferece "Tornar Misto". */
export const needsMixed = (notebook, lessonTypeKey) =>
  !acceptsLessonType(notebookType(notebook), lessonTypeKey);

/**
 * Tipos de lição que o tipo do Caderno não aceita, na ordem do catálogo (o grupo "Outros
 * tipos" do seletor). Com o modo do corpo, só os compatíveis com ele.
 */
export function otherLessonTypes(type, mode) {
  const all = mode ? typesForMode(mode) : Object.keys(LESSON_TYPE_CATALOG);
  return all.filter((lessonTypeKey) => !acceptsLessonType(type, lessonTypeKey));
}

/**
 * Troca o tipo do Caderno e devolve um Caderno novo, validado, com todas as lições. Idiomas é
 * o padrão: o campo sai, e o validador recusa lição de outro idioma-base (`idiomaLicao`).
 * @throws {NotebookError} tipo fora do catálogo (`tipo`) ou o idioma-base no Idiomas
 */
export function changeNotebookType(notebook, type) {
  const current = validateNotebook(notebook);
  if (!Object.hasOwn(NOTEBOOK_TYPE_CATALOG, type)) {
    throw new NotebookError(NOTEBOOK_MESSAGES.tipo, 'tipo');
  }
  const { tipo: _type, ...rest } = current;
  return validateNotebook(type === NOTEBOOK_TYPES.LANGUAGES ? rest : { ...rest, tipo: type });
}

/** "Tornar Misto": o Caderno passa a aceitar todos os tipos de lição (Decisão 69b). */
export const turnMixed = (notebook) => changeNotebookType(notebook, NOTEBOOK_TYPES.MIXED);

/**
 * Salva o "Editar Caderno": título (`renameNotebook`), tipo e criador. O que não vem fica como
 * está; criador vazio sai.
 * @param {object} notebook
 * @param {{titulo?: string, tipo?: string, criador?: string}} info
 * @throws {NotebookError}
 */
export function editNotebookInfo(notebook, { titulo: title, tipo: type, criador: creator } = {}) {
  let result = validateNotebook(notebook);
  if (title !== undefined) result = renameNotebook(result, title);
  if (type !== undefined) result = changeNotebookType(result, type);
  if (creator !== undefined) {
    const { criador: _creator, ...rest } = result;
    const clean = String(creator).trim();
    result = validateNotebook(clean ? { ...rest, criador: clean } : rest);
  }
  return result;
}

/**
 * Tipo para o "Desfazer" do "Tornar Misto": o do Caderno original, quando ele não era Misto e o
 * Caderno de agora é. Sem o original, ou sem a troca, `null`.
 */
export function mixedUndoType(current, original) {
  if (!original || notebookType(current) !== NOTEBOOK_TYPES.MIXED) return null;
  const previous = notebookType(original);
  return previous === NOTEBOOK_TYPES.MIXED ? null : previous;
}
