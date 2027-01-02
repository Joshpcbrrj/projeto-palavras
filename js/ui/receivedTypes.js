/**
 * "Este Caderno recebe:" (Decisão 125): os tipos de conteúdo que o Caderno aceita, à vista ao criar
 * e no Caderno aberto, onde cada tipo mostra quantos conteúdos já tem. Só monta: a regra é
 * `receivedTypes`, de `js/study/notebook-types.js`.
 */

import { html } from '../core/dom.js';
import { lessonTypeName, receivedTypes } from '../study/notebook-types.js';

/** Textos (traduzidos pelo catálogo, nos 8 idiomas). */
export const RECEIVED_TYPES_TEXTS = Object.freeze({
  recebe: 'Este Caderno recebe:',
  todos: 'todos os tipos',
  nenhum: 'nenhum ainda',
});

/** Ícones dos tipos de Idiomas, os mesmos dos cartões da tela Idiomas. */
const TYPE_ICONS = Object.freeze({
  palavras: '📖',
  frases: '💬',
  texto: '🎧',
  traduzido: '🔁',
});

/**
 * @param {object} notebook o Caderno, ou só `{tipo}` ao criar
 * @param {{counts?: boolean}} [options] `counts`: quantos conteúdos de cada tipo
 */
export function receivedTypesHtml(notebook, { counts = false } = {}) {
  const t = RECEIVED_TYPES_TEXTS;
  const { todos: all, tipos: types } = receivedTypes(notebook);
  return html`<div class="received-types" data-received-types>
    <span class="text-soft">${t.recebe}</span>
    ${all ? html`<span>${t.todos}</span>` : ''}
    ${
      types.length
        ? html`<ul class="received-types__list">
            ${types.map(
              ({ tipo: type, total }) => html`<li
                class="received-types__type${counts && !total ? ' received-types__type--none' : ''}"
                data-received-type="${type}"
              >
                ${TYPE_ICONS[type] ? html`<span aria-hidden="true">${TYPE_ICONS[type]}</span>` : ''}
                <span>${lessonTypeName(type, 'pt-BR')}</span>
                ${counts ? html`<strong>${total || t.nenhum}</strong>` : ''}
              </li>`
            )}
          </ul>`
        : ''
    }
  </div>`;
}
