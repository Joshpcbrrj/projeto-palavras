/**
 * Carrega a biblioteca de ZIP do EPUB (fflate) somente quando necessário: para gerar e
 * abrir arquivos EPUB, compactar a cópia do Caderno completo no PDF e montar o ZIP de
 * download do Caderno.
 */

import { CDN } from '../config.js';

export const ERRO_BIBLIOTECA_EPUB =
  'Não foi possível carregar a biblioteca de EPUB. Verifique sua conexão.';

let fflatePromessa;

/**
 * @param {(url: string) => Promise<object>} [importar] injetável para testes
 * @returns {Promise<{zipSync: Function, unzipSync: Function, deflateSync: Function, inflateSync: Function}>}
 */
export async function obterFflate(importar = (url) => import(/* @vite-ignore */ url)) {
  fflatePromessa ??= importar(CDN.fflate).then((modulo) => {
    const funcoes = ['zipSync', 'unzipSync', 'deflateSync', 'inflateSync'];
    if (funcoes.some((nome) => typeof modulo?.[nome] !== 'function')) {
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
