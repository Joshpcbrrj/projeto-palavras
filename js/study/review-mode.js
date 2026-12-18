/**
 * Modo de revisão do Caderno e "Estudar este conteúdo" (etapa E01, Decisão 53).
 *
 * Regras puras sobre dois campos opcionais do Caderno v1:
 * - `revisao` do Caderno: `{ modo: 'escada' }`, `{ modo: 'intervalo', dias: N }` (N de 1 a
 *   360) ou `{ modo: 'nenhum' }`. Sem o campo, vale a escada `REVIEW_STEPS`.
 * - `estudar` de cada lição: `true` ou `false`. Sem o campo, vale `true`.
 *
 * Só as lições que entram na revisão contam na fila, nas marcas e nos avisos
 * (`notebook-study.js`). Trocar o modo ou desmarcar uma lição não apaga datas: marcada de
 * novo, a lição volta de onde parou. O registro da revisão (Prompt 20) chama
 * `nextReviewByMode`. Funções puras: nenhuma altera os objetos recebidos, e todas aceitam o
 * Caderno sem os campos.
 */

import { REVIEW_MODES } from '../config.js';
import { addDays, isoDate, parseDate } from '../core/utils.js';
import { computeNextReview } from './notebook.js';

const LADDER = Object.freeze({ modo: REVIEW_MODES.LADDER });

/**
 * Modo efetivo do Caderno, com o padrão (a escada).
 * @returns {{modo: string, dias?: number}}
 */
export function reviewMode(notebook) {
  return notebook?.revisao ? { ...notebook.revisao } : { ...LADDER };
}

/** A lição entra na revisão: o modo não é "nenhum" e `estudar` não é `false`. */
export function inReview(notebook, lesson) {
  return reviewMode(notebook).modo !== REVIEW_MODES.NONE && lesson.estudar !== false;
}

/** Lições que entram na revisão, na ordem do Caderno. */
export function reviewLessons(notebook) {
  return notebook.sessoes.filter((lesson) => inReview(notebook, lesson));
}

/**
 * Caderno de recordação (Decisão 53c): modo "nenhum" ou nenhuma lição marcada para estudar.
 * Não tem fila, "Próxima revisão", aviso de pendentes nem mensagem de cobrança.
 */
export function isKeepsake(notebook) {
  return reviewLessons(notebook).length === 0;
}

/**
 * Próxima revisão de uma lição pelo modo do Caderno, a partir da data da revisão feita.
 * - escada: `computeNextReview`, sem mudança;
 * - intervalo: a data + N dias, acerte ou erre, sem mexer em `etapaRevisao`;
 * - fora da revisão: `null` (a lição guarda as datas que tinha, Decisão 53d).
 * @param {object} notebook
 * @param {{etapaRevisao: number, estudar?: boolean}} lesson
 * @param {boolean} gotRight "Lembrei" (true) ou "Preciso rever" (false)
 * @param {string|Date} reviewDate data em que a revisão foi feita (`AAAA-MM-DD`)
 * @returns {{etapaRevisao: number, dataRevisao: string}|null}
 * @throws {NotebookError} dados inválidos, como em `computeNextReview`
 */
export function nextReviewByMode(notebook, lesson, gotRight, reviewDate) {
  if (!inReview(notebook, lesson)) return null;
  // Valida a etapa, o acerto e a data do mesmo jeito nos dois modos.
  const ladder = computeNextReview(lesson.etapaRevisao, gotRight, reviewDate);
  const mode = reviewMode(notebook);
  if (mode.modo !== REVIEW_MODES.INTERVAL) return ladder;
  const base = reviewDate instanceof Date ? reviewDate : parseDate(reviewDate);
  return {
    etapaRevisao: lesson.etapaRevisao,
    dataRevisao: isoDate(addDays(base, mode.dias)),
  };
}
