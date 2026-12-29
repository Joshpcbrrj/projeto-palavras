/**
 * Painel "Baixar arquivos do Caderno" (fase P10, Decisões 11 e 34, Prompt 21). Uma ação
 * principal, "Salvar meu Caderno", que baixa o `.shn` (Prompt 4c, Decisão 110), com o JSON logo
 * abaixo; a "Versão para ler ou imprimir", com o PDF e o EPUB leves; "Baixar tudo (ZIP)", com o
 * `.shn` e os dois leves; o resumo do que vai em cada arquivo; e, recolhido em "Mais opções", o
 * Caderno completo (PDF ou EPUB com a cópia do JSON embutida, com o aviso da Decisão 11). A lógica fica em `js/services/notebook-files.js`; este módulo só desenha e liga.
 * Todos os fluxos que baixam o Caderno (criar, converter, acrescentar, editar e o card dos
 * Cadernos abertos; a revisão do Prompt 22) usam este mesmo painel.
 */

import { html, nextPaint } from '../core/dom.js';
import {
  JSON_FILE,
  NOTEBOOK_FORMATS,
  SHN_FILE,
  SAVE_OPTIONS,
  zipMissingNotice,
  downloadNotebookFile,
  downloadNotebookZip,
} from '../services/notebook-files.js';
import { EXPORT_SUMMARY_TEXTS, exportSummary } from '../study/export-summary.js';
import { NOTEBOOK_FILE_TEXTS } from '../study/notebook-content.js';
import { keepsNotebookFile } from '../study/notebook-file-types.js';
import { NOTEBOOK_MESSAGES } from '../study/notebook.js';
import { SAVE_CONTEXTS, SAVE_STATES, SAVE_STATUS_TEXTS, saveStatus } from '../study/save-status.js';
import { saveStatusHtml, showSaveStatus } from './saveStatus.js';
import { toast } from './toast.js';

/** O ZIP de "Baixar tudo": o `.shn` e o PDF e o EPUB leves, com o mesmo nome-base. */
export const ZIP_CHOICE = Object.freeze({
  option: SAVE_OPTIONS.SEPARATE,
  formats: Object.freeze([NOTEBOOK_FORMATS.PDF, NOTEBOOK_FORMATS.EPUB]),
});

export const DOWNLOAD_PANEL_TEXTS = Object.freeze({
  titulo: 'Baixar arquivos do Caderno',
  salvar: 'Salvar meu Caderno',
  salvarHelp:
    'Guarda os textos, as imagens e o progresso num arquivo só. Guarde-o para continuar depois.',
  json: 'Salvar em JSON',
  jsonHelp: 'Arquivo de texto, sem compactação. De imagem, guarda só a capa.',
  ler: 'Versão para ler ou imprimir',
  pdf: 'Baixar PDF',
  epub: 'Baixar EPUB',
  mais: 'Mais opções',
  completo: 'Caderno completo',
  pdfCompleto: 'PDF completo',
  epubCompleto: 'EPUB completo',
  zip: 'Baixar tudo (ZIP)',
  zipHelp: 'O .shn, o PDF e o EPUB num arquivo só.',
});

/** O arquivo do botão guarda o Caderno editável (o `.shn`, sozinho ou no ZIP, ou o JSON). */
export const keepsNotebook = (button) => keepsNotebookFile(button.dataset.download);

