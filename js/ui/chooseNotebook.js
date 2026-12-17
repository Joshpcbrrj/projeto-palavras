/**
 * Diálogos "Escolha o Caderno" e "Escolha a lição" (E13 2/2, Decisão 74g), abertos pela tela
 * inicial ("Editar Caderno", "Criar lição", "Editar lição" e o atalho de um tipo que já tem
 * Caderno aberto) e pela tela Revisar, quando um arquivo escolhido traz mais de um Caderno.
 *
 * Só desenha e devolve a escolha (Decisão 68d): as opções saem de `js/study/home-actions.js`.
 * O título de cada Caderno e de cada lição é texto da pessoa (`data-i18n-ignore`).
 */

import { LESSON_TYPE_CATALOG, NOTEBOOK_TYPE_CATALOG } from '../config.js';
import { html } from '../core/dom.js';
import { NOTEBOOK_CHOICE_TEXTS, lessonChoices } from '../study/home-actions.js';
import { CREATE_NOTEBOOK_TEXTS } from './notebookActions.js';
import { openDialog } from './dialog.js';

/** A opção extra embaixo da lista: abrir outro arquivo do Caderno ou criar outro Caderno. */
export const CHOICE_EXTRA = Object.freeze({ OPEN: 'abrir-outro', CREATE: 'criar-outro' });

const EXTRA_LABEL = Object.freeze({
  [CHOICE_EXTRA.OPEN]: NOTEBOOK_CHOICE_TEXTS.abrirOutro,
  [CHOICE_EXTRA.CREATE]: NOTEBOOK_CHOICE_TEXTS.criarOutro,
});

/** Abre a lista de escolhas; cada botão fecha o diálogo com o próprio valor. */
function openChoice({ titulo, message, rows, extra }) {
  return openDialog({
    titulo,
    message,
    body: html`<ul class="choice-list">
        ${rows.map(
          (row) => html`<li>
            <button type="button" class="btn btn--secondary choice-list__item" data-choice="${row.value}">
              ${row.content}
            </button>
          </li>`
        )}
        ${
          extra
            ? html`<li>
                <button type="button" class="btn btn--ghost choice-list__item" data-choice="${extra}">
                  ${EXTRA_LABEL[extra]}
                </button>
              </li>`
            : ''
        }
      </ul>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${CREATE_NOTEBOOK_TEXTS.cancel}</button>
      </div>`,
    focus: '[data-choice]',
    bind(dialog, close) {
      for (const button of dialog.querySelectorAll('[data-choice]')) {
        button.addEventListener('click', () => close(button.dataset.choice));
      }
    },
  }).closed;
}

/**
 * "Escolha o Caderno".
 * @param {object} options
 * @param {string} options.action a ação (`NOTEBOOK_ACTIONS`) ou 'atalho': escolhe a pergunta
 * @param {{index: number, titulo: string, tipo: string, formato: string}[]} options.options
 * @param {string} [options.extra] `CHOICE_EXTRA.OPEN` ou `CHOICE_EXTRA.CREATE`
 * @returns {Promise<number|string|null>} o índice do Caderno no card, a opção extra, ou null
 */
export async function chooseNotebook({ action, options, extra }) {
  const value = await openChoice({
    titulo: NOTEBOOK_CHOICE_TEXTS.titulo,
    message: NOTEBOOK_CHOICE_TEXTS[action],
    extra,
    rows: options.map((option) => ({
      value: option.index,
      content: html`<span data-i18n-ignore>${option.titulo}</span> ·
        <span>${NOTEBOOK_TYPE_CATALOG[option.tipo].nome}</span> · <span>${option.formato}</span>`,
    })),
  });
  if (value === null || Object.values(CHOICE_EXTRA).includes(value)) return value;
  return Number(value);
}

/**
 * "Escolha a lição" do "Editar lição".
 * @param {object} notebook
 * @returns {Promise<string|null>} o `id` da lição, ou null
 */
export function chooseLesson(notebook) {
  return openChoice({
    titulo: NOTEBOOK_CHOICE_TEXTS.licaoTitulo,
    message: NOTEBOOK_CHOICE_TEXTS.licaoMensagem,
    rows: lessonChoices(notebook).map((lesson) => ({
      value: lesson.id,
      content: html`<span>Lição ${lesson.number}</span> ·
        <span>${LESSON_TYPE_CATALOG[lesson.tipo].nome}</span> ·
        <span data-i18n-ignore>${lesson.titulo}</span>`,
    })),
  });
}
