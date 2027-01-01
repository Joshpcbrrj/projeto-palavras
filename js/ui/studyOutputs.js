/**
 * "Guardar este estudo" (Prompt 6, Decisão 124d): as saídas do estudo de Palavras, Frases e Textos, na
 * mesma ordem. Primeiro o Caderno, depois os arquivos para baixar, com as opções deles recolhidas, e por
 * último o Marcador. Só monta: cada tela liga os próprios botões.
 */

import { html } from '../core/dom.js';
import { BOOKMARK_HELP } from '../study/progress.js';
import { moreOptionsHtml } from './moreOptions.js';
import { notebookButtonsHtml } from './notebookActions.js';

/** Textos fixos (traduzidos pelo catálogo, nos 8 idiomas). */
export const STUDY_OUTPUT_TEXTS = Object.freeze({
  titulo: 'Guardar este estudo',
  aviso: 'O progresso existe só nesta página. Guarde-o num Caderno ou num arquivo antes de sair.',
  revisao: 'Para os arquivos e o marcador.',
  caderno: 'Guardar no Caderno',
  levaItens:
    'Leva todos os itens deste estudo, com o progresso. A próxima revisão segue o modo do Caderno.',
  levaTexto: 'Leva o texto inteiro, com o progresso. A próxima revisão segue o modo do Caderno.',
  baixar: 'Baixar',
  opcoes: 'Opções dos arquivos',
  itens: 'itens',
  importantes: 'palavras importantes',
  traducao: 'tradução no final',
  sim: 'sim',
  nao: 'não',
  mp3: 'O MP3 usa a voz Kokoro em inglês e baixa um modelo de 90 a 330 MB na primeira utilização.',
  depois: 'Continuar depois',
});

/** As opções dos arquivos, recolhidas, com os valores atuais no resumo (`bindMoreOptions`). */
export const fileOptionsHtml = (body) => moreOptionsHtml(body, STUDY_OUTPUT_TEXTS.opcoes);

/**
 * O cartão com as saídas do estudo.
 * @param {object} options
 * @param {string} options.noticeId o aviso de que o progresso só existe na página
 * @param {boolean} [options.pending] se o aviso nasce à vista
 * @param {object} options.fields o título e a próxima revisão
 * @param {string} options.notebookHelp o que vai para o Caderno
 * @param {object} options.fileOptions as opções dos arquivos
 * @param {string} options.pdfId o `id` do botão do PDF
 * @param {boolean} [options.anki] se há itens para o Anki
 */
export function studyOutputsHtml({
  noticeId,
  pending = true,
  fields,
  notebookHelp,
  fileOptions,
  pdfId,
  anki = false,
}) {
  const t = STUDY_OUTPUT_TEXTS;
  return html`<section class="card" data-study-outputs aria-labelledby="studyOutputsTitle">
    <h2 class="section__title" id="studyOutputsTitle">${t.titulo}</h2>
    <p class="notebook-reminder" id="${noticeId}" role="status" ${pending ? '' : html`hidden`}>
      ${t.aviso}
    </p>
    <div class="grid-2 grid-2--compact outputs__fields">${fields}</div>
    <section class="outputs__group outputs__group--main" aria-labelledby="outputsNotebook">
      <h3 class="outputs__heading" id="outputsNotebook">${t.caderno}</h3>
      ${notebookButtonsHtml(notebookHelp)}
    </section>
    <section class="outputs__group" aria-labelledby="outputsDownload">
      <h3 class="outputs__heading" id="outputsDownload">${t.baixar}</h3>
      ${fileOptions}
      <div class="actions">
        <button type="button" class="btn btn--secondary btn--small" id="btnKit">
          📦 Kit (PDF + MP3)
        </button>
        <button type="button" class="btn btn--secondary btn--small" id="btnKitEpub">
          📦 Kit (EPUB + MP3)
        </button>
      </div>
      <div class="actions">
        <button type="button" class="btn btn--secondary btn--small" id="${pdfId}">
          ⬇ Baixar PDF
        </button>
        <button type="button" class="btn btn--secondary btn--small" id="btnExportEpub">
          ⬇ Baixar EPUB
        </button>
        <button type="button" class="btn btn--secondary btn--small" id="btnExportMp3">
          ⬇ Baixar MP3
        </button>
        ${
          anki
            ? html`<button type="button" class="btn btn--secondary btn--small" id="btnExportTsv">
                ⬇ Baixar TSV para Anki
              </button>`
            : ''
        }
      </div>
      <p class="field__help">${t.mp3}</p>
    </section>
    <section class="outputs__group" aria-labelledby="outputsLater">
      <h3 class="outputs__heading" id="outputsLater">${t.depois}</h3>
      <button
        type="button"
        class="btn btn--secondary"
        id="btnSaveProgress"
        aria-describedby="saveProgressHelp"
      >
        🔖 Salvar marcador
      </button>
      <p class="field__help" id="saveProgressHelp">${BOOKMARK_HELP}</p>
    </section>
  </section>`;
}
