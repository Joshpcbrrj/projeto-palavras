/**
 * "Incrementar ao Caderno" (P5c): a situação do envio do Caderno (também no Gerenciar), "Refazer
 * o JSON a partir das lições" (Prompt 11) e o diálogo que acrescenta o material como lição nova.
 */

import { html, render } from '../../core/dom.js';
import {
  UPLOAD_STATES,
  UPLOAD_MESSAGES,
  readUploadedNotebook,
  uploadState,
} from '../../services/uploaded-notebook.js';
import {
  RECOVERY_TEXTS,
  formatText,
  rebuildNotebookJson,
} from '../../services/notebook-recovery.js';
import { translate } from '../../services/i18n.js';
import { notebookEntry } from '../../files/importer.js';
import { NOTEBOOK_MESSAGES, pendingBrokenCopyNotice } from '../../study/notebook.js';
import { appendLessonFromMaterial } from '../../study/notebook-material.js';
import { emptyOpenNotebooksState, registerOpenNotebook } from '../../study/open-notebooks.js';
import { NOTEBOOK_ACCEPT } from '../../study/notebook-file-types.js';
import { downloadBaseName, openedFileName } from '../../study/notebook-name.js';
import { notebookType } from '../../study/notebook-types.js';
import { needsMixed, turnMixed } from '../../study/notebook-type-change.js';
import { lessonDetailsEditor } from '../lessonDetailsForm.js';
import { openDialog, confirmDialog } from '../dialog.js';
import { NO_CHANGE, askTurnMixed } from '../restrictedType.js';
import { toast } from '../toast.js';
import {
  CREATE_NOTEBOOK_TEXTS,
  baseName,
  chosenVariant,
  currentLanguage,
  showNotebookError,
  variantSelectHtml,
} from './common.js';
import { showNewVersion } from './newVersion.js';

/**
 * Texto da situação do envio de um Caderno: no diálogo de incrementar e no Gerenciar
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
 * Refaz o JSON a partir das lições do Caderno leve ou quebrado enviado (Prompt 11), com a
 * confirmação que mostra o resumo e as perdas, como a tela Revisar.
 * @param {object} light o Caderno enviado sem a cópia do JSON
 * @param {Date} today a data da janela, a mesma das outras operações dela
 * @param {HTMLElement} button botão da operação ainda ativa
 * @returns {Promise<object|null>} a entrada do Caderno refeito, ou null
 */
export async function rebuildUploadedJson(light, today, button) {
  const language = currentLanguage();
  let result;
  try {
    result = await rebuildNotebookJson(light.originalFile, {
      brokenCopy: light.arquivo === 'quebrado',
      idioma: language,
      hoje: today,
    });
  } catch (error) {
    console.error(error);
    if (button.isConnected) toast.erro(error.message);
    return null;
  }
  if (!button.isConnected) return null;
  const { caderno: notebook, losses, summary } = result;
  const ok = await confirmDialog({
    titulo: RECOVERY_TEXTS.titulo,
    message: formatText(RECOVERY_TEXTS.summary, summary, language),
    details: html`<div data-i18n-ignore data-recovery-losses>
      <p>${translate(RECOVERY_TEXTS.losses, language)}</p>
      <ul>
        ${losses.map((loss) => html`<li>${loss}</li>`)}
      </ul>
    </div>`,
    confirmDialog: RECOVERY_TEXTS.confirmDialog,
  });
  if (!ok || !button.isConnected) return null;
  toast.sucesso(RECOVERY_TEXTS.sucesso);
  return notebookEntry(notebook, `${light.fileName.replace(/\.[^.]+$/, '')}.json`);
}

/**
 * Diálogo "Incrementar ao Caderno" (P5c): a pessoa envia o JSON, o PDF ou o EPUB do
 * Caderno, escolhe a variante da lição e acrescenta o material atual como lição nova. O
 * arquivo é validado antes de qualquer alteração e nunca é alterado.
 * @param {object} material campos de `createPackage`
 * @param {object} [options]
 * @param {() => Date} [options.hoje]
 * @param {object} [options.leitores] `readPdf` e `readEpub`, injetáveis para testes
 * @returns {Promise<object|null>} o Caderno com a lição nova, ou null se cancelado
 */
