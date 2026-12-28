/**
 * As bibliotecas da CDN e a cópia delas em `node_modules`.
 *
 * Os testes de ponta a ponta usam a cópia (`LIBRARY_FILES`), porque a proteção contra robôs
 * da CDN às vezes recusa as máquinas da CI. Esta conferência (`npm run cdn:check`) cobre o que
 * eles deixam de ver: cada URL do app responde, aceita outra origem (CORS) e entrega o mesmo
 * arquivo do pacote npm. Um bloqueio ou uma queda da CDN só avisa; um arquivo errado reprova.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CDN } from '../js/config.js';

/** URL da CDN → arquivo do pacote npm, com os mesmos bytes. */
export const LIBRARY_FILES = Object.freeze({
  [CDN.jsPDF]: 'jspdf/dist/jspdf.umd.min.js',
  [CDN.pdfjs]: 'pdfjs-dist/legacy/build/pdf.min.mjs',
  [CDN.pdfjsWorker]: 'pdfjs-dist/legacy/build/pdf.worker.min.mjs',
  [CDN.fflate]: 'fflate/esm/browser.js',
});

/** @param {string} url uma chave de `LIBRARY_FILES` */
export const readLibrary = (url) =>
  readFile(fileURLToPath(new URL(`../node_modules/${LIBRARY_FILES[url]}`, import.meta.url)));

/**
 * @param {string} url
 * @param {{ request?: typeof fetch, read?: (url: string) => Promise<Uint8Array> }} [deps]
 * @returns {Promise<{ url: string, state: 'ok' | 'unavailable' | 'wrong', message: string }>}
 */
export async function checkLibrary(url, { request = fetch, read = readLibrary } = {}) {
  const result = (state, message) => ({ url, state, message });
  let response;
  let body;
  try {
    response = await request(url, {
      headers: { Origin: 'https://joshpcbrrj.github.io' },
      signal: AbortSignal.timeout(20_000),
    });
    body = Buffer.from(await response.arrayBuffer());
  } catch (error) {
    return result('unavailable', `sem resposta: ${error.message}`);
  }
  if (response.headers.get('cf-mitigated') || response.status === 429 || response.status >= 500) {
    return result('unavailable', `a CDN recusou esta máquina ou está fora (${response.status})`);
  }
  if (!response.ok) return result('wrong', `a CDN respondeu ${response.status}`);
  if (response.headers.get('access-control-allow-origin') !== '*') {
    return result('wrong', 'falta o cabeçalho CORS: o navegador recusa o arquivo');
  }
  if (!body.equals(await read(url))) {
    return result('wrong', 'o arquivo é diferente do pacote npm da mesma versão');
  }
  return result('ok', 'igual ao pacote npm');
}

/** Confere todas e devolve o código de saída: 1 só quando um arquivo está errado. */
export async function checkLibraries({ log = console.log, ...deps } = {}) {
  const results = await Promise.all(
    Object.keys(LIBRARY_FILES).map((url) => checkLibrary(url, deps))
  );
  const labels = { ok: 'ok', unavailable: '::warning::não conferida', wrong: '::error::errada' };
  for (const { url, state, message } of results) log(`${labels[state]} ${url} — ${message}`);
  return results.some(({ state }) => state === 'wrong') ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await checkLibraries();
}
