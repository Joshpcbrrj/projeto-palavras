/**
 * Calendário de revisões (Prompt 4, Decisão 74b): o que revisar hoje e nos próximos dias, em
 * todos os Cadernos abertos ou num só. Duas vistas: "Próximos dias" (a padrão no celular) e
 * "Mês". "Revisar" só em hoje, que traz os atrasados; os dias futuros são só consulta.
 *
 * Cada desenho calcula tudo de novo dos Cadernos abertos: uma revisão feita, um Caderno fechado
 * ou a virada do dia aparecem sem recarregar.
 */

import { html, render } from '../core/dom.js';
import { ROUTES } from '../core/nav.js';
import { addDays, isoDate, parseDate } from '../core/utils.js';
import { translate } from '../services/i18n.js';
import { sessionPool } from '../study/error-session.js';
import {
  calendarDay,
  calendarNotebooks,
  monthGrid,
  reviewCalendar,
  reviewTotals,
  shiftMonth,
} from '../study/review-calendar.js';
import {
  CALENDAR_TEXTS,
  dayButtonLabel,
  monthTitle,
  shortWeekday,
  summaryText,
} from '../study/review-calendar-texts.js';
import { backLinkHtml, buttonWith, openFrom } from '../ui/backLink.js';
import { segmented } from '../ui/components.js';
import { hasNotebookInUse, openNotebookEntries, startOpenReview } from '../ui/openNotebooks.js';
import {
  calendarLanguage,
  calendarNoticesHtml,
  dayCardHtml,
  onNewDay,
} from '../ui/reviewCalendar.js';
import { toast } from '../ui/toast.js';

const t = CALENDAR_TEXTS;
const VIEWS = Object.freeze({ DAYS: 'dias', MONTH: 'mes' });
/** Dias que cada seta anda na grade. */
const ARROWS = Object.freeze({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 });

const isCompact = () => Boolean(globalThis.matchMedia?.('(max-width: 640px)').matches);

export class CalendarScreen {
  /**
   * @param {{data?: string, caderno?: string}} [params] o dia aberto (a faixa da tela inicial) e
   *   o Caderno do filtro (o atalho do card "Cadernos abertos")
   * @param {{compact?: () => boolean}} [deps] injetável para testes: a tela é estreita
   */
  constructor({ data, caderno: notebookId } = {}, { compact = isCompact } = {}) {
    this.selected = data ?? isoDate();
    this.month = this.selected.slice(0, 7);
    this.notebookId = notebookId ?? null;
    this.view = compact() ? VIEWS.DAYS : VIEWS.MONTH;
    this.expanded = new Set();
    this.openedDay = data;
  }

  build(root) {
    this.root = root;
    this.redraw = () => this.draw();
    document.addEventListener('idioma-interface-alterado', this.redraw);
    this.stopNewDay = onNewDay(() => {
      this.selectToday();
      this.draw();
    });
    this.onClick = (event) => this.click(event);
    this.onChange = (event) => this.change(event);
    this.onKeydown = (event) => this.keydown(event);
    root.addEventListener('click', this.onClick);
    root.addEventListener('change', this.onChange);
    root.addEventListener('keydown', this.onKeydown);
    // A moldura entra uma vez só: a animação de entrada não se repete a cada desenho.
    render(
      root,
      html`<section class="screen" aria-labelledby="calendarTitle" data-i18n-ignore>
        <div class="calendar" data-calendar-body></div>
      </section>`
    );
    this.draw();
    if (this.openedDay && this.view === VIEWS.DAYS) {
      this.focus(`[data-day-card="${this.openedDay}"] h2`);
    }
  }

  unmount() {
    document.removeEventListener('idioma-interface-alterado', this.redraw);
    this.stopNewDay();
    this.root.removeEventListener('click', this.onClick);
    this.root.removeEventListener('change', this.onChange);
    this.root.removeEventListener('keydown', this.onKeydown);
  }

  selectToday() {
    this.selected = isoDate();
    this.month = this.selected.slice(0, 7);
  }

