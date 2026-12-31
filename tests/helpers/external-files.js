/** Arquivos de fora do app para os testes do visualizador (Prompt 5, parte 1b). */
import { strToU8, zipSync } from 'fflate';
import { jsPDF } from 'jspdf';

/**
 * Um PDF com uma linha por item de cada página.
 * @param {string[][]} pages
 * @param {{outline?: [string, number, [string, number][]?][], keywords?: string,
 *   rotate?: number, fontSize?: number}} [options]
 *   marcadores: título, página (a partir de 1) e os de dentro; `fontSize` em pontos
 */
export function pdfFile(pages, { outline = [], keywords, rotate, fontSize } = {}) {
  const doc = new jsPDF();
  if (rotate) {
    doc.internal.events.subscribe('putPage', () => doc.internal.write(`/Rotate ${rotate}`));
  }
  if (fontSize) doc.setFontSize(fontSize);
  if (keywords) doc.setProperties({ keywords });
  pages.forEach((lines, i) => {
    if (i) doc.addPage();
    lines.forEach((line, n) => doc.text(line, 20, 20 + n * 10));
  });
  for (const [title, pageNumber, items = []] of outline) {
    const parent = doc.outline.add(null, title, { pageNumber });
    for (const [name, page] of items) doc.outline.add(parent, name, { pageNumber: page });
  }
  return new Uint8Array(doc.output('arraybuffer'));
}

export const chapter = (body, head = '') =>
  `<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en"><head><title>x</title>${head}</head><body>${body}</body></html>`;

/**
 * Um EPUB de fora, com os arquivos em `OPS/`.
 * @param {Record<string, string|Uint8Array>} files capítulos na ordem de leitura e outros arquivos
 * @param {{nav?: string, ncx?: string, meta?: string, extra?: Record<string, string>}} [options]
 */
export function epubFile(files, { nav, ncx, meta = '', extra = {} } = {}) {
  const chapters = Object.keys(files).filter((name) => name.endsWith('.xhtml'));
  const entries = {
    mimetype: [strToU8('application/epub+zip'), { level: 0 }],
    'META-INF/container.xml': strToU8(
      '<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OPS/book.opf"/></rootfiles></container>'
    ),
    'OPS/book.opf': strToU8(
      `<package xmlns="http://www.idpf.org/2007/opf"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>The Book</dc:title><dc:language>en</dc:language>${meta}</metadata><manifest>${chapters
        .map((name, i) => `<item id="c${i}" href="${name}" media-type="application/xhtml+xml"/>`)
        .join(
          ''
        )}${nav ? '<item id="nav" href="nav.xhtml" properties="nav" media-type="application/xhtml+xml"/>' : ''}${ncx ? '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>' : ''}</manifest><spine>${chapters
        .map((_, i) => `<itemref idref="c${i}"/>`)
        .join('')}</spine></package>`
    ),
  };
  const all = {
    ...files,
    ...(nav ? { 'nav.xhtml': chapter(`<nav epub:type="toc"><ol>${nav}</ol></nav>`) } : {}),
    ...(ncx
      ? {
          'toc.ncx': `<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/"><navMap>${ncx}</navMap></ncx>`,
        }
      : {}),
  };
  for (const [name, content] of Object.entries(all)) {
    entries[`OPS/${name}`] = typeof content === 'string' ? strToU8(content) : content;
  }
  for (const [name, content] of Object.entries(extra)) entries[name] = strToU8(content);
  return zipSync(entries);
}
