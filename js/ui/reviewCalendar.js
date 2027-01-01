/**
 * Partes do calendário de revisões (Prompt 4): a faixa da tela inicial, o cartão de um dia com os
 * conteúdos por Caderno, os avisos dos Cadernos fora do calendário e a virada do dia. O cálculo
 * fica em `study/review-calendar.js`; a tela, em `screens/CalendarScreen.js`.
 *
 * Tudo é calculado dos Cadernos abertos na hora de desenhar, e nada é guardado no navegador.
 */

import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { html } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES } from '../core/nav.js';
import { isoDate } from '../core/utils.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { lessonTypeName, notebookTypeName } from '../study/notebook-types.js';
import { QUEUE_TEXTS } from '../study/daily-queue-texts.js';
import { ERROR_SESSION_TEXTS } from '../study/error-session-texts.js';
import { DAY_LIMIT, limitDay, reviewCalendar, reviewTotals } from '../study/review-calendar.js';
import {
  CALENDAR_TEXTS,
  dayCountText,
  dayTitle,
  overdueDaysText,
  shortDate,
  shortWeekday,
  stripDayLabel,
  stripSummaryText,
  withNumber,
} from '../study/review-calendar-texts.js';
import { openFrom } from './backLink.js';
import { hasNotebookInUse, openLightNotebooks, openNotebookEntries } from './openNotebooks.js';

const t = CALENDAR_TEXTS;

/** Idioma da interface para os textos montados aqui. */
export const calendarLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/**
 * Avisos dos Cadernos abertos que não entram: em conflito ou sem os dados (o JSON), com o link
 * para resolver no card "Cadernos abertos".
 */
export function calendarNoticesHtml(language) {
  const conflicts = openNotebookEntries().filter((entry) => entry.conflict).length;
  const waiting = openLightNotebooks().length;
  if (!conflicts && !waiting) return '';
  return html`<div class="calendar-notices" data-calendar-notices>
    ${conflicts ? html`<p>${withNumber(t.conflicts, conflicts, language)}</p>` : ''}
    ${waiting ? html`<p>${withNumber(t.waiting, waiting, language)}</p>` : ''}
    <a href="#/${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}"
      >${translate(t.seeNotebooks, language)}</a
    >
  </div>`;
}

/** Entrada da fila do dia (Prompt 4b), só quando há o que revisar hoje. */
const openQueueHtml = (language) =>
  html`<button type="button" class="btn btn--primary btn--small" data-open-queue>
    ${translate(QUEUE_TEXTS.start, language)}
  </button>`;

/** Sem nada para hoje, a tela da fila ainda oferece a sessão de erros dos itens marcados. */
const openPracticeHtml = (language) =>
  html`<button type="button" class="btn btn--secondary btn--small" data-open-queue>
    ${translate(ERROR_SESSION_TEXTS.title, language)}
  </button>`;

/** Um dos 7 dias da faixa. */
function stripDayHtml(day, today, language) {
  const isToday = day.data === today;
  return html`<li>
    <button
      type="button"
      class="calendar-strip__day ${isToday ? 'calendar-strip__day--today' : ''}"
      data-calendar-day="${day.data}"
      ${isToday ? html`aria-current="date"` : ''}
    >
      <span aria-hidden="true"
        >${isToday ? translate(t.today, language) : shortWeekday(day.data, language)}</span
      >
      <strong aria-hidden="true" data-count>${day.total}</strong>
      <span aria-hidden="true">${shortDate(day.data, language)}</span>
      <span class="sr-only">${stripDayLabel(day, today, language)}</span>
    </button>
  </li>`;
}

/**
 * Faixa "Calendário de revisões" da seção "Continuar" (Decisão 80c). Sem Caderno aberto, nada.
 * Só com Cadernos à espera do JSON ou em conflito, os avisos, sem números.
 */
export function calendarStripHtml() {
  if (!hasNotebookInUse()) return '';
  const language = calendarLanguage();
  const entries = openNotebookEntries();
  const calendar = reviewCalendar(entries, { hoje: new Date() });
  const totals = reviewTotals(calendar);
  const known = entries.some((entry) => !entry.conflict);
  return html`<div class="calendar-strip" data-calendar-strip data-i18n-ignore>
    <div class="calendar-strip__header">
      <span class="calendar-strip__icon" aria-hidden="true">📅</span>
      <div class="calendar-strip__texts">
        <h3 class="calendar-strip__title">${translate(t.title, language)}</h3>
        ${known ? html`<p data-calendar-summary>${stripSummaryText(totals, language)}</p>` : ''}
        ${calendarNoticesHtml(language)}
      </div>
      ${totals.today ? openQueueHtml(language) : ''}
      <button type="button" class="btn btn--ghost btn--small" data-open-calendar>
        ${translate(t.open, language)} <span aria-hidden="true">→</span>
      </button>
    </div>
    ${
      totals.week
        ? html`<ul class="calendar-strip__days">
            ${totals.days.map((day) => stripDayHtml(day, calendar.hoje, language))}
          </ul>`
        : ''
    }
  </div>`;
}

