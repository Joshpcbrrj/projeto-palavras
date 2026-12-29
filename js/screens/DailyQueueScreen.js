/**
 * Fila do dia (Prompt 4b, Decisão 107): os conteúdos vencidos de todos os Cadernos abertos numa
 * lista só, até o limite escolhido. Cada um abre na revisão normal do Caderno dele e, ao
 * concluir, a pessoa volta para cá e escolhe seguir para o próximo ou parar.
 *
 * Cada desenho calcula tudo de novo dos Cadernos abertos. O limite e os concluídos da rodada
 * ficam só na memória da visita.
 */

import { html, render } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { isoDate } from '../core/utils.js';
import { translate } from '../services/i18n.js';
import {
  QUEUE_LIMITS,
  dailyQueue,
  emptyRound,
  recordInRound,
  roundForDay,
} from '../study/daily-queue.js';
import {
  QUEUE_TEXTS,
  filled,
  queueStatusText,
  queueSummaryText,
} from '../study/daily-queue-texts.js';
import { lessonTypeName } from '../study/notebook-types.js';
import { CALENDAR_TEXTS, dayCountText, overdueDaysText } from '../study/review-calendar-texts.js';
import { hasNotebookInUse, openNotebookEntries, startOpenReview } from '../ui/openNotebooks.js';
import { calendarLanguage, calendarNoticesHtml, onNewDay } from '../ui/reviewCalendar.js';
import { toast } from '../ui/toast.js';

const t = QUEUE_TEXTS;

// A rodada da visita. Nada vai para o navegador.
let round = emptyRound(isoDate());

/** Começa uma rodada nova, com o mesmo limite. */
const restart = () => {
  round = emptyRound(isoDate(), round.limit);
};

/** Esquece a rodada e o limite escolhido. */
export const resetDailyQueue = () => {
  round = emptyRound(isoDate());
};

const itemName = (item) => `${item.number}. ${item.titulo}`;

export class DailyQueueScreen {
  /** @param {{concluded?: string}} [params] o título do conteúdo que a pessoa acabou de concluir */
  constructor({ concluded } = {}) {
    this.concluded = concluded;
    round = roundForDay(round, isoDate());
    if (concluded !== undefined) round = recordInRound(round, concluded);
  }

  build(root) {
    this.root = root;
    this.redraw = () => this.draw();
    document.addEventListener('idioma-interface-alterado', this.redraw);
    this.stopNewDay = onNewDay(() => {
      round = roundForDay(round, isoDate());
      this.concluded = undefined;
      this.draw();
    });
    this.onClick = (event) => this.click(event);
    this.onChange = (event) => this.change(event);
    root.addEventListener('click', this.onClick);
    root.addEventListener('change', this.onChange);
    // A moldura entra uma vez só: a animação não se repete, e o anúncio continua na página.
    render(
      root,
      html`<section class="screen" aria-labelledby="queueTitle" data-i18n-ignore>
        <p class="sr-only" role="status" data-queue-status></p>
        <div class="queue" data-queue-body></div>
      </section>`
    );
    this.draw();
    if (this.concluded !== undefined) {
      this.announce(filled(t.recorded, { titulo: this.concluded }, calendarLanguage()));
      this.focus('[data-queue-next] h2, [data-queue-end] h2');
    }
  }

  unmount() {
    document.removeEventListener('idioma-interface-alterado', this.redraw);
    this.stopNewDay();
    this.root.removeEventListener('click', this.onClick);
    this.root.removeEventListener('change', this.onChange);
  }

  focus(selector) {
    this.root.querySelector(selector)?.focus();
  }

  /** Diz uma mudança ao leitor de tela, sem tirar o foco do lugar. */
  announce(message) {
    this.root.querySelector('[data-queue-status]').textContent = message;
  }

  queue() {
    return dailyQueue(openNotebookEntries(), {
      hoje: new Date(),
      limit: round.limit,
      done: round.done.length,
    });
  }

  draw() {
    const language = calendarLanguage();
    const known = openNotebookEntries().some((entry) => !entry.conflict);
    render(
      this.root.querySelector('[data-queue-body]'),
      html`<p class="back-link">
          <a href="#/"
            ><span aria-hidden="true">←</span> ${translate(CALENDAR_TEXTS.back, language)}</a
          >
        </p>
        <h1 class="queue__title" id="queueTitle">${translate(t.title, language)}</h1>
        ${calendarNoticesHtml(language)}
        ${
          known
            ? this.queueHtml(this.queue(), language)
            : hasNotebookInUse()
              ? ''
              : html`<p data-queue-empty>${translate(CALENDAR_TEXTS.noNotebook, language)}</p>`
        }`
    );
  }

  queueHtml(queue, language) {
    const { now, later } = queue;
    const started = round.done.length > 0;
    if (!queue.total && !started) {
      return html`<p data-queue-empty>${translate(t.empty, language)}</p>`;
    }
    const top = !started
      ? this.startHtml(queue, language)
      : now.length
        ? this.nextHtml(queue, language)
        : this.endHtml(queue, language);
    const list = started ? now.slice(1) : now;
    return html`${top}
      ${
        list.length
          ? html`<section class="calendar-day calendar-day--today" data-queue-now>
              ${this.headingHtml(started ? t.following : t.now, list, language)}
              ${this.listHtml(list, language, true)}
            </section>`
          : ''
      }
      ${
        later.length
          ? html`<section class="calendar-day" data-queue-later>
              ${this.headingHtml(t.later, later, language)}
              <p class="queue__help">${translate(t.laterHelp, language)}</p>
              ${this.listHtml(later, language, false)}
            </section>`
          : ''
      }
      <p class="queue__help">${translate(t.note, language)}</p>`;
  }

