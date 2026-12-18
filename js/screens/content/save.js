/**
 * "Salvar avulso" do editor geral (Prompt 3, 1b; Decisão 81a): baixa o pacote v3 do conteúdo em
 * JSON (o próprio pacote, D7), PDF ou EPUB (com o pacote embutido, como o material avulso de
 * sempre). Nada é guardado no navegador: o arquivo baixado é o único lugar do conteúdo.
 */

import { downloadFile } from '../../core/dom.js';
import { exportEpub } from '../../epub/exporter.js';
import { exportPdf } from '../../pdf/exporter.js';
import { SAVE_FORMATS, contentFileName } from '../../study/content-editor.js';

/** Baixadores de cada formato (injetáveis nos testes). */
export const SAVE_DEPS = Object.freeze({
  json: (pkg, fileName) =>
    downloadFile(
      new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json;charset=utf-8' }),
      fileName
    ),
  pdf: (pkg, fileName) => exportPdf(pkg, { fileName }),
  epub: (pkg, fileName) => exportEpub(pkg, { fileName }),
});

/**
 * Baixa o conteúdo no formato escolhido.
 * @param {string} format `SAVE_FORMATS`
 * @param {object} pkg o pacote (`contentPackage`)
 * @param {{hoje?: Date, deps?: object}} [options]
 * @returns {Promise<string>} o nome do arquivo
 */
export async function saveContent(
  format,
  pkg,
  { hoje: today = new Date(), deps = SAVE_DEPS } = {}
) {
  if (!Object.values(SAVE_FORMATS).includes(format)) throw new Error(`Formato: ${format}`);
  const fileName = contentFileName(pkg, format, today);
  await deps[format](pkg, fileName);
  return fileName;
}
