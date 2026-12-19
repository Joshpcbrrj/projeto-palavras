/**
 * Revisão de uma lição do Caderno (Prompt 20, Decisões 21, 23 e 53): regras puras, sem tela.
 *
 * A pessoa revisa uma lição estudando-a nos modos que já existem. Em "Concluir revisão", ela
 * responde para a lição inteira: "Lembrei" ou "Preciso rever". O app sugere a resposta pela
 * proporção de "Entendi" (`suggestResult`), mas quem decide é a pessoa. O registro
 * (`recordLessonReview`) usa o modo do Caderno (`nextReviewByMode`, E01) e não mexe em
 * `versaoConteudo`: a versão nova sai uma vez por download (`newNotebookVersion`), a partir da
 * versão do arquivo enviado. A tela e os arquivos ficam no Prompt 22.
 *
 * Funções puras: nenhuma altera os objetos recebidos. Todas recebem a data `hoje`.
 */

import { TYPES } from '../config.js';
import { isoDate } from '../core/utils.js';
import { createPackage } from '../contracts/package.js';
import { splitForReading } from '../text/extract.js';
import { NotebookError, recordStudyDay, validateNotebook } from './notebook.js';
import {
  currentStreak,
  longestStreak,
  notebookStatus,
  pendingReviews,
  reviewSummary,
} from './notebook-study.js';
import { inReview, isKeepsake, nextReviewByMode } from './review-mode.js';
import { LISTENING_MARKS, markLevel } from './study-result.js';

export const REVIEW_MESSAGES = Object.freeze({
  semLicao: 'Este conteúdo não está no Caderno.',
  foraDaRevisao: 'Este conteúdo não está na revisão.',
  conteudoDiferente: 'O resultado do estudo não corresponde a este conteúdo.',
  outroCaderno: 'Este arquivo é de outro Caderno.',
});

/** Proporção mínima de "Entendi" (ou de trechos sem "Revisar") para sugerir "Lembrei". */
export const SUGGESTION_THRESHOLD = 0.8;

const fail = (key) => {
  throw new NotebookError(REVIEW_MESSAGES[key], key);
};

/**
 * Versão nova do Caderno para download (regra única, Decisão 21): `versaoConteudo` é a do
 * Caderno enviado (`origin`) + 1, e `dataAtualizacao` é hoje. A base é sempre o arquivo
 * enviado: baixar de novo as mesmas mudanças, ou várias alterações com "Desfazer", não faz a
 * versão pular números. Os campos opcionais passam pelo validador e ficam como estão.
 * @param {object} notebook Caderno com as mudanças feitas em memória
 * @param {object} origin Caderno do arquivo enviado
 * @param {{hoje?: Date}} [options]
 * @throws {NotebookError} Caderno inválido ou de outro `id`
 */
export function newNotebookVersion(notebook, origin, { hoje: today = new Date() } = {}) {
  const current = validateNotebook(notebook);
  const base = validateNotebook(origin);
  if (base.id !== current.id) fail('outroCaderno');
  return validateNotebook({
    ...current,
    versaoConteudo: base.versaoConteudo + 1,
    dataAtualizacao: isoDate(today),
  });
}

/** O resultado do estudo é da mesma lição: o mesmo modo e os mesmos itens ou o mesmo texto. */
function sameMaterial(lessonContent, studied) {
  if (!studied || studied.tipo !== lessonContent.tipo) return false;
  if (lessonContent.tipo === TYPES.TEXT) return studied.texto === lessonContent.texto;
  return JSON.stringify(studied.itens) === JSON.stringify(lessonContent.itens);
}

/**
 * Registra a revisão de uma lição e devolve um Caderno novo:
 * - o `conteudo` ganha o resultado do estudo: o progresso por item (Palavras e Frases) ou as
 *   marcações "Revisar" dos trechos (Texto). O resto do conteúdo continua o da lição;
 * - a etapa e a data vêm de `nextReviewByMode`, a partir de hoje (também numa lição futura
 *   revisada antes da data). No intervalo fixo, a etapa não muda;
 * - o dia entra em `diasEstudo` (sem repetir) e `ultimaRevisao` passa a ser hoje.
 * Não muda `versaoConteudo` (fica para `newNotebookVersion`), `dataAtualizacao`, `revisao`,
 * `estudar`, a variante, o título nem as datas de criação.
 * @param {object} notebook
 * @param {string} lessonId
 * @param {{remembered: boolean, content: object, hoje?: Date}} review "Lembrei" (true) ou
 *   "Preciso rever" (false) e o conteúdo da lição depois do estudo
 * @throws {NotebookError} lição ausente, fora da revisão ou com outro material
 */
