/**
 * Lista das lições do Caderno (Decisão 22, P5f, Prompts 13 e 22): a variante, as datas, as
 * etiquetas, os itens repetidos com o link para a lição de origem e os botões "Editar" e
 * "Revisar".
 */

import { html } from '../../core/dom.js';
import { formatShortDate } from '../../core/utils.js';
import { translate } from '../../services/i18n.js';
import { notebookLessons } from '../../study/notebook-material.js';
import { repeatedNotice, repeatedWords } from '../../study/notebook-repeated.js';
import { OUT_OF_STUDY_MARK } from '../../study/notebook-content.js';
import { inReview } from '../../study/review-mode.js';
import { TAGS_LABEL, lessonTypeName } from '../../study/notebook-types.js';
import { currentLanguage } from './common.js';

/**
 * Itens repetidos de uma lição (P5f): o item com outra cor e o aviso "Palavra já estudada na
 * Lição X", que é um botão para a lição de origem na mesma lista (`goToLesson`). A marca
 * não depende só da cor: o aviso está sempre escrito.
 */
function repeatedListHtml(lesson, repeated, language) {
  if (!repeated.length) return '';
  return html`<ul class="notebook-repeated" data-repeated-items>
    ${repeated.map(
      ({ item, origem }) => html`<li>
        <span class="notebook-repeated__item">${item}</span>
        <button
          type="button"
          class="notebook-repeated__link"
          data-goto-lesson="${origem.id}"
        >
          <span aria-hidden="true">↺</span> ${repeatedNotice(lesson.modo, origem.numero, language)}
        </button>
      </li>`
    )}
  </ul>`;
}

/**
 * Leva à lição de origem de um item repetido, na mesma lista de lições (P5f): o foco vai
 * para a lição, e o navegador a mostra na tela.
 * @param {HTMLElement} link botão com `data-goto-lesson`
 */
export function goToLesson(link) {
  const target = [...link.closest('[data-lesson-list]').querySelectorAll('[data-lesson]')].find(
    (lesson) => lesson.dataset.lesson === link.dataset.gotoLesson
  );
  target.focus();
}

/**
 * Lista das lições do Caderno, com a variante (Decisão 22) e as datas de cada uma, e os
 * itens já estudados numa lição anterior (P5f), com o link para ela. Com `editar`, cada
 * lição ganha o seu botão "Editar" (Prompt 13), que leva o `id` da lição e o índice do
 * Caderno na lista da tela Revisar. Com `revisar`, cada lição que está na revisão (E01)
 * ganha o botão "Revisar" (Prompt 22), as futuras incluídas.
 * @param {object} notebook
 * @param {string} [language] idioma da interface
 * @param {{editar?: {caderno: number}, revisar?: {caderno: number}}} [options]
 */
export function lessonListHtml(
  notebook,
  language = currentLanguage(),
  { editar: edit, revisar: review } = {}
) {
  const date = (label, value) =>
    `${translate(label, language)}: ${formatShortDate(value, language)}`;
  const repeated = repeatedWords(notebook);
  return html`<ol class="notebook-lessons" data-lesson-list data-i18n-ignore>
    ${notebookLessons(notebook, language).map((lesson) => {
      const label = translate(`Conteúdo ${lesson.number}`, language);
      return html`<li data-lesson="${lesson.id}" tabindex="-1">
        <strong>${label}</strong> ·
        <span class="notebook-lessons__type" data-lesson-type>${lessonTypeName(lesson.tipo, language)}</span>
        · ${lesson.titulo}
        ${
          lesson.foraDoEstudo
            ? html`<span class="badge badge--neutral" data-out-of-study
                >${translate(OUT_OF_STUDY_MARK, language)}</span
              >`
            : ''
        }
        <span class="text-soft text-small"
          >${translate('Idioma', language)}: ${lesson.languageName}</span
        >
        ${
          lesson.etiquetas.length
            ? html`<span
                class="notebook-lessons__tags"
                data-lesson-tags
                role="group"
                aria-label="${translate(TAGS_LABEL, language)}"
                >${lesson.etiquetas.map(
                  (tag) => html`<span class="badge badge--neutral" data-lesson-tag>#${tag}</span>`
                )}</span
              >`
            : ''
        }
        <span class="text-soft text-small" data-lesson-dates
          >${date('Criado em', lesson.dataCriacao)} · ${date('Revisar em', lesson.dataRevisao)}</span
        >
        ${repeatedListHtml(lesson, repeated.get(lesson.id), language)}
        ${
          edit
            ? html`<button
                type="button"
                class="btn btn--secondary btn--small"
                data-edit-lesson="${lesson.id}"
                data-notebook="${edit.caderno}"
                aria-label="${translate('✏️ Editar', language).replace(/^\S+\s+/, '')} · ${label}"
              >
                ${translate('✏️ Editar', language)}
              </button>`
            : ''
        }
        ${
          review && inReview(notebook, notebook.sessoes[lesson.number - 1])
            ? html`<button
                type="button"
                class="btn btn--primary btn--small"
                data-review-lesson="${lesson.id}"
                data-notebook="${review.caderno}"
                aria-label="${translate('Revisar', language)} · ${label}"
              >
                ${translate('Revisar', language)}
              </button>`
            : ''
        }
      </li>`;
    })}
  </ol>`;
}
