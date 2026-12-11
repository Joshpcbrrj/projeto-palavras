/**
 * Painel "Baixar arquivos do Caderno" (fase P10): escolha do jeito de guardar (JSON e Caderno
 * leve separados, recomendado, ou só o Caderno completo), dos formatos (PDF e EPUB), o aviso
 * quando a escolha é só o Caderno e as duas formas de baixar: tudo num ZIP ou um botão por
 * arquivo. A lógica fica em `js/services/notebook-files.js`; este módulo só desenha e liga.
 * Os fluxos de criar, incrementar, revisar e gerenciar (Prompts 12, 13, 15, 18 e 19) usam o
 * mesmo painel.
 */

import { html, render } from '../core/dom.js';
import {
  JSON_FILE,
  NOTEBOOK_FORMATS,
  SAVE_OPTIONS,
  filesForOption,
  zipMissingNotice,
  downloadNotebookFile,
  downloadNotebookZip,
  buttonsForOption,
  needsSeparateFilesNotice,
} from '../services/notebook-files.js';
import { NOTEBOOK_FILE_TEXTS } from '../study/notebook-content.js';
import { NOTEBOOK_MESSAGES } from '../study/notebook.js';
import { toast } from './toast.js';

export const DEFAULT_CHOICE = Object.freeze({
  option: SAVE_OPTIONS.SEPARATE,
  formats: [NOTEBOOK_FORMATS.PDF],
});

const BUTTON_LABELS = {
  [JSON_FILE]: '⬇ Baixar JSON',
  [NOTEBOOK_FORMATS.PDF]: '⬇ Baixar PDF',
  [NOTEBOOK_FORMATS.EPUB]: '⬇ Baixar EPUB',
};

/**
 * Botões de download da escolha atual: "Baixar tudo (ZIP)" e um por arquivo. O JSON puro
 * sempre tem botão próprio, também no "só o Caderno" (Decisão 21h).
 */
export function downloadButtonsHtml(choice) {
  const zip = filesForOption(choice).length
    ? html`<button type="button" class="btn btn--primary btn--small" data-download="zip">
        📦 Baixar tudo (ZIP)
      </button>`
    : html`<p class="field__help">Escolha pelo menos um formato do Caderno.</p>`;
  return html`${zip}
    ${buttonsForOption(choice).map(
      (file) =>
        html`<button
          type="button"
          class="btn btn--secondary btn--small"
          data-download="${file}"
        >
          ${BUTTON_LABELS[file]}
        </button>`
    )}`;
}

/**
 * Painel de download de um Caderno aberto.
 * @param {string|number} key identifica o painel (nomes dos campos e `data-download-caderno`)
 * @param {{jeito: string, formatos: string[]}} [choice]
 * @param {{avisoCopiaQuebrada?: boolean}} [options] repete, antes dos botões, o aviso de
 *   que a cópia do JSON foi quebrada na última vez (Prompt 11); `aberto` já mostra o painel
 *   aberto (versão nova para download, Prompt 12)
 */
