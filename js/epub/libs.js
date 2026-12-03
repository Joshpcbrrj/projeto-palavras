/**
 * Carrega a biblioteca de ZIP do EPUB (fflate) somente quando necessário,
 * tanto para gerar quanto para abrir arquivos EPUB.
 */

import { CDN } from '../config.js';

export const ERRO_BIBLIOTECA_EPUB =
  'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.';

let fflatePromessa;

/**
 * @param {(url: string) => Promise<object>} [importar] injetável para testes
 * @returns {Promise<{zipSync: Function, unzipSync: Function}>}
 */
export async function obterFflate(importar = (url) => import(/* @vite-ignore */ url)) {
  fflatePromessa ??= importar(CDN.fflate).then((modulo) => {
    if (typeof modulo?.zipSync !== 'function' || typeof modulo?.unzipSync !== 'function') {
      throw new Error(ERRO_BIBLIOTECA_EPUB);
    }
    return modulo;
  });
  try {
    return await fflatePromessa;
  } catch (erro) {
    fflatePromessa = undefined;
    throw new Error(ERRO_BIBLIOTECA_EPUB, { cause: erro });
  }
}