/** "Arquivo gerado" ou, para o `.shn`, o JSON e o ZIP, "Caderno gerado" (Estabilização 11). */
export const generatedStatus = (button, nome) =>
  saveStatus(SAVE_STATES.GENERATED, {
    nome,
    context: keepsNotebook(button) ? SAVE_CONTEXTS.NOTEBOOK : SAVE_CONTEXTS.EDITOR,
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
 * Tabela do resumo de exportação (12.4). O Gerenciar a redesenha a cada alteração.
 * @param {object} notebook
 */
export function exportSummaryHtml(notebook) {
  const t = EXPORT_SUMMARY_TEXTS;
  return html`<table>
      <thead>
        <tr>
          <th scope="col">${t.coluna}</th>
          <th scope="col" data-i18n-ignore>.shn</th>
          <th scope="col" data-i18n-ignore>JSON</th>
          <th scope="col">${t.ler}</th>
        </tr>
      </thead>
      <tbody>
        ${exportSummary(notebook).map(
          ({ label, count, cells }) =>
            html`<tr>
              <th scope="row">
                <span>${label}</span>${
                  count === undefined ? '' : html` <span data-i18n-ignore>(${count})</span>`
                }
              </th>
              ${Object.values(cells).map((cell) => html`<td>${cell}</td>`)}
            </tr>`
        )}
      </tbody>
    </table>
    <p class="field__help">${t.marcador}</p>`;
}

/**
 * Painel de download de um Caderno.
 * @param {string|number} key identifica o painel (`data-notebook-download`)
 * @param {object} notebook o Caderno do resumo de exportação
 * @param {{avisoCopiaQuebrada?: boolean, openEntry?: boolean, status?: object|null}} [options]
 *   `avisoCopiaQuebrada` repete, antes dos botões, o aviso de que a cópia do JSON foi quebrada
 *   na última vez (Prompt 11); `openEntry` já mostra o painel aberto (versão nova para download,
 *   Prompt 12); `status`, o estado inicial da linha de salvamento (`saveStatus`, Estabilização 11)
 */
export function notebookDownloadHtml(
  key,
  notebook,
  { avisoCopiaQuebrada: brokenCopyNotice = false, openEntry = false, status = null } = {}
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
      ${button(SHN_FILE, html`<span>💾 ${t.salvar}</span> <span data-i18n-ignore>(.shn)</span>`, {
        primary: true,
      })}
      <p class="field__help">${t.salvarHelp}</p>
      ${button(JSON_FILE, html`⬇ ${t.json}`)}
      <p class="field__help">${t.jsonHelp}</p>
    </div>
    <div class="notebook-download__section" role="group" aria-labelledby="download-read-${key}">
      <p class="notebook-download__label" id="download-read-${key}">${t.ler}</p>
      <div class="actions" data-download-read>
        ${button(NOTEBOOK_FORMATS.PDF, html`⬇ ${t.pdf}`)}
        ${button(NOTEBOOK_FORMATS.EPUB, html`⬇ ${t.epub}`)}
      </div>
    </div>
    <div class="notebook-download__section">
      <div class="actions">${button('zip', html`📦 ${t.zip}`)}</div>
      <p class="field__help">${t.zipHelp}</p>
    </div>
    <details class="notebook-download__more" data-export-summary>
      <summary>${EXPORT_SUMMARY_TEXTS.titulo}</summary>
      <div class="notebook-download__summary" data-export-summary-table>
        ${exportSummaryHtml(notebook)}
      </div>
    </details>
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
    </details>
    <div data-download-status>${saveStatusHtml(status)}</div>
  </details>`;
}

/**
 * Gera e baixa o que o botão pede, com os botões desativados durante a geração. O botão diz
 * o arquivo (`data-download`: `zip`, `shn`, `json`, `pdf` ou `epub`) e, no Caderno completo, o jeito
 * de guardar (`data-option`); sem ele, o PDF e o EPUB saem leves.
 * @param {HTMLElement} dashboard
 * @param {HTMLButtonElement} target botão com `data-download`
 * @param {object} notebook
 * @param {object} [options] repassadas a `downloadNotebookZip` ou `downloadNotebookFile`
 *   (`hoje`, `idiomaInterface`, `evento`, carregadores e `baixar`)
 * @param {() => boolean} [isCurrent] indica se a tela ainda pode receber avisos
 * @returns {Promise<object|null>} resultado do download, ou null se falhar
 *
 * A linha de estado (Estabilização 11) mostra "Preparando o arquivo…" e, no fim, o arquivo
 * gerado; na falha, volta vazia. Quem acompanha uma pendência (o card e o Gerenciar) redesenha
 * a linha depois, com `showSaveStatus`.
 */
export async function downloadFromPanel(
  dashboard,
  target,
  notebook,
  options = {},
  isCurrent = () => true
) {
  const status = dashboard.querySelector('[data-save-status]');
  const buttons = [...dashboard.querySelectorAll('[data-download]')];
  buttons.forEach((b) => (b.disabled = true));
  showSaveStatus(status, saveStatus(SAVE_STATES.PREPARING, { context: SAVE_CONTEXTS.NOTEBOOK }));
  try {
    await nextPaint();
    const result =
      target.dataset.download === 'zip'
        ? await downloadNotebookZip(notebook, ZIP_CHOICE, options)
        : await downloadNotebookFile(notebook, target.dataset.download, {
            ...options,
            option: target.dataset.option || SAVE_OPTIONS.SEPARATE,
          });
    if (!isCurrent()) {
      showSaveStatus(status, null);
      return null;
    }
    result.notices.forEach((notice) => toast.aviso(notice));
    // O navegador recebeu o pedido de download; o app não sabe se o aparelho gravou o arquivo.
    showSaveStatus(status, generatedStatus(target, result.nome));
    toast.sucesso(SAVE_STATUS_TEXTS.avisoGerado.replace('{nome}', () => result.nome));
    // ZIP parcial (P7): os formatos que falharam ficaram de fora, e o app diz quais.
    for (const { arquivo: file, erro: error } of result.missing || []) {
      console.error(error);
      toast.erro(zipMissingNotice(file));
    }
    return result;
  } catch (error) {
    showSaveStatus(status, null);
    if (!isCurrent()) return null;
    console.error(error);
    toast.erro(error.message || 'Não foi possível baixar os arquivos do Caderno.');
    return null;
  } finally {
    buttons.forEach((b) => (b.disabled = false));
  }
}
