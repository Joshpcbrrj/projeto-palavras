/**
 * Leitura de um arquivo de fora do app para o visualizador (Prompt 5): o arquivo é lido uma vez, e
 * dela saem as partes e o material de sempre para o estudo. Um arquivo do app (o pacote num TXT,
 * um formato antigo, um `.shn` com outro nome) não entra no visualizador.
 */

import { readFileText } from '../core/dom.js';
import { ORIGINS, parseText, subtitleMaterial } from '../files/importer.js';
import { isShnFile } from '../files/shn-importer.js';
import { PART_KINDS, documentText, fileParts, viewerFormat } from '../study/file-parts.js';

/**
 * @param {File} file
 * @returns {Promise<{name: string, format: string, doc: object, material: object}|null>} null se
 *   o arquivo é do app ou de um formato que outro leitor abre
 * @throws {Error} arquivo sem texto ou legenda sem tempos, com a mensagem dos importadores
 */
export async function readExternalFile(file) {
  const format = viewerFormat(file);
  if (!format || (await isShnFile(file))) return null;
  const content = await readFileText(file);
  const doc = fileParts(format, content);
  const material =
    doc.kind === PART_KINDS.CUE
      ? subtitleMaterial(documentText(doc), file.name)
      : parseText(content, file.name);
  return material.origin === ORIGINS.FREE_TEXT ? { name: file.name, format, doc, material } : null;
}
