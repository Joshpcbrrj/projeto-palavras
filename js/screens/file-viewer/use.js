/**
 * "Usar o trecho" do visualizador de arquivos (Prompt 5, parte 2): os destinos, a escolha do tipo e
 * a cópia. As regras ficam em `study/file-excerpt.js`.
 */

import { TYPES } from '../../config.js';
import { html } from '../../core/dom.js';
import { editorTypes } from '../../study/content-editor.js';
import { FILE_VIEWER_TEXTS, viewerText } from '../../study/file-viewer-texts.js';
import { lessonTypeName } from '../../study/notebook-types.js';
import { openDialog } from '../../ui/dialog.js';
import { toast } from '../../ui/toast.js';

const t = FILE_VIEWER_TEXTS;
const MODES = Object.freeze([
  [TYPES.TEXT, 'Texto', '🎧'],
  [TYPES.SENTENCES, 'Frases', '💬'],
  [TYPES.WORDS, 'Palavras', '📖'],
]);

/**
 * Os três destinos, com a sugestão marcada por texto, e não só pela cor.
 * @param {{type: string|null, reason?: string}} suggestion (`suggestDestination`)
 * @param {string} language
 */
export function destinationsHtml({ type, reason }, language) {
  const text = (key, values) => viewerText(key, language, values);
  const badge = html`<span class="badge badge--success" data-suggested>${text(t.suggested)}</span>`;
  const style = (suggested) => (suggested ? 'primary' : 'secondary');
  return html`<section class="file-use" aria-labelledby="fileStudyTitle">
      <h3 class="file-use__title" id="fileStudyTitle">${text(t.study)}</h3>
      ${type ? '' : badge}
      <div class="actions">
        ${MODES.map(
          ([mode, label, icon]) => html`<button
            type="button"
            class="btn btn--${style(!type && mode === TYPES.TEXT)}"
            data-study="${mode}"
          >
            <span aria-hidden="true">${icon}</span> ${text(label)}
          </button>`
        )}
      </div>
    </section>
    <section class="file-use" aria-labelledby="fileContentNewTitle">
      <h3 class="file-use__title" id="fileContentNewTitle">${text(t.newContent)}</h3>
      ${type ? badge : ''}
      <p class="field__help">${type ? text(t[reason]) : ''} ${text(t.newContentHelp)}</p>
      <div class="actions">
        ${
          type
            ? html`<button type="button" class="btn btn--primary" data-new-content="${type}">
                ${text(t.newContentOf, { tipo: lessonTypeName(type, language) })}
              </button>`
            : ''
        }
        <button type="button" class="btn btn--secondary" data-other-type>
          ${text(type ? t.otherType : t.chooseType)}
        </button>
      </div>
    </section>
    <section class="file-use" aria-labelledby="fileCopyTitle">
      <h3 class="file-use__title" id="fileCopyTitle">${text(t.copy)}</h3>
      <p class="field__help">${text(t.copyHelp)}</p>
      <div class="actions">
        <button type="button" class="btn btn--secondary" data-copy>
          <span aria-hidden="true">📋</span> ${text(t.copy)}
        </button>
      </div>
    </section>`;
}

/**
 * Pergunta o tipo do conteúdo.
 * @param {string|null} suggested o tipo já escolhido na lista
 * @returns {Promise<string|null>} null se a pessoa desistir
 */
export async function chooseContentType(suggested, language) {
  const text = (key) => viewerText(key, language);
  let chosen = null;
  await openDialog({
    titulo: text(t.typeTitle),
    message: text(t.newContentHelp),
    body: html`<form data-i18n-ignore>
      <label class="field" for="excerptType">
        <span class="field__label">${text(t.typeTitle)}</span>
        <select class="input" id="excerptType">
          ${editorTypes().map(
            (type) => html`<option value="${type}" ${type === suggested ? html`selected` : ''}>
              ${lessonTypeName(type, language)}
            </option>`
          )}
        </select>
      </label>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${text(t.cancel)}</button>
        <button type="submit" class="btn btn--primary">${text(t.openEditor)}</button>
      </div>
    </form>`,
    bind: (dialog, close) => {
      dialog.querySelector('form').addEventListener('submit', (event) => {
        event.preventDefault();
        chosen = dialog.querySelector('select').value;
        close();
      });
    },
  }).closed;
  return chosen;
}

/** Copia o trecho. Se o navegador recusar, mostra o texto já selecionado para copiar à mão. */
export async function copyExcerpt(excerpt, language) {
  const text = (key) => viewerText(key, language);
  try {
    await navigator.clipboard.writeText(excerpt);
    toast.sucesso(text(t.copied));
  } catch {
    await openDialog({
      titulo: text(t.copyRefused),
      message: text(t.copyManual),
      body: html`<div data-i18n-ignore>
        <textarea class="input input--area" rows="8" readonly aria-label="${text(t.copyText)}">
${excerpt}</textarea
        >
        <div class="dialog__actions">
          <button type="button" class="btn btn--primary" data-close>${text(t.close)}</button>
        </div>
      </div>`,
      focus: 'textarea',
      bind: (dialog) => dialog.querySelector('textarea').select(),
    }).closed;
  }
}
