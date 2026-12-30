/**
 * Textos do calendário de revisões (Prompt 4), já no idioma da interface: o resumo, as datas
 * (`Intl.DateTimeFormat`) e as quantidades. As telas os desenham em blocos com
 * `data-i18n-ignore` e os refazem quando o idioma muda.
 */

import { addDays, formatLongDate, isoDate, parseDate } from '../core/utils.js';
import { translate } from '../services/i18n.js';

/** Textos em português (as chaves dos catálogos). */
export const CALENDAR_TEXTS = Object.freeze({
  title: 'Calendário de revisões',
  open: 'Abrir calendário',
  today: 'Hoje',
  tomorrow: 'Amanhã',
  week: 'Próximos 7 dias',
  nothing: 'nada',
  oneItem: '1 conteúdo',
  items: '{n} conteúdos',
  oneOverdue: '1 atrasado',
  overdue: '{n} atrasados',
  overdueOneDay: 'Atrasado há 1 dia',
  overdueDays: 'Atrasado há {n} dias',
  emptyWeek: 'Nada para revisar nos próximos 7 dias.',
  next: 'Próxima revisão',
  view: 'Vista do calendário',
  days: 'Próximos dias',
  month: 'Mês',
  previousMonth: 'Mês anterior',
  nextMonth: 'Próximo mês',
  notebook: 'Caderno',
  allNotebooks: 'Todos os Cadernos',
  emptyDay: 'Sem revisões',
  more: 'Mostrar mais {n}',
  review: 'Revisar',
  noNotebook: 'Abra um Caderno para ver as revisões.',
  back: 'Voltar ao início',
  conflicts: 'Cadernos fora do calendário, com duas cópias diferentes: {n}.',
  waiting: 'Cadernos fora do calendário, à espera do .shn ou do JSON: {n}.',
  seeNotebooks: 'Ver os Cadernos abertos',
  gone: 'Este conteúdo não está mais na revisão de hoje.',
});

const t = CALENDAR_TEXTS;

/** Um texto com número, no singular ou no plural. */
const counted = (one, many, n, language) =>
  translate(n === 1 ? one : many.replace('{n}', String(n)), language);

/** Um texto com a quantidade, sem forma própria no singular. */
export const withNumber = (key, n, language) => translate(key.replace('{n}', String(n)), language);

const itemsText = (n, language) => counted(t.oneItem, t.items, n, language);
const overdueText = (n, language) => counted(t.oneOverdue, t.overdue, n, language);

/** "Atrasado há 3 dias". */
export const overdueDaysText = (n, language) =>
  counted(t.overdueOneDay, t.overdueDays, n, language);

/** "3 conteúdos, 1 atrasado", ou "Sem revisões". */
export function dayCountText({ total, overdue }, language) {
  if (!total) return translate(t.emptyDay, language);
  return [itemsText(total, language), ...(overdue ? [overdueText(overdue, language)] : [])].join(
    ', '
  );
}

/** "Hoje: 3 conteúdos (1 atrasado) · Amanhã: 2 · Próximos 7 dias: 9". */
export function summaryText({ today, overdue, tomorrow, week }, language) {
  const count = today ? itemsText(today, language) : translate(t.nothing, language);
  const late = overdue ? ` (${overdueText(overdue, language)})` : '';
  return [
    `${translate(t.today, language)}: ${count}${late}`,
    `${translate(t.tomorrow, language)}: ${tomorrow}`,
    `${translate(t.week, language)}: ${week}`,
  ].join(' · ');
}

/** O resumo da faixa: sem nada nos 7 dias, diz isso e a próxima data, se houver. */
export function stripSummaryText(totals, language) {
  if (totals.week) return summaryText(totals, language);
  const empty = translate(t.emptyWeek, language);
  if (!totals.nextDate) return empty;
  return `${empty} ${translate(t.next, language)}: ${formatLongDate(totals.nextDate, language)}`;
}

const formatted = (data, language, options) =>
  new Intl.DateTimeFormat(language, options).format(parseDate(data));

export const shortWeekday = (data, language) => formatted(data, language, { weekday: 'short' });
export const shortDate = (data, language) =>
  formatted(data, language, { day: 'numeric', month: 'short' });
export const monthTitle = (month, language) =>
  formatted(`${month}-01`, language, { month: 'long', year: 'numeric' });

const dayAndMonth = (data, language) =>
  formatted(data, language, { day: 'numeric', month: 'long' });

/** Rótulo de um dia da grade: "12 de dezembro, 3 conteúdos, 1 atrasado". */
export const dayButtonLabel = (day, language) =>
  `${dayAndMonth(day.data, language)}, ${dayCountText(day, language)}`;

/** Rótulo de um dia da faixa, que começa pelo texto visível: "Hoje" ou o dia da semana. */
export const stripDayLabel = (day, today, language) =>
  `${day.data === today ? translate(t.today, language) : shortWeekday(day.data, language)}, ${dayButtonLabel(day, language)}`;

/** Título de um dia: "Hoje, quarta-feira, 30 de dezembro". */
export function dayTitle(data, today, language) {
  const date = formatted(data, language, { weekday: 'long', day: 'numeric', month: 'long' });
  if (data === today) return `${translate(t.today, language)}, ${date}`;
  const tomorrow = isoDate(addDays(parseDate(today), 1));
  return data === tomorrow ? `${translate(t.tomorrow, language)}, ${date}` : date;
}
