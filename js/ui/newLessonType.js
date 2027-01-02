/**
 * "Novo conteúdo" no card dos Cadernos abertos (Prompt 3, parte 1c; D3 da Decisão 85): antes de
 * escrever, a escolha do tipo, entre os que o Caderno aceita. Os tipos do editor geral abrem o
 * editor, com este Caderno já escolhido em "Adicionar ao caderno"; os de Idiomas (Palavras,
 * Frases e Texto), o diálogo de sempre; os outros tipos pedem "Tornar Misto" ao adicionar. No Caderno
 * de Idiomas, os quatro tipos dele vêm juntos, num grupo só (Decisão 125). Só
 * monta e liga: os tipos vêm de `newLessonTypes` (`js/study/content-edit.js`).
 */

import { html } from '../core/dom.js';
import { lessonTypeName, perLessonLanguage } from '../study/notebook-types.js';
import { openDialog } from './dialog.js';
import { RESTRICTED_TYPE_TEXTS } from './restrictedType.js';
import { WRITTEN_LESSON_TEXTS } from './writtenLesson.js';

/** Textos do diálogo (traduzidos pelo catálogo, nos 8 idiomas). */
export const NEW_LESSON_TYPE_TEXTS = Object.freeze({
  pergunta: 'Que tipo de conteúdo?',
  editor: 'No editor',
  idiomas: 'Idiomas',
  sugerido: 'Sugerido para este Caderno',
  continuar: 'Continuar',
  cancelar: 'Cancelar',
});

/** Um grupo de tipos, com a primeira opção do primeiro grupo já marcada. */
function groupHtml(legend, types, { checkedFirst = false, suggested = [] } = {}) {
  if (!types.length) return '';
  const t = NEW_LESSON_TYPE_TEXTS;
  return html`<fieldset class="new-lesson-type__group">
    <legend class="field__label">${legend}</legend>
    ${types.map(
      (type, index) => html`<label class="new-lesson-type__option">
        <input
          type="radio"
          name="newLessonType"
          value="${type}"
          ${checkedFirst && index === 0 ? html`checked` : ''}
        />
        <span>
          <span>${lessonTypeName(type, 'pt-BR')}</span>
          ${
            suggested.includes(type)
              ? html`<small class="text-soft text-small" data-suggested-type>${t.sugerido}</small>`
              : ''
          }
        </span>
      </label>`
    )}
  </fieldset>`;
}

/**
 * Abre a escolha do tipo do "Novo conteúdo".
 * @param {object} notebook o Caderno aberto
 * @param {{editor: string[], idiomas: string[], outros: string[]}} types `newLessonTypes`
 * @param {string[]} [suggested] os tipos sugeridos pelo tipo do Caderno
 * @returns {Promise<string|null>} o tipo escolhido, ou null se cancelado
 */
export function chooseNewLessonType(notebook, types, suggested = []) {
  const t = NEW_LESSON_TYPE_TEXTS;
  let chosen = null;
  const { closed } = openDialog({
    titulo: WRITTEN_LESSON_TEXTS.novaLicaoTitulo,
    body: html`<p class="field__help">
        <strong data-i18n-ignore>${notebook.titulo}</strong> · <span>${t.pergunta}</span>
      </p>
      <div class="new-lesson-type" data-new-lesson-types>
        ${
          perLessonLanguage(notebook)
            ? html`${groupHtml(t.editor, types.editor, { checkedFirst: true, suggested })}
              ${groupHtml(t.idiomas, types.idiomas)}`
            : groupHtml(t.idiomas, [...types.idiomas, ...types.editor], { checkedFirst: true })
        }
        ${groupHtml(RESTRICTED_TYPE_TEXTS.outrosTipos, types.outros)}
      </div>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${t.cancelar}</button>
        <button type="button" class="btn btn--primary" data-choose-type>${t.continuar}</button>
      </div>`,
    focus: 'input[name="newLessonType"]:checked',
    bind(dialog, close) {
      dialog.querySelector('[data-choose-type]').addEventListener('click', () => {
        chosen = dialog.querySelector('input[name="newLessonType"]:checked').value;
        close();
      });
    },
  });
  return closed.then(() => chosen);
}