  startHtml(queue, language) {
    return html`<p class="queue__summary" data-queue-summary>
        ${queueSummaryText(queue, language)}
      </p>
      <label class="field queue__limit">
        <span class="field__label">${translate(t.limit, language)}</span>
        <select class="input" data-queue-limit>
          ${QUEUE_LIMITS.map(
            (limit) =>
              html`<option value="${limit ?? ''}" ${limit === round.limit ? html`selected` : ''}>
                ${limit ?? translate(t.all, language)}
              </option>`
          )}
        </select>
      </label>`;
  }

  /** Depois de concluir um conteúdo: o próximo, com seguir ou parar. */
  nextHtml({ now, total }, language) {
    const [next] = now;
    const done = round.done.length;
    const goal = Math.min(round.limit ?? Infinity, done + total);
    return html`<section class="card queue-panel" data-queue-next>
      ${this.recordedHtml(language)}
      <p data-queue-progress>${filled(t.progress, { n: done, total: goal }, language)}</p>
      <h2 class="queue-panel__title" tabindex="-1">
        ${filled(t.next, { titulo: itemName(next) }, language)}
      </h2>
      <p class="queue-panel__details">
        ${this.placeText(next, language)} ${this.dueHtml(next, language)}
      </p>
      <div class="actions">
        ${this.reviewButtonHtml(next, translate(t.reviewNext, language), 'btn--primary')}
        <button type="button" class="btn btn--ghost btn--small" data-queue-stop>
          ${translate(t.stop, language)}
        </button>
      </div>
    </section>`;
  }

  /** O fim da rodada: o limite escolhido ou a fila inteira. */
  endHtml({ later }, language) {
    const unsaved = openNotebookEntries()
      .filter((entry) => entry.reviewed && entry.pendingDownload)
      .map((entry) => entry.caderno.titulo);
    const more = Math.min(round.limit ?? 0, later.length);
    return html`<section class="card queue-panel" data-queue-end>
      ${this.recordedHtml(language)}
      <h2 class="queue-panel__title" tabindex="-1">
        ${later.length ? filled(t.limitDone, { n: round.limit }, language) : translate(t.allDone, language)}
      </h2>
      ${
        unsaved.length
          ? html`<p data-queue-save>
              ${filled(t.save, { titulos: unsaved.join(', ') }, language)}
            </p>`
          : ''
      }
      <div class="actions">
        <button type="button" class="btn btn--primary btn--small" data-queue-stop>
          ${translate(t.open, language)}
        </button>
        ${
          more
            ? html`<button type="button" class="btn btn--secondary btn--small" data-queue-more>
                ${filled(t.more, { n: more }, language)}
              </button>`
            : ''
        }
      </div>
    </section>`;
  }

  recordedHtml(language) {
    if (this.concluded === undefined) return '';
    return html`<p data-queue-recorded>
      <span aria-hidden="true">✓</span> ${filled(t.recorded, { titulo: this.concluded }, language)}
    </p>`;
  }

  headingHtml(title, items, language) {
    return html`<h2 class="calendar-day__title" tabindex="-1">
      ${translate(title, language)}
      <span class="calendar-day__count">${dayCountText({ total: items.length }, language)}</span>
    </h2>`;
  }

  listHtml(items, language, canReview) {
    return html`<ol class="calendar-day__lessons">
      ${items.map(
        (item, i) => html`<li class="calendar-lesson" data-queue-item>
          <span class="calendar-lesson__name">
            <strong>${itemName(item)}</strong>
            <span class="calendar-lesson__type">${this.placeText(item, language)}</span>
          </span>
          ${this.dueHtml(item, language)}
          ${
            canReview
              ? this.reviewButtonHtml(
                  item,
                  translate(CALENDAR_TEXTS.review, language),
                  i || round.done.length ? 'btn--secondary' : 'btn--primary'
                )
              : ''
          }
        </li>`
      )}
    </ol>`;
  }

  placeText(item, language) {
    return `${item.notebookTitle} · ${lessonTypeName(item.tipo, language)}`;
  }

  dueHtml({ overdueDays }, language) {
    return overdueDays
      ? html`<span class="badge badge--danger"
          ><span aria-hidden="true">⚠</span> ${overdueDaysText(overdueDays, language)}</span
        >`
      : html`<span class="badge badge--neutral">${translate(t.dueToday, language)}</span>`;
  }

  reviewButtonHtml(item, label, style) {
    return html`<button
      type="button"
      class="btn ${style} btn--small"
      data-queue-review="${item.id}"
      data-notebook-id="${item.notebookId}"
      aria-label="${label} · ${itemName(item)} · ${item.notebookTitle}"
    >
      ${label}
    </button>`;
  }

  click(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const { queueReview, notebookId, queueStop } = button.dataset;
    if (queueReview !== undefined) {
      if (startOpenReview(notebookId, queueReview, { returnTo: ROUTES.QUEUE })) return;
      toast.aviso(CALENDAR_TEXTS.gone);
      this.draw();
      return;
    }
    restart();
    if (queueStop !== undefined) {
      navigate(`${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`);
      return;
    }
    this.concluded = undefined;
    this.draw();
    this.focus('[data-queue-now] h2');
  }

  change({ target }) {
    round = { ...round, limit: target.value ? Number(target.value) : null };
    this.draw();
    this.announce(queueStatusText(this.queue(), calendarLanguage()));
    this.focus('[data-queue-limit]');
  }
}
