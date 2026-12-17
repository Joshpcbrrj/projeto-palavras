/**
 * Calendário de estudo de um Caderno aberto, mostrado no card "Cadernos abertos" da tela
 * Revisar (P9c). Saiu de `js/ui/openNotebooks.js` na E13 (2/2), para a E14 reaproveitar.
 */

import { DEFAULT_UI_LANGUAGE } from '../config.js';
import { html } from '../core/dom.js';
import { formatLongDate } from '../core/utils.js';
import { translate } from '../services/i18n.js';
import { settings } from '../services/settings.js';
import { REVIEW_MODE_LABEL, buildCalendar, reviewModeText } from '../study/notebook-content.js';
import { reviewSummary } from '../study/notebook-study.js';
import { isKeepsake } from '../study/review-mode.js';

const currentLanguage = () => settings.get('idiomaInterface') || DEFAULT_UI_LANGUAGE;

/**
 * Calendário de estudo de um Caderno aberto (P9c), calculado com a data de hoje: as
 * mesmas semanas do PDF e do EPUB, com o rótulo completo de cada dia para leitores de
 * tela. Os textos já saem no idioma da interface (`data-i18n-ignore`) e o bloco é
 * redesenhado quando o idioma muda.
 */
export function notebookCalendarHtml(
  notebook,
  { hoje: today = new Date(), idioma: language = currentLanguage() } = {}
) {
  const calendar = buildCalendar(notebook, { hoje: today, idiomaInterface: language });
  // Só aparece fora do Caderno de recordação, que sempre tem uma lição na revisão.
  const { nextReview } = reviewSummary(notebook, { hoje: today });
  const classes = (day) =>
    [
      'study-calendar__day',
      day.estudou && 'study-calendar__day--studied',
      day.hoje && 'study-calendar__day--today',
      day.futuro && 'study-calendar__day--future',
    ]
      .filter(Boolean)
      .join(' ');
  return html`<p class="study-calendar__title">${calendar.titulo}</p>
    <p class="study-calendar__note">${calendar.period}</p>
    <table class="study-calendar__grid">
      <thead>
        <tr>
          <td class="study-calendar__month"></td>
          ${calendar.cabecalho.map((name) => html`<th scope="col">${name}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${calendar.weeks.map(
          (week) =>
            html`<tr>
              <td class="study-calendar__month">${week.month}</td>
              ${week.dias.map(
                (day) =>
                  html`<td class="${classes(day)}" aria-current="${day.hoje ? 'date' : 'false'}">
                    <span aria-hidden="true">${day.number}</span
                    >${
                      day.mark
                        ? html`<span class="study-calendar__mark" aria-hidden="true"
                          >${day.mark}</span
                        >`
                        : ''
                    }<span class="sr-only">${day.label}</span>
                  </td>`
              )}
            </tr>`
        )}
      </tbody>
    </table>
    <p class="study-calendar__note">${calendar.caption}</p>
    ${
      isKeepsake(notebook)
        ? ''
        : html`<p class="study-calendar__note">
            <strong>${translate('Próxima revisão', language)}:</strong>
            ${formatLongDate(nextReview, language)}
          </p>`
    }
    <p class="study-calendar__note" data-review-mode>
      <strong>${translate(REVIEW_MODE_LABEL, language)}:</strong>
      ${reviewModeText(notebook, language)}
    </p>`;
}
