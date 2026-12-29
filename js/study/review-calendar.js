/**
 * Calendário de revisões (Prompt 4, Decisões 74b, 79 e 100p): o que revisar em cada dia, em
 * todos os Cadernos abertos.
 *
 * `reviewCalendar` é a função única do vencimento por dia: a faixa da tela inicial, a tela do
 * calendário, a fila do dia (Prompts 4b e 66), o .ics (44) e o adiar (68) partem dela. A
 * elegibilidade sai de `inReview`, conteúdo por conteúdo, e o dia é o do aparelho (`isoDate`).
 *
 * Funções puras, sem DOM: recebem "hoje" por parâmetro e não alteram os Cadernos.
 */

import { addDays, daysBetween, isoDate, parseDate } from '../core/utils.js';
import { notebookFormat } from './home-actions.js';
import { FIRST_WEEKDAY } from './notebook-study.js';
import { lessonType, notebookType } from './notebook-types.js';
import { inReview, isKeepsake } from './review-mode.js';

/** Dias da faixa e da vista "Próximos dias", contando hoje. */
export const UPCOMING_DAYS = 7;
/** Conteúdos mostrados por dia antes de "Mostrar mais". */
export const DAY_LIMIT = 5;

/** O dia num fuso, pela diferença dele para o UTC em minutos (`getTimezoneOffset`). */
const dayAtOffset = (instant, offset) =>
  new Date(instant - offset * 60_000).toISOString().slice(0, 10);

/**
 * Anotação de uma revisão feita na visita: o instante, o fuso do aparelho e a data nova.
 * @param {Date} when
 * @param {string} dataRevisao a data que a revisão deu ao conteúdo
 */
export const reviewStamp = (when, dataRevisao) => ({
  at: when.getTime(),
  offset: when.getTimezoneOffset(),
  dataRevisao,
});

/**
 * O Caderno com as datas que valem agora (Decisão 100p). Um conteúdo revisado hoje não volta
 * hoje: se o fuso do aparelho mudou na visita e a data nova "chegou" antes de o dia da revisão
 * acabar no fuso em que ela foi feita, o conteúdo conta em amanhã. O calendário, a fila e o card
 * leem daqui, e o Caderno guardado não muda.
 * @param {{caderno: object, reviewedAt?: Map<string, object>}} entry
 * @param {{hoje: Date}} options
 */
export function dueNotebook({ caderno: notebook, reviewedAt }, { hoje: today }) {
  if (!reviewedAt) return notebook;
  const held = (lesson) => {
    const stamp = reviewedAt.get(lesson.id);
    return (
      stamp?.dataRevisao === lesson.dataRevisao &&
      lesson.dataRevisao <= isoDate(today) &&
      dayAtOffset(today.getTime(), stamp.offset) === dayAtOffset(stamp.at, stamp.offset)
    );
  };
  if (!notebook.sessoes.some(held)) return notebook;
  const tomorrow = isoDate(addDays(today, 1));
  return {
    ...notebook,
    sessoes: notebook.sessoes.map((lesson) =>
      held(lesson) ? { ...lesson, dataRevisao: tomorrow } : lesson
    ),
  };
}

/** Cadernos com duas cópias em conflito esperam a escolha da pessoa e ficam fora. */
const usable = (entries) => entries.filter((entry) => !entry.conflict);

/** Os Cadernos do filtro. O de recordação, sem nenhum conteúdo em revisão, não entra. */
export const calendarNotebooks = (entries) =>
  usable(entries)
    .filter((entry) => !isKeepsake(entry.caderno))
    .map((entry) => ({ id: entry.caderno.id, titulo: entry.caderno.titulo }));

/** Todos os conteúdos de um dia, na ordem mostrada. */
export const dayItems = (day) => day.notebooks.flatMap((notebook) => notebook.lessons);

const mostOverdue = (notebook) => notebook.lessons[0].overdueDays;

/** Conteúdos em revisão de um Caderno, por dia: os atrasados contam no dia de hoje. */
function lessonsByDay(notebook, today, eligible) {
  const byDay = new Map();
  notebook.sessoes.forEach((lesson, i) => {
    if (!eligible(notebook, lesson)) return;
    const overdueDays = Math.max(0, daysBetween(parseDate(lesson.dataRevisao), today));
    const day = overdueDays ? isoDate(today) : lesson.dataRevisao;
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day).push({
      id: lesson.id,
      number: i + 1,
      titulo: lesson.titulo,
      tipo: lessonType(lesson),
      overdueDays,
    });
  });
  return byDay;
}

