/**
 * Abre um `.shn` escolhido pela pessoa (Prompt 4c, parte 2a) e devolve a mesma entrada que o
 * JSON do Caderno. A leitura e as recusas ficam em `js/files/shn.js`; nada é devolvido pela
 * metade.
 */

import { readFileBytes } from '../core/dom.js';
import { SHN_KINDS, SHN_MIMETYPE, checkShnFileSize } from '../contracts/shn.js';
import { getFflate } from './compression.js';
import { NOTEBOOK_FILES, ORIGINS, createMaterial, extension, notebookEntry } from './importer.js';
import { SHN_HEADER_SIZE, hasShnMimetype, readShn } from './shn.js';

/**
 * Um `.shn`, pela extensão ou pelo tipo. Alguns seletores do celular trocam o nome do arquivo:
 * nesse caso, valem os primeiros bytes.
 * @param {File} file
 */
export async function isShnFile(file) {
  if (extension(file.name) === 'shn' || file.type === SHN_MIMETYPE) return true;
  return hasShnMimetype(new Uint8Array(await readFileBytes(file.slice(0, SHN_HEADER_SIZE))));
}

/**
 * Lê o Caderno ou o conteúdo avulso. O tamanho é conferido antes de o arquivo ir para a memória.
 * @param {File} file
 * @param {{loadZip?: Function}} [options] injetável para testes
 * @returns {Promise<object[]>} uma entrada de Caderno ou um material
 * @throws {import('../contracts/shn.js').ShnError}
 */
export async function readShnFile(file, { loadZip = getFflate } = {}) {
  checkShnFileSize(file.size);
  const [zip, buffer] = await Promise.all([loadZip(), readFileBytes(file)]);
  const result = await readShn(new Uint8Array(buffer), zip);
  if (result.tipo === SHN_KINDS.NOTEBOOK) {
    return [notebookEntry(result.caderno, file.name, { arquivo: NOTEBOOK_FILES.SHN })];
  }
  return [createMaterial(result.conteudo, { fileName: file.name, origin: ORIGINS.PACKAGE })];
}
