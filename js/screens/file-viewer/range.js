/** "Intervalo…" do visualizador de arquivos: as duas pontas, por número ou pelo tempo da fala. */

import { html } from '../../core/dom.js';
import { PART_KINDS, parseRange } from '../../study/file-parts.js';
import { FILE_VIEWER_TEXTS, viewerText } from '../../study/file-viewer-texts.js';
import { openDialog } from '../../ui/dialog.js';

const t = FILE_VIEWER_TEXTS;
const HELP = Object.freeze({
  [PART_KINDS.CUE]: t.rangeHelpCues,
  [PART_KINDS.PAGE]: t.rangeHelpPages,
});

/**
 * Pede o intervalo.
 * @param {{kind: string, parts: object[]}} doc
 * @param {string} language
 * @returns {Promise<Set<number>|null>} os índices, ou null se a pessoa desistir
 */
export async function chooseRange(doc, language) {
  const text = (key, values) => viewerText(key, language, values);
  let range = null;
  const field = (id, label) => html`<label class="field" for="${id}">
    <span class="field__label">${text(label)}</span>
    <input class="input" id="${id}" autocomplete="off" aria-describedby="rangeError" />
  </label>`;
  await openDialog({
    titulo: text(t.rangeTitle),
    message: text(HELP[doc.kind] ?? t.rangeHelp),
    body: html`<form data-i18n-ignore novalidate>
      <div class="grid-2 grid-2--compact">
        ${field('rangeFrom', t.from)} ${field('rangeTo', t.to)}
      </div>
      <p class="field__help" id="rangeError" role="alert"></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${text(t.cancel)}</button>
        <button type="submit" class="btn btn--primary">${text(t.apply)}</button>
      </div>
    </form>`,
    bind: (dialog, close) => {
      dialog.querySelector('form').addEventListener('submit', (event) => {
        event.preventDefault();
        const [from, to] = dialog.querySelectorAll('input');
        range = parseRange(from.value, to.value, doc);
        if (range) {
          close();
          return;
        }
        dialog.querySelector('#rangeError').textContent = text(t.rangeError, {
          total: String(doc.parts.length),
        });
        from.focus();
      });
    },
  }).closed;
  return range;
}