export function notebookDownloadHtml(
  key,
  choice = DEFAULT_CHOICE,
  { avisoCopiaQuebrada: brokenCopyNotice = false, openEntry = false } = {}
) {
  const option = `save-option-${key}`;
  const marked = (value) => (choice.option === value ? html`checked` : '');
  const format = (value) => (choice.formats.includes(value) ? html`checked` : '');
  return html`<details
    class="notebook-download"
    data-notebook-download="${key}"
    ${openEntry ? html`open` : ''}
  >
    <summary>⬇ Baixar arquivos do Caderno</summary>
    <fieldset class="notebook-download__group">
      <legend>Como guardar</legend>
      <label
        ><input type="radio" name="${option}" value="${SAVE_OPTIONS.SEPARATE}" ${marked(SAVE_OPTIONS.SEPARATE)} />
        JSON e Caderno leve, separados (recomendado)</label
      >
      <label
        ><input type="radio" name="${option}" value="${SAVE_OPTIONS.NOTEBOOK_ONLY}" ${marked(SAVE_OPTIONS.NOTEBOOK_ONLY)} />
        Só o Caderno completo</label
      >
    </fieldset>
    <fieldset class="notebook-download__group">
      <legend>Formatos do Caderno</legend>
      <label
        ><input type="checkbox" value="${NOTEBOOK_FORMATS.PDF}" data-format ${format(NOTEBOOK_FORMATS.PDF)} />
        PDF</label
      >
      <label
        ><input type="checkbox" value="${NOTEBOOK_FORMATS.EPUB}" data-format ${format(NOTEBOOK_FORMATS.EPUB)} />
        EPUB</label
      >
    </fieldset>
    ${
      brokenCopyNotice
        ? html`<p class="notebook-notice" data-broken-copy-notice role="note">
            ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}
          </p>`
        : ''
    }
    <p class="notebook-notice" data-separate-notice ${needsSeparateFilesNotice(choice.option) ? '' : html`hidden`}>
      ${NOTEBOOK_FILE_TEXTS.separados}
    </p>
    <div class="actions" data-download-buttons>${downloadButtonsHtml(choice)}</div>
    <p class="field__help" data-download-status aria-live="polite"></p>
  </details>`;
}

/** Lê a escolha atual de um painel. */
export function readChoice(dashboard) {
  const option =
    dashboard.querySelector('input[type="radio"]:checked')?.value || DEFAULT_CHOICE.option;
  const formats = [...dashboard.querySelectorAll('input[data-format]:checked')].map((e) => e.value);
  return { option, formats };
}

/** Atualiza o aviso e os botões depois de uma mudança na escolha. */
export function updateDownloadPanel(dashboard) {
  const choice = readChoice(dashboard);
  dashboard.querySelector('[data-separate-notice]').hidden = !needsSeparateFilesNotice(
    choice.option
  );
  render(dashboard.querySelector('[data-download-buttons]'), downloadButtonsHtml(choice));
  return choice;
}

/**
 * Gera e baixa o que o botão pede, com os botões desativados durante a geração.
 * @param {HTMLElement} dashboard
 * @param {HTMLButtonElement} button com `data-baixar` (`zip`, `json`, `pdf` ou `epub`)
 * @param {object} notebook
 * @param {object} [options] repassadas a `downloadNotebookZip` ou `downloadNotebookFile`
 *   (`hoje`, `idiomaInterface`, `evento`, carregadores e `baixar`)
 * @returns {Promise<object|null>} resultado do download, ou null se falhar
 */
export async function downloadFromPanel(dashboard, button, notebook, options = {}) {
  const choice = readChoice(dashboard);
  const status = dashboard.querySelector('[data-download-status]');
  const buttons = [...dashboard.querySelectorAll('[data-download]')];
  buttons.forEach((b) => (b.disabled = true));
  status.textContent = 'Gerando arquivos…';
  try {
    const result =
      button.dataset.download === 'zip'
        ? await downloadNotebookZip(notebook, choice, options)
        : await downloadNotebookFile(notebook, button.dataset.download, {
            ...options,
            option: choice.option,
          });
    result.notices.forEach((notice) => toast.aviso(notice));
    toast.sucesso(`Arquivo baixado: ${result.nome}`);
    // ZIP parcial (P7): os formatos que falharam ficaram de fora, e o app diz quais.
    for (const { arquivo: file, erro: error } of result.missing || []) {
      console.error(error);
      toast.erro(zipMissingNotice(file));
    }
    return result;
  } catch (error) {
    console.error(error);
    toast.erro(error.message || 'Não foi possível baixar os arquivos do Caderno.');
    return null;
  } finally {
    status.textContent = '';
    buttons.forEach((b) => (b.disabled = false));
  }
}