export function openAppendLesson(material, { hoje: today = () => new Date(), readers = {} } = {}) {
  const t = CREATE_NOTEBOOK_TEXTS;
  let state = emptyOpenNotebooksState();
  let errors = [];
  let result = null;
  const { closed } = openDialog({
    wide: true,
    titulo: t.appendTitle,
    body: html`<label class="field">
        <span class="field__label">${t.upload}</span>
        <input
          class="input"
          type="file"
          id="uploadedNotebook"
          accept="${NOTEBOOK_ACCEPT}"
          multiple
        />
        <span class="field__help">${t.uploadHelp}</span>
      </label>
      <div data-upload-state aria-live="polite">
        ${uploadStateHtml(uploadState(state), errors)}
      </div>
      ${variantSelectHtml(material)}
      <div data-lesson-details-host></div>
      <p class="notebook-notice" data-notebook-status data-i18n-ignore role="alert"></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-close>${t.cancel}</button>
        <button type="button" class="btn btn--primary" data-append-lesson disabled>
          ${t.confirmAppend}
        </button>
      </div>`,
    bind(dialog, close) {
      const input = dialog.querySelector('#uploadedNotebook');
      const area = dialog.querySelector('[data-upload-state]');
      const button = dialog.querySelector('[data-append-lesson]');
      const host = dialog.querySelector('[data-lesson-details-host]');
      // Tipo, campos e etiquetas da lição nova (E03 2/2): dependem do tipo do Caderno enviado.
      let details = null;
      let detailsFor = null;
      const update = () => {
        const upload = uploadState(state);
        render(area, uploadStateHtml(upload, errors));
        const ready = upload.state === UPLOAD_STATES.READY;
        button.disabled = !ready;
        const notebook = ready ? upload.openEntry.caderno : null;
        if (notebook !== detailsFor) {
          detailsFor = notebook;
          render(host, '');
          details = notebook
            ? lessonDetailsEditor(host, {
                notebookType: notebookType(notebook),
                mode: material.tipo,
                notebook,
              })
            : null;
        }
        return upload;
      };

      input.addEventListener('change', async () => {
        const files = Array.from(input.files || []);
        input.value = '';
        if (!files.length) return;
        area.textContent = translate(t.lendo, currentLanguage());
        button.disabled = true;
        ({ state, errors } = await readUploadedNotebook(files, { state, ...readers }));
        update();
      });

      area.addEventListener('click', async (e) => {
        if (e.target.closest('[data-choose-json]')) {
          input.click();
          return;
        }
        const rebuild = e.target.closest('[data-rebuild-json]');
        if (!rebuild) return;
        const upload = uploadState(state);
        rebuild.disabled = true;
        const rebuilt = await rebuildUploadedJson(upload.leve, today(), rebuild);
        rebuild.disabled = false;
        if (!rebuilt) return;
        state = registerOpenNotebook(state, rebuilt);
        errors = [];
        update();
      });

      button.addEventListener('click', async () => {
        const upload = uploadState(state);
        if (upload.state !== UPLOAD_STATES.READY) return;
        const notebook = upload.openEntry.caderno;
        let lesson;
        try {
          lesson = details.read();
        } catch (error) {
          showNotebookError(dialog, error);
          return;
        }
        // Tipo de lição que o Caderno não aceita: o aviso e "Tornar Misto" (E12).
        const answer = needsMixed(notebook, lesson.tipo)
          ? await askTurnMixed(notebookType(notebook), lesson.tipo)
          : NO_CHANGE;
        if (!answer) return;
        const moment = today();
        try {
          result = appendLessonFromMaterial(
            answer.turnMixed ? turnMixed(notebook) : notebook,
            material,
            {
              variante: chosenVariant(dialog, material),
              hoje: moment,
              licao: lesson,
            }
          );
        } catch (error) {
          showNotebookError(dialog, error);
          return;
        }
        close();
        toast.sucesso(t.lessonAdded);
        // A versão nova sai com o nome do arquivo enviado (E10).
        const openedName = openedFileName(upload.openEntry);
        showNewVersion(result, {
          hoje: moment,
          downloadOptions: { nomeBase: downloadBaseName(result, { openedName }) },
        });
      });
    },
  });
  return closed.then(() => result);
}