  focus(selector) {
    this.root.querySelector(selector)?.focus();
  }

  /** Redesenha e devolve o foco, que o desenho novo tiraria da página. */
  drawAndFocus(selector) {
    this.draw();
    this.focus(selector);
  }

  draw() {
    const language = calendarLanguage();
    const entries = openNotebookEntries();
    const notebooks = calendarNotebooks(entries);
    // Só com Cadernos de recordação, o filtro fica vazio, mas o calendário aparece sem revisões.
    const known = entries.some((entry) => !entry.conflict);
    if (!notebooks.some((notebook) => notebook.id === this.notebookId)) this.notebookId = null;
    render(
      this.root.querySelector('[data-calendar-body]'),
      html`${backLinkHtml(ROUTES.CALENDAR, language)}
        <h1 class="calendar__title" id="calendarTitle">${translate(t.title, language)}</h1>
        ${calendarNoticesHtml(language)}
        ${
          known
            ? this.calendarHtml(notebooks, language)
            : hasNotebookInUse()
              ? ''
              : html`<p data-calendar-empty>${translate(t.noNotebook, language)}</p>`
        }`
    );
  }

  calendarHtml(notebooks, language) {
    const calendar = reviewCalendar(openNotebookEntries(), {
      hoje: new Date(),
      notebookId: this.notebookId,
    });
    const totals = reviewTotals(calendar);
    // A fila e a sessão são de todos os Cadernos: com o filtro num deles, as entradas somem.
    const everything = !this.notebookId || notebooks.length === 1;
    const practice =
      everything && sessionPool(openNotebookEntries(), { hoje: new Date() }).review.length > 0;
    const card = (day) =>
      dayCardHtml(day, {
        today: calendar.hoje,
        language,
        expanded: this.expanded.has(day.data),
        queue: everything,
        practice,
      });
    return html`<p class="calendar__summary" data-calendar-summary>
        ${summaryText(totals, language)}
      </p>
      <div class="calendar__tools" data-calendar-view>
        ${segmented({
          nome: 'calendarView',
          label: translate(t.view, language),
          value: this.view,
          options: [
            { value: VIEWS.DAYS, label: translate(t.days, language) },
            { value: VIEWS.MONTH, label: translate(t.month, language) },
          ],
        })}
        ${notebooks.length > 1 ? this.filterHtml(notebooks, language) : ''}
      </div>
      ${
        this.view === VIEWS.DAYS
          ? html`<div class="calendar__days">${totals.days.map(card)}</div>`
          : html`<div class="calendar__month">
              <div>${this.monthHtml(calendar, language)}</div>
              ${card(calendarDay(calendar, this.selected))}
            </div>`
      }`;
  }

  filterHtml(notebooks, language) {
    return html`<label class="field calendar__filter">
      <span class="field__label">${translate(t.notebook, language)}</span>
      <select class="input" data-calendar-filter>
        <option value="">${translate(t.allNotebooks, language)}</option>
        ${notebooks.map(
          ({ id, titulo }) =>
            html`<option value="${id}" ${id === this.notebookId ? html`selected` : ''}>
              ${titulo}
            </option>`
        )}
      </select>
    </label>`;
  }

  /** A grade do mês. Só um dia recebe o Tab; as setas andam entre os outros. */
  monthHtml(calendar, language) {
    const weeks = monthGrid(calendar, { month: this.month, idiomaInterface: language });
    const tabDay = this.selected.startsWith(this.month) ? this.selected : `${this.month}-01`;
    const step = (n, label, arrow) =>
      html`<button
        type="button"
        class="btn btn--ghost btn--small"
        data-month-step="${n}"
        aria-label="${translate(label, language)}"
        aria-describedby="calendarMonthTitle"
      >
        <span aria-hidden="true">${arrow}</span>
      </button>`;
    // A segunda semana está sempre completa: dela saem os nomes dos dias.
    return html`<div class="calendar__month-bar">
        ${step(-1, t.previousMonth, '←')}
        <h2 class="calendar__month-title" id="calendarMonthTitle" data-month-title>
          ${monthTitle(this.month, language)}
        </h2>
        ${step(1, t.nextMonth, '→')}
        <button type="button" class="btn btn--ghost btn--small" data-month-today>
          ${translate(t.today, language)}
        </button>
      </div>
      <table class="calendar-grid">
        <thead>
          <tr>
            ${weeks[1].map(({ data }) => html`<th scope="col">${shortWeekday(data, language)}</th>`)}
          </tr>
        </thead>
        <tbody>
          ${weeks.map(
            (week) =>
              html`<tr>
                ${week.map((day) => html`<td>${day ? this.gridDayHtml(day, tabDay, language) : ''}</td>`)}
              </tr>`
          )}
        </tbody>
      </table>`;
  }