/** Trata um clique da faixa: a fila do dia, um dia ou "Abrir calendário". */
export function calendarStripClick(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const { calendarDay, openQueue } = button.dataset;
  if (openQueue !== undefined) {
    openFrom(ROUTES.QUEUE, { from: ROUTES.MENU, focus: '[data-open-queue]' });
    return;
  }
  openFrom(ROUTES.CALENDAR, {
    from: ROUTES.MENU,
    focus: calendarDay ? `[data-calendar-day="${calendarDay}"]` : '[data-open-calendar]',
    params: calendarDay ? { data: calendarDay } : {},
  });
}

function lessonHtml(lesson, notebook, canReview, language) {
  const name = `${lesson.number}. ${lesson.titulo}`;
  const review = translate(t.review, language);
  return html`<li class="calendar-lesson" data-calendar-lesson="${notebook.id}/${lesson.id}" tabindex="-1">
    <span class="calendar-lesson__name">
      <strong>${name}</strong>
      <span class="calendar-lesson__type">${lessonTypeName(lesson.tipo, language)}</span>
    </span>
    ${
      lesson.overdueDays
        ? html`<span class="badge badge--danger"
            ><span aria-hidden="true">⚠</span> ${overdueDaysText(lesson.overdueDays, language)}</span
          >`
        : ''
    }
    ${
      canReview
        ? html`<button
            type="button"
            class="btn ${lesson.overdueDays ? 'btn--primary' : 'btn--secondary'} btn--small"
            data-calendar-review="${lesson.id}"
            data-notebook-id="${notebook.id}"
            aria-label="${review} · ${name} · ${notebook.titulo}"
          >
            ${review}
          </button>`
        : ''
    }
  </li>`;
}

/**
 * Cartão de um dia: a data, a quantidade e os conteúdos por Caderno. "Revisar" só em hoje, que
 * traz os atrasados.
 * @param {object} day de `calendarDay`
 * @param {{today: string, language: string, expanded: boolean, queue?: boolean,
 *   practice?: boolean}} options `expanded` mostra tudo; `queue` põe a entrada da fila do dia em
 *   hoje; `practice`, com hoje vazio, a da sessão de erros
 */
export function dayCardHtml(day, { today, language, expanded, queue = false, practice = false }) {
  const isToday = day.data === today;
  const { notebooks, hidden } = limitDay(day, expanded ? day.total : DAY_LIMIT);
  const modifier = isToday ? 'calendar-day--today' : day.total ? '' : 'calendar-day--empty';
  return html`<section class="calendar-day ${modifier}" data-day-card="${day.data}">
    <h2 class="calendar-day__title" tabindex="-1">
      ${dayTitle(day.data, today, language)}
      <span class="calendar-day__count">${dayCountText(day, language)}</span>
    </h2>
    ${queue && isToday && day.total ? html`<p>${openQueueHtml(language)}</p>` : ''}
    ${practice && isToday && !day.total ? html`<p>${openPracticeHtml(language)}</p>` : ''}
    ${notebooks.map(
      (notebook) => html`<div class="calendar-day__notebook">
        <h3 class="calendar-day__notebook-title">
          ${notebook.titulo}
          <span class="calendar-day__notebook-type"
            >${notebookTypeName(notebook.tipo, language)} ·
            ${translate(notebook.formato, language)}</span
          >
        </h3>
        <ul class="calendar-day__lessons">
          ${notebook.lessons.map((lesson) => lessonHtml(lesson, notebook, isToday, language))}
        </ul>
      </div>`
    )}
    ${
      hidden
        ? html`<button
            type="button"
            class="btn btn--ghost btn--small"
            data-show-more="${day.data}"
          >
            ${withNumber(t.more, hidden, language)}
          </button>`
        : ''
    }
  </section>`;
}

/**
 * Chama `callback` quando a pessoa volta à página num dia diferente do último desenhado.
 * @returns {() => void} para de ouvir
 */
export function onNewDay(callback) {
  let current = isoDate();
  const check = () => {
    if (isoDate() === current) return;
    current = isoDate();
    callback();
  };
  document.addEventListener('visibilitychange', check);
  return () => document.removeEventListener('visibilitychange', check);
}
