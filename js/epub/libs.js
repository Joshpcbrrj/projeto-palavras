/**
 * Carrega a biblioteca de ZIP do EPUB (fflate) somente quando necessário: para gerar e
 * abrir arquivos EPUB, compactar a cópia do Caderno completo no PDF e montar o ZIP de
 * download do Caderno.
 */

import { CDN } from '../config.js';

export const EPUB_LIBRARY_ERROR =
  'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.';

let fflatePromise;

/**
 * @param {(url: string) => Promise<object>} [importFile] injetável para testes
 * @returns {Promise<{zipSync: Function, unzipSync: Function, deflateSync: Function, inflateSync: Function}>}
 */
export async function getFflate(importFile = (url) => import(/* @vite-ignore */ url)) {
  fflatePromise ??= importFile(CDN.fflate).then((moduleObj) => {
    const functionsList = ['zipSync', 'unzipSync', 'deflateSync', 'inflateSync'];
    if (functionsList.some((name) => typeof moduleObj?.[name] !== 'function')) {
      throw new Error(EPUB_LIBRARY_ERROR);
    }
    return moduleObj;
  });
  try {
    return await fflatePromise;
  } catch (error) {
    fflatePromise = undefined;
    throw new Error(EPUB_LIBRARY_ERROR, { cause: error });
  }
}
