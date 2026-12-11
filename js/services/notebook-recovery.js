/**
 * "Refazer o JSON a partir das lições" (Prompt 11, Decisão 11): escolhe o leitor pelo
 * formato do arquivo do Caderno e carrega a biblioteca dele só quando a pessoa pede.
 * Tudo acontece no navegador: o arquivo não sai do aparelho.
 */

import { readFileBytes } from '../core/dom.js';
import { recoverNotebookFromEpub } from '../epub/notebook-recovery.js';
import { getFflate } from '../epub/libs.js';
import { recoverNotebookFromPdf } from '../pdf/notebook-recovery.js';
import { getPdfJs } from '../pdf/libs.js';
import { translate } from './i18n.js';

/** Textos da recuperação na tela Revisar. */
export const RECOVERY_TEXTS = Object.freeze({
  botao: 'Refazer o JSON a partir das lições',
  titulo: 'Refazer o JSON a partir das lições?',
  resumo:
    'Foram recuperadas {licoes} de {total} lições, com {itens} itens e {dias} dias de estudo. A recuperação é parcial: o JSON refeito é uma nova versão do Caderno, marcada como recuperada.',
  perdas: 'É possível recuperar o JSON a partir do Caderno, mas pode haver perda de:',
  confirmar: 'Refazer o JSON',
  sucesso: 'JSON refeito. Baixe o JSON novo e guarde-o junto com o Caderno.',
  selo: 'JSON refeito a partir das lições',
});

/** Texto com os valores no lugar das chaves, já no idioma pedido. */
export function formatText(texto, valores, idioma) {
  return Object.entries(valores).reduce(
    (resultado, [chave, valor]) => resultado.replaceAll(`{${chave}}`, String(valor)),
    translate(texto, idioma)
  );
}

/**
 * Refaz o JSON a partir do arquivo do Caderno (PDF ou EPUB).
 * @param {File|Blob & {name: string}} arquivo
 * @param {object} [opcoes]
 * @param {boolean} [opcoes.copiaQuebrada] o arquivo tem a cópia do JSON quebrada
 * @param {string} [opcoes.idioma] idioma da lista de perdas
 * @param {Date} [opcoes.hoje]
 * @param {Function} [opcoes.carregarPdfJs] injetável para testes
 * @param {Function} [opcoes.carregarZip] injetável para testes
 * @returns {Promise<{caderno: object, perdas: string[], resumo: object}>}
 * @throws {import('../study/notebook-recovery.js').ErroRecuperacao}
 */
export async function rebuildNotebookJson(
  arquivo,
  {
    copiaQuebrada = false,
    idioma,
    hoje = new Date(),
    carregarPdfJs = getPdfJs,
    carregarZip = getFflate,
  } = {}
) {
  const bytes = new Uint8Array(await readFileBytes(arquivo));
  if (/\.epub$/i.test(arquivo.name)) {
    const { unzipSync } = await carregarZip();
    return recoverNotebookFromEpub(bytes, { unzipSync, hoje, copiaQuebrada, idioma });
  }
  const pdfjsLib = await carregarPdfJs();
  return recoverNotebookFromPdf(bytes, { pdfjsLib, hoje, copiaQuebrada, idioma });
}
