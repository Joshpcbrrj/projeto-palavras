/**
 * Painel "Baixar arquivos do Caderno" (fase P10): escolha do jeito de guardar (JSON e Caderno
 * leve separados, recomendado, ou só o Caderno completo), dos formatos (PDF e EPUB), o aviso
 * quando a escolha é só o Caderno e as duas formas de baixar: tudo num ZIP ou um botão por
 * arquivo. A lógica fica em `js/services/caderno-arquivos.js`; este módulo só desenha e liga.
 * Os fluxos de criar, incrementar, revisar e gerenciar (Prompts 12, 13, 15, 18 e 19) usam o
 * mesmo painel.
 */

import { html, render } from '../core/dom.js';
import {
  ARQUIVO_JSON,
  FORMATOS_CADERNO,
  JEITOS_GUARDAR,
  arquivosDoJeito,
  avisoFaltouNoZip,
  baixarArquivoCaderno,
  baixarZipCaderno,
  botoesDoJeito,
  pedeAvisoSeparados,
} from '../services/caderno-arquivos.js';
import { TEXTOS_ARQUIVOS_CADERNO } from '../study/caderno-conteudo.js';
import { MENSAGENS_CADERNO } from '../study/caderno.js';
import { toast } from './toast.js';

export const ESCOLHA_PADRAO = Object.freeze({
  jeito: JEITOS_GUARDAR.SEPARADOS,
  formatos: [FORMATOS_CADERNO.PDF],
});

const ROTULOS_BOTOES = {
  [ARQUIVO_JSON]: '⬇ Baixar JSON',
  [FORMATOS_CADERNO.PDF]: '⬇ Baixar PDF',
  [FORMATOS_CADERNO.EPUB]: '⬇ Baixar EPUB',
};

/**
 * Botões de download da escolha atual: "Baixar tudo (ZIP)" e um por arquivo. O JSON puro
 * sempre tem botão próprio, também no "só o Caderno" (Decisão 21h).
 */
export function htmlBotoesDownload(escolha) {
  const zip = arquivosDoJeito(escolha).length
    ? html`<button type="button" class="btn btn--primario btn--pequeno" data-baixar="zip">
        📦 Baixar tudo (ZIP)
      </button>`
    : html`<p class="campo__ajuda">Escolha pelo menos um formato do Caderno.</p>`;
  return html`${zip}
    ${botoesDoJeito(escolha).map(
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
export function htmlDownloadCaderno(
  chave,
  escolha = ESCOLHA_PADRAO,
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
        ><input type="radio" name="${jeito}" value="${JEITOS_GUARDAR.SEPARADOS}" ${marcado(JEITOS_GUARDAR.SEPARADOS)} />
        JSON e Caderno leve, separados (recomendado)</label
      >
      <label
        ><input type="radio" name="${jeito}" value="${JEITOS_GUARDAR.SO_CADERNO}" ${marcado(JEITOS_GUARDAR.SO_CADERNO)} />
        Só o Caderno completo</label
      >
    </fieldset>
    <fieldset class="caderno-download__grupo">
      <legend>Formatos do Caderno</legend>
      <label
        ><input type="checkbox" value="${FORMATOS_CADERNO.PDF}" data-formato ${formato(FORMATOS_CADERNO.PDF)} />
        PDF</label
      >
      <label
        ><input type="checkbox" value="${FORMATOS_CADERNO.EPUB}" data-formato ${formato(FORMATOS_CADERNO.EPUB)} />
        EPUB</label
      >
    </fieldset>
    ${
      avisoCopiaQuebrada
        ? html`<p class="caderno-aviso" data-aviso-copia-quebrada role="note">
            ${MENSAGENS_CADERNO.avisoCopiaQuebrada}
          </p>`
        : ''
    }
    <p class="caderno-aviso" data-aviso-separados ${pedeAvisoSeparados(escolha.jeito) ? '' : html`hidden`}>
      ${TEXTOS_ARQUIVOS_CADERNO.separados}
    </p>
    <div class="acoes" data-botoes-download>${htmlBotoesDownload(escolha)}</div>
    <p class="campo__ajuda" data-status-download aria-live="polite"></p>
  </details>`;
}

/** Lê a escolha atual de um painel. */
export function lerEscolha(painel) {
  const jeito = painel.querySelector('input[type="radio"]:checked')?.value || ESCOLHA_PADRAO.jeito;
  const formatos = [...painel.querySelectorAll('input[data-formato]:checked')].map((e) => e.value);
  return { jeito, formatos };
}

/** Atualiza o aviso e os botões depois de uma mudança na escolha. */
export function atualizarPainelDownload(painel) {
  const escolha = lerEscolha(painel);
  painel.querySelector('[data-aviso-separados]').hidden = !pedeAvisoSeparados(escolha.jeito);
  render(painel.querySelector('[data-botoes-download]'), htmlBotoesDownload(escolha));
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
export async function baixarDoPainel(painel, botao, caderno, opcoes = {}) {
  const escolha = lerEscolha(painel);
  const status = painel.querySelector('[data-status-download]');
  const botoes = [...painel.querySelectorAll('[data-baixar]')];
  botoes.forEach((b) => (b.disabled = true));
  status.textContent = 'Gerando arquivos…';
  try {
    const resultado =
      botao.dataset.baixar === 'zip'
        ? await baixarZipCaderno(caderno, escolha, opcoes)
        : await baixarArquivoCaderno(caderno, botao.dataset.baixar, {
            ...opcoes,
            jeito: escolha.jeito,
          });
    resultado.avisos.forEach((aviso) => toast.aviso(aviso));
    toast.sucesso(`Arquivo baixado: ${resultado.nome}`);
    // ZIP parcial (P7): os formatos que falharam ficaram de fora, e o app diz quais.
    for (const { arquivo, erro } of resultado.faltaram || []) {
      console.error(erro);
      toast.erro(avisoFaltouNoZip(arquivo));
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
