/**
 * Sessão de erros (Prompt 4b, parte 2; Decisão 108): um item por vez, de todos os Cadernos
 * abertos, com a resposta quando a pessoa pede e a marca "Entendi" ou "Revisar". O sorteio fica em
 * `study/error-session.js`, e a marca vai para o Caderno aberto (`markOpenItem`).
 *
 * A sessão existe só nesta tela: sair encerra, e as marcas já feitas ficam nos Cadernos abertos.
 */

import { speaker } from '../audio/index.js';
import { LANGUAGES } from '../config.js';
import { html, render } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { filled } from '../study/daily-queue-texts.js';
import { DEFAULT_SESSION_SIZE, errorSession } from '../study/error-session.js';
import { ERROR_SESSION_TEXTS } from '../study/error-session-texts.js';
import { lessonTypeName } from '../study/notebook-types.js';
import { markOpenItem, openNotebookEntries } from '../ui/openNotebooks.js';
import { calendarLanguage } from '../ui/reviewCalendar.js';
import { toast } from '../ui/toast.js';

const t = ERROR_SESSION_TEXTS;

/** O tamanho da letra do cartão, como na tela de estudo. */
const textSize = ({ length }) =>
  length > 120 ? 'pp' : length > 60 ? 'p' : length > 14 ? 'm' : 'g';

export class ErrorSessionScreen {
  /** @param {{size?: number}} [params] quantos itens a pessoa escolheu na fila do dia */
  constructor({ size = DEFAULT_SESSION_SIZE } = {}) {
    this.size = size;
    this.begin();
  }

  begin() {
    this.items = errorSession(openNotebookEntries(), { hoje: new Date(), size: this.size });
    this.results = [];
    this.revealed = false;
    this.finished = false;
  }

  get current() {
    return this.items[this.results.length];
  }

  build(root) {
    this.root = root;
    this.redraw = () => this.draw();
    this.onClick = (event) => this.click(event);
    document.addEventListener('idioma-interface-alterado', this.redraw);
    root.addEventListener('click', this.onClick);
    render(
      root,
      html`<section class="screen" aria-labelledby="errorSessionTitle" data-i18n-ignore>
        <p class="sr-only" role="status" data-session-status></p>
        <div class="queue" data-session-body></div>
      </section>`
    );
    this.draw();
    this.focus('[data-session-text]');
  }

  unmount() {
    this.silence();
    document.removeEventListener('idioma-interface-alterado', this.redraw);
    this.root.removeEventListener('click', this.onClick);
  }

  focus(selector) {
    this.root.querySelector(selector)?.focus();
  }

  announce(message) {
    this.root.querySelector('[data-session-status]').textContent = message;
  }

  /** Para a voz do item que sai da tela. */
  silence() {
    this.voice?.abort();
    speaker.cancel();
  }

  draw() {
    const language = calendarLanguage();
    const content = this.finished
      ? this.endHtml(language)
      : this.current
        ? this.cardHtml(this.current, language)
        : html`<p data-session-empty>${translate(t.empty, language)}</p>
            <p class="queue__help">${translate(t.emptyHelp, language)}</p>`;
    render(
      this.root.querySelector('[data-session-body]'),
      html`<p class="back-link">
          <a href="#/${ROUTES.QUEUE}"
            ><span aria-hidden="true">←</span> ${translate(t.back, language)}</a
          >
        </p>
        <h1 class="queue__title" id="errorSessionTitle">${translate(t.title, language)}</h1>
        ${content}`
    );
  }

  cardHtml(item, language) {
    const position = this.results.length + 1;
    const total = this.items.length;
    const flag = LANGUAGES[item.idioma].flag;
    return html`<section class="card study" data-session-card>
      <div class="study__top">
        <span class="study__counter" id="errorSessionProgress"
          >${filled(t.progress, { n: position, total }, language)}</span
        >
        <button type="button" class="btn btn--ghost btn--small" data-session-end>
          ${translate(t.end, language)}
        </button>
      </div>
      <div
        class="bar"
        role="progressbar"
        aria-labelledby="errorSessionProgress"
        aria-valuemin="0"
        aria-valuemax="${total}"
        aria-valuenow="${this.results.length}"
      >
        <div class="bar__fill" style="width:${(this.results.length / total) * 100}%"></div>
      </div>
      <p class="queue__help" data-session-origin>
        ${translate(t[item.group], language)} · ${item.notebookTitle} ·
        ${item.number}. ${item.lessonTitle}
      </p>
      <div class="flashcard ${item.text.length > 60 ? 'flashcard--sentence' : ''}">
        <p
          class="flashcard__text"
          data-tamanho="${textSize(item.text)}"
          lang="${item.idioma}"
          tabindex="-1"
          data-session-text
        >
          ${item.text}
        </p>
        ${this.revealed ? this.answerHtml(item, language) : ''}
        <button type="button" class="btn btn--light" data-session-listen>
          <span aria-hidden="true">🔊</span> ${filled(t.listen, { x: flag }, language)}
        </button>
      </div>
      <div class="actions actions--center">
        ${
          this.revealed
            ? html`<button type="button" class="btn btn--success" data-session-mark="entendi">
                  ${translate(t.understood, language)}
                </button>
                <button type="button" class="btn btn--secondary" data-session-mark="revisar">
                  ${translate(t.needsReview, language)}
                </button>`
            : html`<button type="button" class="btn btn--primary" data-session-reveal>
                ${translate(t.reveal, language)}
              </button>`
        }
      </div>
    </section>`;
  }

