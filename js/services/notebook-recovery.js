/**
 * "Refazer o Caderno a partir dos conteúdos" (Prompt 11, Decisão 11): escolhe o leitor pelo
 * formato do arquivo do Caderno e carrega a biblioteca dele só quando a pessoa pede.
 * Tudo acontece no navegador: o arquivo não sai do aparelho.
 */

import { readFileBytes } from '../core/dom.js';
import { recoverNotebookFromEpub } from '../epub/notebook-recovery.js';
import { getFflate } from '../files/compression.js';
import { recoverNotebookFromPdf } from '../pdf/notebook-recovery.js';
import { getPdfJs } from '../pdf/libs.js';
import { UI_LANGUAGES } from '../config.js';
import { prepareLanguages, translate } from './i18n.js';

/** Textos da recuperação, em todas as telas que a oferecem. */
export const RECOVERY_TEXTS = Object.freeze({
  button: 'Refazer o Caderno a partir dos conteúdos',
  titulo: 'Refazer o Caderno?',
  summary:
    'Voltam {licoes} de {total} conteúdos, com {itens} itens e {dias} dias de estudo. O Caderno refeito é a versão {versao}, marcada como recuperada. Salve-o em .shn para guardar.',
  changed: 'Volta com diferença:',
  losses: 'Não volta:',
  confirmDialog: 'Refazer o Caderno',
  sucesso: 'Caderno refeito. Salve-o em .shn para guardar.',
  badge: 'Caderno refeito a partir das páginas',
  soNaVisita: 'Este Caderno existe só nesta página. Salve-o para guardar.',
});

/** Texto com os valores no lugar das chaves, já no idioma pedido. */
export function formatText(text, values, language) {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    translate(text, language)
  );
}

/**
 * Refaz o Caderno a partir do arquivo do Caderno (PDF ou EPUB).
 * @param {File|Blob & {name: string}} file
 * @param {object} [options]
 * @param {boolean} [options.copiaQuebrada] o arquivo tem a cópia do JSON quebrada
 * @param {string} [options.idioma] idioma da lista de perdas
 * @param {Date} [options.hoje]
 * @param {Function} [options.carregarPdfJs] injetável para testes
 * @param {Function} [options.carregarZip] injetável para testes
 * @returns {Promise<{caderno: object, losses: string[], changed: string[], cover: string,
 *   summary: object}>}
 * @throws {import('../study/notebook-recovery.js').RecoveryError}
 */
export async function rebuildNotebook(
  file,
  {
    brokenCopy = false,
    idioma: language,
    hoje: today = new Date(),
    loadPdfJs = getPdfJs,
    loadZip = getFflate,
  } = {}
) {
  // O arquivo pode ter sido gerado em qualquer idioma da interface: os rótulos de todos os
  // candidatos de `detectUiLanguage` precisam estar prontos antes da leitura (Decisão 92).
  const [buffer] = await Promise.all([
    readFileBytes(file),
    prepareLanguages(Object.keys(UI_LANGUAGES)),
  ]);
  const bytes = new Uint8Array(buffer);
  if (/\.epub$/i.test(file.name)) {
    const { unzipSync } = await loadZip();
    return recoverNotebookFromEpub(bytes, { unzipSync, hoje: today, brokenCopy, idioma: language });
  }
  const pdfjsLib = await loadPdfJs();
  return recoverNotebookFromPdf(bytes, { pdfjsLib, hoje: today, brokenCopy, idioma: language });
}
