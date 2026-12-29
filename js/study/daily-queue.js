/**
 * Fila do dia (Prompt 4b, Decisões 100k, 100p e 107): o que revisar agora, em todos os Cadernos
 * abertos, com a ordem e o limite. Os conteúdos saem do dia de hoje de `reviewCalendar`: não há
 * outra regra de vencimento aqui.
 *
 * A rodada guarda o limite e os concluídos, só durante a visita. Funções puras, sem DOM: nenhuma
 * altera o que recebe.
 */

import { calendarDay, reviewCalendar } from './review-calendar.js';

/** Limites oferecidos; `null` é "Todos". */
export const QUEUE_LIMITS = Object.freeze([2, 5, 10, 20, null]);
export const DEFAULT_QUEUE_LIMIT = 5;

/**
 * A fila de hoje: os mais atrasados primeiro e, no empate, a ordem dos Cadernos abertos e a dos
 * conteúdos neles. O que passa do limite fica em `later`, sem mudar data nenhuma.
 * @param {object[]} entries os Cadernos abertos com os dados (`openNotebookEntries`)
 * @param {{hoje: Date, limit?: number|null, done?: number}} options `done`: quantos já foram
 *   concluídos na rodada, que contam no limite
 * @returns {{total: number, overdue: number, notebooks: number, now: object[], later: object[]}}
 */
export function dailyQueue(entries, { hoje: today, limit = DEFAULT_QUEUE_LIMIT, done = 0 } = {}) {
  const calendar = reviewCalendar(entries, { hoje: today });
  const { total, overdue, notebooks } = calendarDay(calendar, calendar.hoje);
  const position = new Map(entries.map((entry, i) => [entry.caderno.id, i]));
  const items = notebooks
    .flatMap(({ id, titulo, lessons }) =>
      lessons.map((lesson) => ({ ...lesson, notebookId: id, notebookTitle: titulo }))
    )
    .sort(
      (a, b) =>
        b.overdueDays - a.overdueDays ||
        position.get(a.notebookId) - position.get(b.notebookId) ||
        a.number - b.number
    );
  const room = limit === null ? items.length : Math.max(0, limit - done);
  return {
    total,
    overdue,
    notebooks: notebooks.length,
    now: items.slice(0, room),
    later: items.slice(room),
  };
}

/** Uma rodada nova: o limite e nenhum concluído. */
export const emptyRound = (day, limit = DEFAULT_QUEUE_LIMIT) => ({ day, limit, done: [] });

/** A rodada com mais um conteúdo concluído. */
export const recordInRound = (round, item) => ({ ...round, done: [...round.done, item] });

/** A rodada do dia: noutro dia, recomeça com o mesmo limite. */
export const roundForDay = (round, day) =>
  round.day === day ? round : emptyRound(day, round.limit);
