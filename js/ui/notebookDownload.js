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
    ? html`<button type="button" class="btn btn--primario btn--pequeno" data-baixar="zip">
        📦 Baixar tudo (ZIP)
      </button>`
    : html`<p class="campo__ajuda">Escolha pelo menos um formato do Caderno.</p>`;
  return html`${zip}
    ${buttonsForOption(choice).map(
      (file) =>
        html`<button
          type="button"
          class="btn btn--secundario btn--pequeno"
          data-baixar="${file}"
        >
          ${BUTTON_LABELS[file]}
        </button>`
    )}`;
}

/**
 * Painel de download de um Caderno aberto.
 * @param {string|number} chave identifica o painel (nomes dos campos e `data-download-caderno`)
 * @param {{jeito: string, formatos: string[]}} [escolha]
 * @param {{avisoCopiaQuebrada?: boolean}} [opcoes] repete, antes dos botões, o aviso de
 *   que a cópia do JSON foi quebrada na última vez (Prompt 11); `aberto` já mostra o painel
 *   aberto (versão nova para download, Prompt 12)
 */
export function notebookDownloadHtml(
  key,
  choice = DEFAULT_CHOICE,
  { avisoCopiaQuebrada: brokenCopyNotice = false, openEntry = false } = {}
) {
  const option = `jeito-${key}`;
  const marked = (value) => (choice.option === value ? html`checked` : '');
  const format = (value) => (choice.formats.includes(value) ? html`checked` : '');
  return html`<details
    class="caderno-download"
    data-download-caderno="${key}"
    ${openEntry ? html`open` : ''}
  >
    <summary>⬇ Baixar arquivos do Caderno</summary>
    <fieldset class="caderno-download__grupo">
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
    <fieldset class="caderno-download__grupo">
      <legend>Formatos do Caderno</legend>
      <label
        ><input type="checkbox" value="${NOTEBOOK_FORMATS.PDF}" data-formato ${format(NOTEBOOK_FORMATS.PDF)} />
        PDF</label
      >
      <label
        ><input type="checkbox" value="${NOTEBOOK_FORMATS.EPUB}" data-formato ${format(NOTEBOOK_FORMATS.EPUB)} />
        EPUB</label
      >
    </fieldset>
    ${
      brokenCopyNotice
        ? html`<p class="caderno-aviso" data-aviso-copia-quebrada role="note">
            ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}
          </p>`
        : ''
    }
    <p class="caderno-aviso" data-aviso-separados ${needsSeparateFilesNotice(choice.option) ? '' : html`hidden`}>
      ${NOTEBOOK_FILE_TEXTS.separados}
    </p>
    <div class="acoes" data-botoes-download>${downloadButtonsHtml(choice)}</div>
    <p class="campo__ajuda" data-status-download aria-live="polite"></p>
  </details>`;
}

/** Lê a escolha atual de um painel. */
export function readChoice(dashboard) {
  const option =
    dashboard.querySelector('input[type="radio"]:checked')?.value || DEFAULT_CHOICE.option;
  const formats = [...dashboard.querySelectorAll('input[data-formato]:checked')].map(
    (e) => e.value
  );
  return { option, formats };
}

/** Atualiza o aviso e os botões depois de uma mudança na escolha. */
export function updateDownloadPanel(dashboard) {
  const choice = readChoice(dashboard);
  dashboard.querySelector('[data-aviso-separados]').hidden = !needsSeparateFilesNotice(
    choice.option
  );
  render(dashboard.querySelector('[data-botoes-download]'), downloadButtonsHtml(choice));
  return choice;
}

/**
 * Gera e baixa o que o botão pede, com os botões desativados durante a geração.
 * @param {HTMLElement} painel
 * @param {HTMLButtonElement} botao com `data-baixar` (`zip`, `json`, `pdf` ou `epub`)
 * @param {object} caderno
 * @param {object} [opcoes] repassadas a `downloadNotebookZip` ou `downloadNotebookFile`
 *   (`hoje`, `idiomaInterface`, `evento`, carregadores e `baixar`)
 * @returns {Promise<object|null>} resultado do download, ou null se falhar
 */
export async function downloadFromPanel(dashboard, button, notebook, options = {}) {
  const choice = readChoice(dashboard);
  const status = dashboard.querySelector('[data-status-download]');
  const buttons = [...dashboard.querySelectorAll('[data-baixar]')];
  buttons.forEach((b) => (b.disabled = true));
  status.textContent = 'Gerando arquivos…';
  try {
    const result =
      button.dataset.baixar === 'zip'
        ? await downloadNotebookZip(notebook, choice, options)
        : await downloadNotebookFile(notebook, button.dataset.baixar, {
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
