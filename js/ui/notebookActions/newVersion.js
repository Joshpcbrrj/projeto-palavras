/**
 * Versão nova do Caderno para download (P5g): o status, o aviso de revisões pendentes, os itens
 * repetidos, as lições e o painel de download.
 */

import { html } from '../../core/dom.js';
import { notebookForDownload } from '../../services/notebook-files.js';
import { translate } from '../../services/i18n.js';
import { pendingBrokenCopyNotice } from '../../study/notebook.js';
import { newVersionState } from '../../study/notebook-material.js';
import { downloadFromPanel, keepsNotebook, notebookDownloadHtml } from '../notebookDownload.js';
import { openDialog } from '../dialog.js';
import { CREATE_NOTEBOOK_TEXTS, baseName, currentLanguage } from './common.js';
import { goToLesson, lessonListHtml } from './lessonList.js';

/**
 * Aviso da lição nova ao incrementar (P5f): "N palavras desta lição já foram estudadas em
 * outras lições", com cada item e a lição dele. A lição entra inteira.
 */
function repeatedSummaryHtml(summary) {
  if (!summary) return '';
  const language = currentLanguage();
  return html`<div class="notebook-notice notebook-repeated-summary" data-repeated-notice role="note">
    <p><span aria-hidden="true">↺</span> ${summary.aviso}</p>
    <ul data-i18n-ignore>
      ${summary.itens.map(
        ({ item, origem }) => html`<li>
          <span class="notebook-repeated__item">${item}</span> ·
          ${translate(`Conteúdo ${origem.numero}`, language)}
        </li>`
      )}
    </ul>
  </div>`;
}

/**
 * Versão nova do Caderno para download (P5g): status do caderno, o aviso de revisões
 * pendentes (quando há lições atrasadas ou para hoje), o painel de download (Prompts 10 e 21), aberto,
 * e as lições, recolhidas (Prompt 6). O painel tem "Salvar meu Caderno" (o JSON) como ação principal. Todos os arquivos usam o mesmo momento
 * (nome-base) e a mesma versão (`notebookForDownload`, que consome o aviso da cópia
 * quebrada uma vez). O PDF e o EPUB levam o `evento`: a lição nova (padrão) ou a lição
 * editada (Prompt 13).
 * @param {object} notebook Caderno novo (criado, com a lição nova ou com a lição editada)
 * @param {{hoje?: Date, evento?: string, version?: object, downloadOptions?: object,
 *   onSaved?: (result: object) => void}} [options] `version`, o Caderno que vai para os arquivos, quando
 *   já foi preparado (um Caderno aberto);
 *   `downloadOptions` vai para `downloadFromPanel` (carregadores e `baixar`, injetáveis para
 *   testes); `onSaved` é chamada depois de baixar um arquivo que guarda o Caderno
 */
export function showNewVersion(
  notebook,
  {
    hoje: today = new Date(),
    evento: event,
    version = notebookForDownload(notebook),
    downloadOptions = {},
    onSaved,
  } = {}
) {
  const t = CREATE_NOTEBOOK_TEXTS;
  const state = newVersionState(notebook, { hoje: today, ...(event ? { evento: event } : {}) });
  return openDialog({
    wide: true,
    titulo: t.pronto,
    body: html`<div data-new-version>
        <p class="field__help">
          <strong data-i18n-ignore>${notebook.titulo}</strong> · <span>${t.versao}</span>:
          ${version.versaoConteudo} · <span>${t.idioma}</span>:
          <span>${baseName(notebook.idioma)}</span>
        </p>
        <p class="field__help" data-new-status>
          <strong>${t.status}</strong>: <span>${state.status}</span>
        </p>
        ${
          state.aviso
            ? html`<p class="notebook-notice" data-pending-notice role="note">⚠️ ${state.aviso}</p>`
            : ''
        }
        ${repeatedSummaryHtml(state.repetidas)}
        ${notebookDownloadHtml('novo', notebook, {
          avisoCopiaQuebrada: pendingBrokenCopyNotice(notebook),
          openEntry: true,
        })}
        <details class="more-options more-options--dialog" data-version-contents>
          <summary class="more-options__title">
            <span><span>${t.licoes}</span> (${notebook.sessoes.length})</span>
          </summary>
          ${lessonListHtml(notebook)}
        </details>
      </div>
      <div class="dialog__actions">
        <button type="button" class="btn btn--secondary" data-close>${t.fechar}</button>
      </div>`,
    bind(dialog) {
      dialog.querySelector('[data-lesson-list]').addEventListener('click', (e) => {
        const link = e.target.closest('[data-goto-lesson]');
        if (link) goToLesson(link);
      });
      const dashboard = dialog.querySelector('[data-notebook-download]');
      dashboard.addEventListener('click', (e) => {
        const button = e.target.closest('[data-download]');
        if (!button) return;
        downloadFromPanel(dashboard, button, version, {
          hoje: today,
          idiomaInterface: currentLanguage(),
          evento: state.evento,
          ...downloadOptions,
        }).then((saved) => {
          if (saved && keepsNotebook(button)) onSaved?.(saved);
        });
      });
    },
  });
}