  gridDayHtml(day, tabDay, language) {
    const classes = [
      'calendar-grid__day',
      day.hoje && 'calendar-grid__day--today',
      day.past && 'calendar-grid__day--past',
    ];
    return html`<button
      type="button"
      class="${classes.filter(Boolean).join(' ')}"
      data-grid-day="${day.data}"
      aria-pressed="${String(day.data === this.selected)}"
      tabindex="${day.data === tabDay ? 0 : -1}"
      ${day.hoje ? html`aria-current="date"` : ''}
    >
      <span aria-hidden="true">${day.number}</span>
      ${day.total ? html`<strong aria-hidden="true" data-count>${day.total}</strong>` : ''}
      ${day.overdue ? html`<span class="calendar-grid__overdue" aria-hidden="true">⚠ ${day.overdue}</span>` : ''}
      <span class="sr-only">${dayButtonLabel(day, language)}</span>
    </button>`;
  }

  click(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const { calendarReview, notebookId, gridDay, monthStep, showMore, openQueue } = button.dataset;
    if (openQueue !== undefined) {
      openFrom(ROUTES.QUEUE, { from: ROUTES.CALENDAR, focus: '[data-open-queue]' });
    } else if (calendarReview !== undefined) {
      const origin = {
        from: ROUTES.CALENDAR,
        focus: (root) => {
          const find = () => buttonWith({ calendarReview, notebookId })(root);
          // O calendário volta recolhido: o botão pode estar depois de "Mostrar mais".
          if (!find()) buttonWith({ showMore: isoDate() })(root)?.click();
          return find();
        },
      };
      if (startOpenReview(notebookId, calendarReview, origin)) return;
      toast.aviso(t.gone);
      this.draw();
    } else if (gridDay) {
      this.selected = gridDay;
      this.drawAndFocus(`[data-grid-day="${gridDay}"]`);
    } else if (monthStep) {
      this.month = shiftMonth(this.month, Number(monthStep));
      this.drawAndFocus(`[data-month-step="${monthStep}"]`);
    } else if (showMore) {
      const card = `[data-day-card="${showMore}"]`;
      const names = () => [...this.root.querySelectorAll(`${card} [data-calendar-lesson]`)];
      const before = new Set(names().map((row) => row.dataset.calendarLesson));
      this.expanded.add(showMore);
      this.draw();
      names()
        .find((row) => !before.has(row.dataset.calendarLesson))
        .focus();
    } else {
      this.selectToday();
      this.drawAndFocus('[data-month-today]');
    }
  }

  change({ target }) {
    if (target.matches('[data-calendar-filter]')) {
      this.notebookId = target.value || null;
      this.drawAndFocus('[data-calendar-filter]');
      return;
    }
    this.view = target.value;
    this.drawAndFocus(`input[value="${this.view}"]`);
  }

  keydown(event) {
    const day = event.target.dataset.gridDay;
    if (!day || !ARROWS[event.key]) return;
    event.preventDefault();
    const next = isoDate(addDays(parseDate(day), ARROWS[event.key]));
    if (!next.startsWith(this.month)) {
      this.month = next.slice(0, 7);
      this.draw();
    }
    this.focus(`[data-grid-day="${next}"]`);
  }
}
