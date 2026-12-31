/**
 * A confirmação do "Refazer o Caderno" (Prompt 11; Prompt 4c, parte 3), a mesma no card, ao
 * incrementar, no Gerenciar e no "Verificar arquivo": o que volta, o que volta com diferença e o
 * que não volta. As listas já chegam no idioma da interface.
 */

import { html } from '../core/dom.js';
import { translate } from '../services/i18n.js';
import { RECOVERY_TEXTS, formatText } from '../services/notebook-recovery.js';
import { confirmDialog } from './dialog.js';

const listHtml = (title, items) =>
  items.length
    ? html`<p><strong>${title}</strong></p>
        <ul>
          ${items.map((item) => html`<li>${item}</li>`)}
        </ul>`
    : '';

/**
 * Reativa o botão desativado durante a leitura do arquivo, antes da confirmação: desativar tira o
 * foco dele, e o diálogo não teria para onde voltar. Quem já foi para outro controle fica lá.
 * @param {HTMLButtonElement} button
 */
export function reactivateButton(button) {
  button.disabled = false;
  if (document.activeElement === document.body) button.focus();
}

/**
 * @param {{summary: object, losses: string[], changed: string[]}} result de `rebuildNotebook`
 * @param {string} language
 * @returns {Promise<boolean>}
 */
export function confirmRebuild({ summary, losses, changed }, language) {
  const t = (text) => translate(text, language);
  return confirmDialog({
    titulo: RECOVERY_TEXTS.titulo,
    message: formatText(RECOVERY_TEXTS.summary, summary, language),
    details: html`<div data-i18n-ignore data-recovery-losses>
      ${listHtml(t(RECOVERY_TEXTS.changed), changed)}
      ${listHtml(
        t(RECOVERY_TEXTS.losses),
        losses.filter((loss) => !changed.includes(loss))
      )}
    </div>`,
    confirmDialog: RECOVERY_TEXTS.confirmDialog,
  });
}