  /** As linhas da resposta: tradução e significado ou, sem eles, o aviso; o contexto e a nota. */
  answerLines({ answers, context, note }, language) {
    return [
      ...(answers.length ? answers : [translate(t.noAnswer, language)]),
      ...(context ? [filled(t.context, { x: context }, language)] : []),
      ...(note ? [filled(t.note, { x: note }, language)] : []),
    ];
  }

  answerHtml(item, language) {
    return html`<div class="session-answer" data-session-answer>
      ${this.answerLines(item, language).map((line) => html`<p>${line}</p>`)}
    </div>`;
  }

  endHtml(language) {
    const review = this.results.filter(({ understood }) => !understood).map(({ item }) => item);
    const n = this.results.length;
    const practiced = new Set(this.results.map(({ item }) => item.notebookId));
    const unsaved = openNotebookEntries()
      .filter((entry) => entry.marksChanged && entry.pendingDownload && practiced.has(entry.id))
      .map((entry) => entry.caderno.titulo);
    return html`<section class="card queue-panel" data-session-summary>
        <h2 class="queue-panel__title" tabindex="-1">
          ${filled(n === this.items.length ? t.completed : t.ended, { n }, language)}
        </h2>
        <p data-session-result>
          ${filled(t.result, { understood: n - review.length, review: review.length }, language)}
        </p>
        <p>${translate(t.dates, language)}</p>
        ${
          unsaved.length
            ? html`<p data-session-save>
                ${filled(t.save, { titulos: unsaved.join(', ') }, language)}
              </p>`
            : ''
        }
        <div class="actions">
          <button type="button" class="btn btn--primary btn--small" data-session-open>
            ${translate(t.open, language)}
          </button>
          <button type="button" class="btn btn--secondary btn--small" data-session-again>
            ${translate(t.again, language)}
          </button>
        </div>
      </section>
      ${
        review.length
          ? html`<section class="calendar-day" data-session-remaining>
              <h2 class="calendar-day__title">
                ${translate(t.remaining, language)}
                <span class="calendar-day__count">${review.length}</span>
              </h2>
              <ul class="calendar-day__lessons">
                ${review.map(
                  (item) => html`<li class="calendar-lesson">
                    <span class="calendar-lesson__name">
                      <strong lang="${item.idioma}">${item.text}</strong>
                      <span class="calendar-lesson__type"
                        >${item.notebookTitle} · ${lessonTypeName(item.tipo, language)}</span
                      >
                    </span>
                  </li>`
                )}
              </ul>
            </section>`
          : ''
      }`;
  }

  click(event) {
    const button = event.target.closest('button');
    if (!button) return;
    const { dataset } = button;
    if (dataset.sessionListen !== undefined) this.listen(this.current);
    else if (dataset.sessionReveal !== undefined) this.reveal();
    else if (dataset.sessionMark !== undefined) this.mark(dataset.sessionMark === 'entendi');
    else if (dataset.sessionEnd !== undefined) this.end();
    else if (dataset.sessionAgain !== undefined) this.restart();
    else navigate(`${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`);
  }

  async listen(item) {
    this.silence();
    const voice = new AbortController();
    this.voice = voice;
    speaker.unlock();
    const spoke = await speaker.speak(item.text, {
      idioma: item.idioma,
      velocidade: settings.get('velocidadeFala'),
      signal: voice.signal,
    });
    // `null` é a recusa da voz no aviso de consentimento: não é falta de voz.
    if (spoke === false && !voice.signal.aborted) toast.aviso(t.noVoice);
  }

  reveal() {
    this.revealed = true;
    this.draw();
    this.announce(this.answerLines(this.current, calendarLanguage()).join('. '));
    this.focus('[data-session-mark]');
  }

  mark(understood) {
    const item = this.current;
    this.silence();
    if (markOpenItem(item, understood)) this.results.push({ item, understood });
    else {
      this.items = this.items.filter((other) => other !== item);
      toast.aviso(t.gone);
    }
    this.next();
  }

  next() {
    this.revealed = false;
    this.announce('');
    if (!this.current) {
      this.end();
      return;
    }
    this.draw();
    this.focus('[data-session-text]');
  }

  /** O fim da sessão; sem nenhum item praticado, a volta à fila. */
  end() {
    if (!this.results.length) {
      navigate(ROUTES.QUEUE);
      return;
    }
    this.silence();
    this.finished = true;
    this.draw();
    this.focus('[data-session-summary] h2');
  }

  restart() {
    this.begin();
    this.draw();
    this.focus('[data-session-text]');
  }
}
