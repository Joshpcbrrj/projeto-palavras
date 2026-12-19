/**
 * Painel "Baixar arquivos do Caderno" (fase P10, Decisões 11 e 34, Prompt 21). Uma ação
 * principal, "Salvar meu Caderno", que baixa o JSON; a "Versão para ler ou imprimir", com o
 * PDF e o EPUB leves; e, recolhidos em "Mais opções", o Caderno completo (PDF ou EPUB com a
 * cópia do JSON embutida, com o aviso da Decisão 11) e "Baixar tudo (ZIP)", com o JSON e os
 * dois leves. A lógica fica em `js/services/notebook-files.js`; este módulo só desenha e liga.
 * Todos os fluxos que baixam o Caderno (criar, converter, acrescentar, editar e o card dos
 * Cadernos abertos; a revisão do Prompt 22) usam este mesmo painel.
 */

import { html } from '../core/dom.js';
import {
  JSON_FILE,
  NOTEBOOK_FORMATS,
  SAVE_OPTIONS,
  zipMissingNotice,
  downloadNotebookFile,
  downloadNotebookZip,
} from '../services/notebook-files.js';
import { NOTEBOOK_FILE_TEXTS } from '../study/notebook-content.js';
import { NOTEBOOK_MESSAGES } from '../study/notebook.js';
import { toast } from './toast.js';

/** O ZIP de "Baixar tudo": o JSON e o PDF e o EPUB leves, com o mesmo nome-base. */
export const ZIP_CHOICE = Object.freeze({
  option: SAVE_OPTIONS.SEPARATE,
  formats: Object.freeze([NOTEBOOK_FORMATS.PDF, NOTEBOOK_FORMATS.EPUB]),
});

export const DOWNLOAD_PANEL_TEXTS = Object.freeze({
  titulo: 'Baixar arquivos do Caderno',
  salvar: 'Salvar meu Caderno',
  salvarHelp: 'Este arquivo é o seu Caderno. Guarde-o para continuar depois.',
  ler: 'Versão para ler ou imprimir',
  pdf: 'Baixar PDF',
  epub: 'Baixar EPUB',
  mais: 'Mais opções',
  completo: 'Caderno completo',
  pdfCompleto: 'PDF completo',
  epubCompleto: 'EPUB completo',
  zip: 'Baixar tudo (ZIP)',
  zipHelp: 'O JSON, o PDF e o EPUB leves num arquivo só.',
  gerando: 'Gerando arquivos…',
});

const button = (file, label, { option, primary = false } = {}) =>
  html`<button
    type="button"
    class="btn ${primary ? 'btn--primary' : 'btn--secondary btn--small'}"
    data-download="${file}"
    ${option ? html`data-option="${option}"` : ''}
  >
    ${label}
  </button>`;

/**
 * Painel de download de um Caderno.
 * @param {string|number} key identifica o painel (`data-notebook-download`)
 * @param {{avisoCopiaQuebrada?: boolean, openEntry?: boolean}} [options] `avisoCopiaQuebrada`
 *   repete, antes dos botões, o aviso de que a cópia do JSON foi quebrada na última vez
 *   (Prompt 11); `openEntry` já mostra o painel aberto (versão nova para download, Prompt 12)
 */
export function notebookDownloadHtml(
  key,
  { avisoCopiaQuebrada: brokenCopyNotice = false, openEntry = false } = {}
) {
  const t = DOWNLOAD_PANEL_TEXTS;
  const full = SAVE_OPTIONS.NOTEBOOK_ONLY;
  return html`<details
    class="notebook-download"
    data-notebook-download="${key}"
    ${openEntry ? html`open` : ''}
  >
    <summary>⬇ ${t.titulo}</summary>
    ${
      brokenCopyNotice
        ? html`<p class="notebook-notice" data-broken-copy-notice role="note">
            ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}
          </p>`
        : ''
    }
    <div class="notebook-download__main" data-download-main>
      ${button(JSON_FILE, html`💾 ${t.salvar}`, { primary: true })}
      <p class="field__help">${t.salvarHelp}</p>
    </div>
    <div class="notebook-download__section" role="group" aria-labelledby="download-read-${key}">
      <p class="notebook-download__label" id="download-read-${key}">${t.ler}</p>
      <div class="actions" data-download-read>
        ${button(NOTEBOOK_FORMATS.PDF, html`⬇ ${t.pdf}`)}
        ${button(NOTEBOOK_FORMATS.EPUB, html`⬇ ${t.epub}`)}
      </div>
    </div>
    <details class="notebook-download__more" data-download-more>
      <summary>${t.mais}</summary>
      <div class="notebook-download__section" role="group" aria-labelledby="download-full-${key}">
        <p class="notebook-download__label" id="download-full-${key}">${t.completo}</p>
        <p class="notebook-notice" data-separate-notice>${NOTEBOOK_FILE_TEXTS.separados}</p>
        <div class="actions" data-download-full>
          ${button(NOTEBOOK_FORMATS.PDF, html`⬇ ${t.pdfCompleto}`, { option: full })}
          ${button(NOTEBOOK_FORMATS.EPUB, html`⬇ ${t.epubCompleto}`, { option: full })}
        </div>
      </div>
      <div class="notebook-download__section">
        <div class="actions">${button('zip', html`📦 ${t.zip}`)}</div>
        <p class="field__help">${t.zipHelp}</p>
      </div>
    </details>
    <p class="field__help" data-download-status aria-live="polite"></p>
  </details>`;
}

/**
 * Gera e baixa o que o botão pede, com os botões desativados durante a geração. O botão diz
 * o arquivo (`data-download`: `zip`, `json`, `pdf` ou `epub`) e, no Caderno completo, o jeito
 * de guardar (`data-option`); sem ele, o PDF e o EPUB saem leves.
 * @param {HTMLElement} dashboard
 * @param {HTMLButtonElement} target botão com `data-download`
 * @param {object} notebook
 * @param {object} [options] repassadas a `downloadNotebookZip` ou `downloadNotebookFile`
 *   (`hoje`, `idiomaInterface`, `evento`, carregadores e `baixar`)
 * @param {() => boolean} [isCurrent] indica se a tela ainda pode receber avisos
 * @returns {Promise<object|null>} resultado do download, ou null se falhar
 */
export async function downloadFromPanel(
  dashboard,
  target,
  notebook,
  options = {},
  isCurrent = () => true
) {
  const status = dashboard.querySelector('[data-download-status]');
  const buttons = [...dashboard.querySelectorAll('[data-download]')];
  buttons.forEach((b) => (b.disabled = true));
  status.textContent = DOWNLOAD_PANEL_TEXTS.gerando;
  try {
    const result =
      target.dataset.download === 'zip'
        ? await downloadNotebookZip(notebook, ZIP_CHOICE, options)
        : await downloadNotebookFile(notebook, target.dataset.download, {
            ...options,
            option: target.dataset.option || SAVE_OPTIONS.SEPARATE,
          });
    if (!isCurrent()) return null;
    result.notices.forEach((notice) => toast.aviso(notice));
    toast.sucesso(`Arquivo baixado: ${result.nome}`);
    // ZIP parcial (P7): os formatos que falharam ficaram de fora, e o app diz quais.
    for (const { arquivo: file, erro: error } of result.missing || []) {
      console.error(error);
      toast.erro(zipMissingNotice(file));
    }
    return result;
  } catch (error) {
    if (!isCurrent()) return null;
    console.error(error);
    toast.erro(error.message || 'Não foi possível baixar os arquivos do Caderno.');
    return null;
  } finally {
    status.textContent = '';
    buttons.forEach((b) => (b.disabled = false));
  }
}
