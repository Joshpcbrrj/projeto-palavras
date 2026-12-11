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
  jeito: SAVE_OPTIONS.SEPARADOS,
  formatos: [NOTEBOOK_FORMATS.PDF],
});

const ROTULOS_BOTOES = {
  [JSON_FILE]: '⬇ Baixar JSON',
  [NOTEBOOK_FORMATS.PDF]: '⬇ Baixar PDF',
  [NOTEBOOK_FORMATS.EPUB]: '⬇ Baixar EPUB',
};

/**
 * Botões de download da escolha atual: "Baixar tudo (ZIP)" e um por arquivo. O JSON puro
 * sempre tem botão próprio, também no "só o Caderno" (Decisão 21h).
 */
export function downloadButtonsHtml(escolha) {
  const zip = filesForOption(escolha).length
    ? html`<button type="button" class="btn btn--primario btn--pequeno" data-baixar="zip">
        📦 Baixar tudo (ZIP)
      </button>`
    : html`<p class="campo__ajuda">Escolha pelo menos um formato do Caderno.</p>`;
  return html`${zip}
    ${buttonsForOption(escolha).map(
      (arquivo) =>
        html`<button
          type="button"
          class="btn btn--secundario btn--pequeno"
          data-baixar="${arquivo}"
        >
          ${ROTULOS_BOTOES[arquivo]}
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
  chave,
  escolha = DEFAULT_CHOICE,
  { avisoCopiaQuebrada = false, aberto = false } = {}
) {
  const jeito = `jeito-${chave}`;
  const marcado = (valor) => (escolha.jeito === valor ? html`checked` : '');
  const formato = (valor) => (escolha.formatos.includes(valor) ? html`checked` : '');
  return html`<details
    class="caderno-download"
    data-download-caderno="${chave}"
    ${aberto ? html`open` : ''}
  >
    <summary>⬇ Baixar arquivos do Caderno</summary>
    <fieldset class="caderno-download__grupo">
      <legend>Como guardar</legend>
      <label
        ><input type="radio" name="${jeito}" value="${SAVE_OPTIONS.SEPARADOS}" ${marcado(SAVE_OPTIONS.SEPARADOS)} />
        JSON e Caderno leve, separados (recomendado)</label
      >
      <label
        ><input type="radio" name="${jeito}" value="${SAVE_OPTIONS.SO_CADERNO}" ${marcado(SAVE_OPTIONS.SO_CADERNO)} />
        Só o Caderno completo</label
      >
    </fieldset>
    <fieldset class="caderno-download__grupo">
      <legend>Formatos do Caderno</legend>
      <label
        ><input type="checkbox" value="${NOTEBOOK_FORMATS.PDF}" data-formato ${formato(NOTEBOOK_FORMATS.PDF)} />
        PDF</label
      >
      <label
        ><input type="checkbox" value="${NOTEBOOK_FORMATS.EPUB}" data-formato ${formato(NOTEBOOK_FORMATS.EPUB)} />
        EPUB</label
      >
    </fieldset>
    ${
      avisoCopiaQuebrada
        ? html`<p class="caderno-aviso" data-aviso-copia-quebrada role="note">
            ${NOTEBOOK_MESSAGES.avisoCopiaQuebrada}
          </p>`
        : ''
    }
    <p class="caderno-aviso" data-aviso-separados ${needsSeparateFilesNotice(escolha.jeito) ? '' : html`hidden`}>
      ${NOTEBOOK_FILE_TEXTS.separados}
    </p>
    <div class="acoes" data-botoes-download>${downloadButtonsHtml(escolha)}</div>
    <p class="campo__ajuda" data-status-download aria-live="polite"></p>
  </details>`;
}

/** Lê a escolha atual de um painel. */
export function readChoice(painel) {
  const jeito = painel.querySelector('input[type="radio"]:checked')?.value || DEFAULT_CHOICE.jeito;
  const formatos = [...painel.querySelectorAll('input[data-formato]:checked')].map((e) => e.value);
  return { jeito, formatos };
}

/** Atualiza o aviso e os botões depois de uma mudança na escolha. */
export function updateDownloadPanel(painel) {
  const escolha = readChoice(painel);
  painel.querySelector('[data-aviso-separados]').hidden = !needsSeparateFilesNotice(escolha.jeito);
  render(painel.querySelector('[data-botoes-download]'), downloadButtonsHtml(escolha));
  return escolha;
}

/**
 * Gera e baixa o que o botão pede, com os botões desativados durante a geração.
 * @param {HTMLElement} painel
 * @param {HTMLButtonElement} botao com `data-baixar` (`zip`, `json`, `pdf` ou `epub`)
 * @param {object} caderno
 * @param {object} [opcoes] repassadas a `baixarZipCaderno` ou `baixarArquivoCaderno`
 *   (`hoje`, `idiomaInterface`, `evento`, carregadores e `baixar`)
 * @returns {Promise<object|null>} resultado do download, ou null se falhar
 */
export async function downloadFromPanel(painel, botao, caderno, opcoes = {}) {
  const escolha = readChoice(painel);
  const status = painel.querySelector('[data-status-download]');
  const botoes = [...painel.querySelectorAll('[data-baixar]')];
  botoes.forEach((b) => (b.disabled = true));
  status.textContent = 'Gerando arquivos…';
  try {
    const resultado =
      botao.dataset.baixar === 'zip'
        ? await downloadNotebookZip(caderno, escolha, opcoes)
        : await downloadNotebookFile(caderno, botao.dataset.baixar, {
            ...opcoes,
            jeito: escolha.jeito,
          });
    resultado.avisos.forEach((aviso) => toast.aviso(aviso));
    toast.sucesso(`Arquivo baixado: ${resultado.nome}`);
    // ZIP parcial (P7): os formatos que falharam ficaram de fora, e o app diz quais.
    for (const { arquivo, erro } of resultado.faltaram || []) {
      console.error(erro);
      toast.erro(zipMissingNotice(arquivo));
    }
    return resultado;
  } catch (erro) {
    console.error(erro);
    toast.erro(erro.message || 'Não foi possível baixar os arquivos do Caderno.');
    return null;
  } finally {
    status.textContent = '';
    botoes.forEach((b) => (b.disabled = false));
  }
}
