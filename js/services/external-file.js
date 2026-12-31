/**
 * Leitura de um arquivo de fora do app para o visualizador (Prompt 5): o arquivo é lido uma vez, e
 * dela saem as partes e o material de sempre para o estudo. Um arquivo do app (o pacote num TXT,
 * um formato antigo, um `.shn` com outro nome) não entra no visualizador.
 */

import { readFileBytes, readFileText } from '../core/dom.js';
import { openBook } from '../epub/book.js';
import { isAppEpub, readEpub } from '../epub/importer.js';
import { getFflate } from '../files/compression.js';
import { ORIGINS, parseText, subtitleMaterial } from '../files/importer.js';
import { isShnFile } from '../files/shn-importer.js';
import { isAppPdf, readPdf, stopIfAborted } from '../pdf/importer.js';
import { getPdfJs } from '../pdf/libs.js';
import { pdfBookmarks } from '../pdf/outline.js';
import { PART_KINDS, documentText, fileParts, viewerFormat } from '../study/file-parts.js';
import { pagesDoc } from '../study/page-parts.js';
import { detectLanguage } from '../text/language.js';

const fileBytes = async (file) => new Uint8Array(await readFileBytes(file));

/** O título e o autor que o PDF informa; sem eles, vazio. */
async function pdfInfo(pdf) {
  const { info } = await pdf.getMetadata().catch(() => ({ info: null }));
  const clean = (value) =>
    String(value ?? '')
      .replace(/\s+/g, ' ')
      .trim();
  return { title: clean(info?.Title), author: clean(info?.Author) };
}

async function openPdf(file, { loadPdfJs, onProgress, signal }) {
  const [bytes, pdfjsLib] = await Promise.all([fileBytes(file), loadPdfJs()]);
  stopIfAborted(signal);
  const { material, pdf, pages } = await readPdf(bytes, file.name, {
    pdfjsLib,
    onPage: onProgress,
    signal,
  });
  if (!pdf) return null;
  const [bookmarks, info] = await Promise.all([pdfBookmarks(pdf), pdfInfo(pdf)]);
  const doc = pagesDoc(pages, bookmarks);
  const language = detectLanguage(material.texto);
  return { doc, material, info: { ...info, language }, pdf, close: () => pdf.destroy() };
}

async function openEpub(file, { loadZip, signal }) {
  const [bytes, { unzipSync }] = await Promise.all([fileBytes(file), loadZip()]);
  stopIfAborted(signal);
  const { material, info, source } = await readEpub(bytes, file.name, { unzipSync });
  if (!source) return null;
  const book = openBook(source);
  return { doc: book.doc, material, info, book, close() {} };
}

async function openText(file, format) {
  if (await isShnFile(file)) return null;
  const content = await readFileText(file);
  const doc = fileParts(format, content);
  const material =
    doc.kind === PART_KINDS.CUE
      ? subtitleMaterial(documentText(doc), file.name)
      : parseText(content, file.name);
  if (material.origin !== ORIGINS.FREE_TEXT) return null;
  return { doc, material, info: { language: detectLanguage(material.texto) }, close() {} };
}

/**
 * @param {File} file
 * @param {object} [options]
 * @param {(page: number, total: number) => void} [options.onProgress] páginas lidas de um PDF
 * @param {AbortSignal} [options.signal] para a leitura e solta o documento
 * @param {Function} [options.loadPdfJs] carregador do pdf.js (injetável)
 * @param {Function} [options.loadZip] carregador do fflate (injetável)
 * `info` traz só o que o arquivo diz de si; `language`, só o idioma reconhecido.
 * @returns {Promise<{name: string, format: string, doc: object, material: object,
 *   info: {title?: string, author?: string, language?: string}, pdf?: object, book?: object, close: () => void}|null>} null se o arquivo é do app ou de um formato que outro
 *   leitor abre. Quem recebe o arquivo o fecha com `close`
 * @throws {Error} arquivo sem texto, protegido ou quebrado, com a mensagem dos importadores
 */
export async function readExternalFile(
  file,
  { onProgress, signal, loadPdfJs = getPdfJs, loadZip = getFflate } = {}
) {
  const format = viewerFormat(file);
  if (!format) return null;
  let opened;
  if (format === 'pdf') opened = await openPdf(file, { loadPdfJs, onProgress, signal });
  else if (format === 'epub') opened = await openEpub(file, { loadZip, signal });
  else opened = await openText(file, format);
  return opened && { name: file.name, format, ...opened };
}

/**
 * Um PDF ou EPUB gerado pelo app, pelo que ele guarda no arquivo, sem ler o texto. Num arquivo
 * quebrado, false: quem o abrir mostra o erro.
 */
export async function isAppFile(file, { loadPdfJs = getPdfJs, loadZip = getFflate } = {}) {
  try {
    return viewerFormat(file) === 'pdf'
      ? await isAppPdf(await fileBytes(file), await loadPdfJs())
      : isAppEpub(await fileBytes(file), await loadZip());
  } catch {
    return false;
  }
}