/**
 * O que revisar em cada dia. Só vêm os dias com conteúdo, em ordem; em cada um, os Cadernos e,
 * neles, os conteúdos, sempre com os mais atrasados primeiro e, no empate, na ordem original.
 * @param {object[]} entries os Cadernos abertos com os dados (`openNotebookEntries`)
 * @param {{hoje: Date, notebookId?: string|null, eligible?: Function}} options `notebookId`
 *   deixa só um Caderno; `eligible` é a regra de elegibilidade, injetável nos testes
 * @returns {{hoje: string, days: {data: string, total: number, overdue: number,
 *   notebooks: {id: string, titulo: string, tipo: string, formato: string,
 *   lessons: {id: string, number: number, titulo: string, tipo: string,
 *   overdueDays: number}[]}[]}[]}}
 */
export function reviewCalendar(
  entries,
  { hoje: today, notebookId = null, eligible = inReview } = {}
) {
  const days = new Map();
  for (const entry of usable(entries)) {
    const notebook = dueNotebook(entry, { hoje: today });
    if (notebookId && notebook.id !== notebookId) continue;
    for (const [data, lessons] of lessonsByDay(notebook, today, eligible)) {
      if (!days.has(data)) days.set(data, []);
      days.get(data).push({
        id: notebook.id,
        titulo: notebook.titulo,
        tipo: notebookType(notebook),
        formato: notebookFormat(entry),
        lessons: lessons.sort((a, b) => b.overdueDays - a.overdueDays),
      });
    }
  }
  return {
    hoje: isoDate(today),
    days: [...days]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([data, notebooks]) => {
        notebooks.sort((a, b) => mostOverdue(b) - mostOverdue(a));
        const lessons = dayItems({ notebooks });
        return {
          data,
          total: lessons.length,
          overdue: lessons.filter((lesson) => lesson.overdueDays).length,
          notebooks,
        };
      }),
  };
}

/** Um dia do calendário; sem conteúdo, vazio. */
export const calendarDay = (calendar, data) =>
  calendar.days.find((day) => day.data === data) ?? { data, total: 0, overdue: 0, notebooks: [] };

/**
 * Resumo: hoje (com os atrasados), amanhã, os próximos 7 dias (contando hoje) e a data mais
 * próxima com revisão.
 * @returns {{today: number, overdue: number, tomorrow: number, week: number,
 *   nextDate: string|null, days: object[]}} `days` traz os 7 dias, com os vazios
 */
export function reviewTotals(calendar) {
  const start = parseDate(calendar.hoje);
  const days = Array.from({ length: UPCOMING_DAYS }, (_, i) =>
    calendarDay(calendar, isoDate(addDays(start, i)))
  );
  return {
    today: days[0].total,
    overdue: days[0].overdue,
    tomorrow: days[1].total,
    week: days.reduce((sum, day) => sum + day.total, 0),
    nextDate: calendar.days[0]?.data ?? null,
    days,
  };
}

/**
 * Os primeiros conteúdos de um dia, por Caderno. Os atrasados de qualquer Caderno entram antes
 * dos de hoje.
 * @returns {{notebooks: object[], hidden: number}}
 */
export function limitDay(day, limit = DAY_LIMIT) {
  const shown = new Set(
    dayItems(day)
      .sort((a, b) => b.overdueDays - a.overdueDays)
      .slice(0, limit)
  );
  return {
    notebooks: day.notebooks
      .map((notebook) => ({ ...notebook, lessons: notebook.lessons.filter((l) => shown.has(l)) }))
      .filter((notebook) => notebook.lessons.length),
    hidden: day.total - shown.size,
  };
}

const monthStart = (month) => parseDate(`${month}-01`);

/** O mês `AAAA-MM` deslocado em `n` meses. */
export function shiftMonth(month, n) {
  const start = monthStart(month);
  return isoDate(new Date(start.getFullYear(), start.getMonth() + n, 1)).slice(0, 7);
}

/**
 * Semanas de um mês, com o primeiro dia da semana do idioma. As células fora do mês são `null`.
 * @param {object} calendar de `reviewCalendar`
 * @param {{month: string, idiomaInterface: string}} options `month` em `AAAA-MM`
 * @returns {({data: string, number: number, total: number, overdue: number, hoje: boolean,
 *   past: boolean}|null)[][]}
 */
export function monthGrid(calendar, { month, idiomaInterface: uiLanguage }) {
  const start = monthStart(month);
  const indent = (start.getDay() - FIRST_WEEKDAY[uiLanguage] + 7) % 7;
  const length = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  return Array.from({ length: Math.ceil((indent + length) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (__, weekday) => {
      const number = week * 7 + weekday - indent + 1;
      if (number < 1 || number > length) return null;
      const data = isoDate(addDays(start, number - 1));
      const { total, overdue } = calendarDay(calendar, data);
      return {
        data,
        number,
        total,
        overdue,
        hoje: data === calendar.hoje,
        past: data < calendar.hoje,
      };
    })
  );
}