export function recordLessonReview(
  notebook,
  lessonId,
  { remembered, content, hoje: today = new Date() } = {}
) {
  const current = validateNotebook(notebook);
  const position = current.sessoes.findIndex((lesson) => lesson.id === lessonId);
  if (position < 0) fail('semLicao');
  const lesson = current.sessoes[position];
  if (!inReview(current, lesson)) fail('foraDaRevisao');

  const studied =
    content && typeof content === 'object'
      ? createPackage({ ...structuredClone(content), revisao: null })
      : null;
  if (!sameMaterial(lesson.conteudo, studied)) fail('conteudoDiferente');

  const isText = lesson.modo === TYPES.TEXT;
  const newContent = createPackage({
    ...structuredClone(lesson.conteudo),
    ...(isText ? { marcacoesTexto: studied.marcacoesTexto } : { progresso: studied.progresso }),
    revisao: null,
  });
  const day = isoDate(today);
  const next = nextReviewByMode(current, lesson, remembered, day);
  const lessons = current.sessoes.map((s, i) =>
    i === position ? { ...lesson, ...next, conteudo: newContent } : s
  );
  // `recordStudyDay` valida o Caderno inteiro.
  return recordStudyDay({ ...current, ultimaRevisao: day, sessoes: lessons }, { hoje: today });
}

/** Itens estudados nesta revisão: os que têm progresso depois e diferente do de antes. */
function studiedItems(before, after) {
  const previous = before?.progresso || [];
  return (after.progresso || []).filter(
    (entry, i) => entry && JSON.stringify(entry) !== JSON.stringify(previous[i] ?? null)
  );
}

/**
 * Sugestão de resposta para a lição inteira (Decisão 23). Em Palavras e Frases, a proporção
 * de itens com "Entendi" entre os estudados nesta revisão (o progresso que mudou); sem item
 * estudado, não há sugestão (`null`). Em Texto, a proporção de trechos sem a marcação
 * "Revisar" (nenhuma marcação é 100%). Com `SUGGESTION_THRESHOLD` ou mais, sugere "Lembrei".
 * @param {object} contentBefore conteúdo da lição antes do estudo
 * @param {object} contentAfter conteúdo depois do estudo
 * @returns {{remembered: boolean, ratio: number, studied: number}|null}
 */
export function suggestResult(contentBefore, contentAfter) {
  let total;
  let good;
  if (contentAfter.tipo === TYPES.TEXT) {
    total = splitForReading(contentAfter.texto, { idioma: contentAfter.idioma }).length;
    good = total - (contentAfter.marcacoesTexto?.length ?? 0);
  } else {
    const items = studiedItems(contentBefore, contentAfter);
    if (!items.length) return null;
    total = items.length;
    const understood = markLevel(LISTENING_MARKS.UNDERSTOOD);
    good = items.filter((entry) => entry.nivel === understood).length;
  }
  const ratio = good / total;
  return { remembered: ratio >= SUGGESTION_THRESHOLD, ratio, studied: total };
}

/**
 * Resumo depois de "Concluir revisão": as lições revisadas (com a data de antes e a nova),
 * quantas com "Lembrei" e com "Preciso rever", as pendentes que sobraram, a próxima revisão,
 * a sequência e o status do Caderno. Só contam as lições na revisão; num Caderno de
 * recordação não há o que resumir (`null`).
 * @param {object} before Caderno antes das revisões
 * @param {object} after Caderno depois das revisões
 * @param {Map<string, boolean>} reviewed id da lição → "Lembrei" (true) ou "Preciso rever"
 * @param {{hoje?: Date}} [options]
 */
export function lessonReviewSummary(before, after, reviewed, { hoje: today = new Date() } = {}) {
  if (isKeepsake(after)) return null;
  const previous = new Map(before.sessoes.map((lesson) => [lesson.id, lesson]));
  const lessons = after.sessoes
    .filter((lesson) => reviewed.has(lesson.id) && inReview(after, lesson))
    .map((lesson) => ({
      id: lesson.id,
      titulo: lesson.titulo,
      remembered: reviewed.get(lesson.id),
      dataAnterior: previous.get(lesson.id)?.dataRevisao ?? null,
      dataRevisao: lesson.dataRevisao,
      etapaRevisao: lesson.etapaRevisao,
    }));
  const remembered = lessons.filter((lesson) => lesson.remembered).length;
  return {
    lessons,
    remembered,
    needsReview: lessons.length - remembered,
    pending: pendingReviews(after, { hoje: today }),
    nextReview: reviewSummary(after, { hoje: today }).nextReview,
    streak: currentStreak(after, { hoje: today }),
    longest: longestStreak(after),
    status: notebookStatus(after, { hoje: today }),
  };
}
