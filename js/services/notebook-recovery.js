/**
 * "Refazer o JSON a partir dos conteúdos" (Prompt 11, Decisão 11): escolhe o leitor pelo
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

/** Textos da recuperação na tela Revisar. */
export const RECOVERY_TEXTS = Object.freeze({
  button: 'Refazer o JSON a partir dos conteúdos',
  titulo: 'Refazer o JSON a partir dos conteúdos?',
  summary:
    'Foram recuperados {licoes} de {total} conteúdos, com {itens} itens e {dias} dias de estudo. A recuperação é parcial: o JSON refeito é uma nova versão do Caderno, marcada como recuperada.',
  losses: 'É possível recuperar o JSON a partir do Caderno, mas pode haver perda de:',
  confirmDialog: 'Refazer o JSON',
  sucesso: 'JSON refeito. Baixe o JSON novo e guarde-o junto com o Caderno.',
  badge: 'JSON refeito a partir dos conteúdos',
});

/** Texto com os valores no lugar das chaves, já no idioma pedido. */
export function formatText(text, values, language) {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    translate(text, language)
  );
}

/**
 * Refaz o JSON a partir do arquivo do Caderno (PDF ou EPUB).
 * @param {File|Blob & {name: string}} file
 * @param {object} [options]
 * @param {boolean} [options.copiaQuebrada] o arquivo tem a cópia do JSON quebrada
 * @param {string} [options.idioma] idioma da lista de perdas
 * @param {Date} [options.hoje]
 * @param {Function} [options.carregarPdfJs] injetável para testes
 * @param {Function} [options.carregarZip] injetável para testes
 * @returns {Promise<{caderno: object, perdas: string[], resumo: object}>}
 * @throws {import('../study/notebook-recovery.js').RecoveryError}
 */
export async function rebuildNotebookJson(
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
