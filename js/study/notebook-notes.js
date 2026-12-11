/**
 * Operações das notas pessoais do Caderno (E02, Decisão 57): criar, editar, apagar e ligar ou
 * desligar a seção.
 *
 * As notas não contam como dia de estudo nem entram na revisão (Decisão 57d): nenhuma
 * operação mexe em `diasEstudo`, `versaoConteudo` ou `dataAtualizacao`. A versão nova sai uma
 * vez por download, por `newNotebookVersion` (`lesson-review.js`), a partir do arquivo
 * enviado. Desligar a seção esconde as notas sem apagá-las (Decisão 57a).
 *
 * Funções puras: nenhuma altera os objetos recebidos.
 */

import { generateId, isoDate } from '../core/utils.js';
import {
  MAX_NOTES,
  NOTEBOOK_MESSAGES,
  NotebookError,
  notebookNotes,
  notesEnabled,
  validateNote,
  validateNotebook,
} from './notebook.js';

export const NOTE_MESSAGES = Object.freeze({
  semNota: 'Esta nota não está no Caderno.',
});

const fail = (key) => {
  throw new NotebookError(NOTE_MESSAGES[key], key);
};

/** Posição da nota no Caderno validado, ou erro. */
function position(notebook, noteId) {
  const index = notebookNotes(notebook).findIndex((note) => note.id === noteId);
  if (index < 0) fail('semNota');
  return index;
}

/**
 * Cria uma nota no fim da seção, com as datas de hoje e zero edições.
 * @param {object} notebook
 * @param {{titulo: string, markdown: string}} fields
 * @param {{hoje?: Date}} [options]
 * @returns {{caderno: object, nota: object}}
 * @throws {NotebookError}
 */
export function createNote(notebook, { titulo, markdown }, { hoje: today = new Date() } = {}) {
  const current = validateNotebook(notebook);
  const notes = notebookNotes(current);
  if (notes.length >= MAX_NOTES) {
    throw new NotebookError(NOTEBOOK_MESSAGES.muitasNotas, 'muitasNotas');
  }
  const day = isoDate(today);
  const note = validateNote({
    id: generateId(),
    titulo,
    markdown,
    dataCriacao: day,
    dataEdicao: day,
    edicoes: 0,
  });
  return { caderno: validateNotebook({ ...current, notas: [...notes, note] }), nota: note };
}

/**
 * Edita o título e o texto de uma nota: soma uma edição e a última edição passa a ser hoje.
 * Salvar sem mudança devolve o mesmo Caderno, sem contar edição.
 * @throws {NotebookError}
 */
export function editNote(
  notebook,
  noteId,
  { titulo, markdown },
  { hoje: today = new Date() } = {}
) {
  const current = validateNotebook(notebook);
  const index = position(current, noteId);
  const note = current.notas[index];
  const title = typeof titulo === 'string' ? titulo.trim() : titulo;
  if (title === note.titulo && markdown === note.markdown) return notebook;
  const edited = validateNote({
    ...note,
    titulo,
    markdown,
    dataEdicao: isoDate(today),
    edicoes: note.edicoes + 1,
  });
  return validateNotebook({
    ...current,
    notas: current.notas.map((n, i) => (i === index ? edited : n)),
  });
}

/** Apaga uma nota (a tela confirma antes). @throws {NotebookError} */
export function deleteNote(notebook, noteId) {
  const current = validateNotebook(notebook);
  const index = position(current, noteId);
  return validateNotebook({ ...current, notas: current.notas.filter((_, i) => i !== index) });
}

/**
 * Liga ou desliga a seção de notas, sem apagar as notas. Sem mudança, devolve o mesmo
 * Caderno (ligar um Caderno sem o campo continua sem o campo).
 */
export function setNotesEnabled(notebook, enabled) {
  if (notesEnabled(notebook) === enabled) return notebook;
  return validateNotebook({ ...notebook, notasAtivas: enabled });
}

/**
 * Entrada do Caderno aberto depois de mudar as notas no app: o Caderno novo, a origem (o
 * Caderno antes da primeira mudança, base da versão nova do download, como na revisão) e o
 * download pendente. Sem mudança, a mesma entrada.
 * @param {{caderno: object, origin?: object}} openEntry
 * @param {object} notebook Caderno depois da operação
 */
export function applyOpenNotes(openEntry, notebook) {
  if (notebook === openEntry.caderno) return openEntry;
  return {
    ...openEntry,
    caderno: notebook,
    origin: openEntry.origin ?? openEntry.caderno,
    pendingDownload: true,
  };
}
