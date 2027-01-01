/**
 * O Caderno enviado, no "Adicionar ao caderno" do fim do estudo e no Gerenciar: a situação do envio
 * e "Refazer o Caderno a partir dos conteúdos" (Prompt 11).
 */

import { html } from '../../core/dom.js';
import { UPLOAD_STATES, UPLOAD_MESSAGES } from '../../services/uploaded-notebook.js';
import { RECOVERY_TEXTS, rebuildNotebook } from '../../services/notebook-recovery.js';
import { NOTEBOOK_FILES, notebookEntry } from '../../files/importer.js';
import { NOTEBOOK_MESSAGES, pendingBrokenCopyNotice } from '../../study/notebook.js';
import { rebuiltFileName } from '../../study/open-notebooks.js';
import { confirmRebuild, reactivateButton } from '../rebuildNotebook.js';
import { toast } from '../toast.js';
import { CREATE_NOTEBOOK_TEXTS, baseName, currentLanguage } from './common.js';

/**
 * Texto da situação do envio de um Caderno: no "Adicionar ao caderno" e no Gerenciar
 * Caderno (Prompt 25), que troca o texto de "nenhum arquivo enviado" (`withoutFile`).
 */
export function uploadStateHtml(upload, errors, { withoutFile } = {}) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const errorList = errors.length
    ? html`<ul class="notebook-notice" role="alert">
        ${errors.map((error) => html`<li>${error}</li>`)}
      </ul>`
    : '';
  if (upload.state === UPLOAD_STATES.READY) {
    const { caderno: notebook } = upload.openEntry;
    return html`${errorList}
      <p class="field__help" data-uploaded-notebook>
        <strong data-i18n-ignore>${notebook.titulo}</strong> ·
        <span>${t.licoes}</span>: ${notebook.sessoes.length} · <span>${t.versao}</span>:
        ${notebook.versaoConteudo} · <span>${t.idioma}</span>:
        <span>${baseName(notebook.idioma)}</span>
      </p>
      ${
        pendingBrokenCopyNotice(notebook)
          ? html`<p class="notebook-notice" role="note">⚠️ ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}</p>`
          : ''
      }
      ${upload.completo ? html`<p class="notebook-notice" data-full-notice role="note">${t.fullWithoutJson}</p>` : ''}`;
  }
  if (upload.state === UPLOAD_STATES.WAITING) {
    return html`${errorList}
      <p class="notebook-notice" data-waiting-json role="note">
        ${upload.quebrado ? NOTEBOOK_MESSAGES.brokenCopy : NOTEBOOK_MESSAGES.dependsOnJson}
      </p>
      <div class="actions">
        <button type="button" class="btn btn--secondary btn--small" data-choose-json>
          ${t.escolherJson}
        </button>
        <button type="button" class="btn btn--secondary btn--small" data-rebuild-json>
          ${RECOVERY_TEXTS.button}
        </button>
      </div>`;
  }
  if (upload.state === UPLOAD_STATES.MANY) {
    return html`${errorList}
      <p class="notebook-notice" role="alert">${UPLOAD_MESSAGES.varios}</p>`;
  }
  if (upload.state === UPLOAD_STATES.CONFLICT) {
    return html`${errorList}
      <p class="notebook-notice" role="alert" data-upload-conflict>
        ${UPLOAD_MESSAGES.conflito.replace('{n}', String(upload.versao))}
      </p>`;
  }
  return html`${errorList}
    <p class="field__help">${withoutFile || t.withoutFile}</p>`;
}

/**
 * Refaz o Caderno a partir dos conteúdos do Caderno leve ou quebrado enviado (Prompt 11), com a
 * confirmação que mostra o resumo e as perdas, como a tela Revisar.
 * @param {object} light o Caderno enviado sem a cópia do JSON
 * @param {Date} today a data da janela, a mesma das outras operações dela
 * @param {HTMLButtonElement} button botão da operação, desativado durante a leitura do arquivo
 * @returns {Promise<object|null>} a entrada do Caderno refeito, ou null
 */
export async function rebuildUploadedJson(light, today, button) {
  const language = currentLanguage();
  button.disabled = true;
  let result;
  try {
    result = await rebuildNotebook(light.originalFile, {
      brokenCopy: light.arquivo === 'quebrado',
      idioma: language,
      hoje: today,
    });
  } catch (error) {
    console.error(error);
    if (button.isConnected) toast.erro(error.message);
    return null;
  } finally {
    reactivateButton(button);
  }
  if (!button.isConnected) return null;
  const ok = await confirmRebuild(result, language);
  if (!ok || !button.isConnected) return null;
  toast.sucesso(RECOVERY_TEXTS.sucesso);
  return notebookEntry(result.caderno, rebuiltFileName(light.fileName), {
    arquivo: NOTEBOOK_FILES.SHN,
  });
}
