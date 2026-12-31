/** Arquivos de fora do app para os testes do visualizador (Prompt 5, parte 1b). */
import { strToU8, zipSync } from 'fflate';
import { jsPDF } from 'jspdf';

/**
 * Um PDF com uma linha por item de cada página.
 * @param {string[][]} pages
 * @param {{outline?: [string, number, [string, number][]?][], keywords?: string, info?: {title?: string, author?: string},
 *   rotate?: number, fontSize?: number}} [options]
 *   marcadores: título, página (a partir de 1) e os de dentro; `fontSize` em pontos
 */
export function pdfFile(pages, { outline = [], keywords, info, rotate, fontSize } = {}) {
  const doc = new jsPDF();
  if (rotate) {
    doc.internal.events.subscribe('putPage', () => doc.internal.write(`/Rotate ${rotate}`));
  }
  if (fontSize) doc.setFontSize(fontSize);
  if (keywords) doc.setProperties({ keywords });
  if (info) doc.setProperties(info);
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

/**
 * Um PDF de uma linha com uma fonte asiática que não vem no arquivo: para ler o texto, o pdf.js
 * precisa das tabelas de caracteres.
 * @param {{font: string, ordering: string, encoding: string, hex: string}} options `hex` é o texto
 *   nos códigos de `encoding`
 */
export function cjkPdfFile({ font, ordering, encoding, hex }) {
  const stream = `BT /F1 24 Tf 40 200 Td <${hex}> Tj ET`;
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 300]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>',
    `<</Length ${stream.length}>>stream\n${stream}\nendstream`,
    `<</Type/Font/Subtype/Type0/BaseFont/${font}/Encoding/${encoding}/DescendantFonts[6 0 R]>>`,
    `<</Type/Font/Subtype/CIDFontType0/BaseFont/${font}/CIDSystemInfo<</Registry(Adobe)/Ordering(${ordering})/Supplement 2>>/DW 1000/FontDescriptor 7 0 R>>`,
    `<</Type/FontDescriptor/FontName/${font}/Flags 6/FontBBox[0 -200 1000 900]/ItalicAngle 0/Ascent 800/Descent -200/CapHeight 700/StemV 80>>`,
  ];
  let body = '%PDF-1.4\n';
  const offsets = objects.map((object, i) => {
    const offset = body.length;
    body += `${i + 1} 0 obj${object}endobj\n`;
    return `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  const start = body.length;
  body += `xref\n0 8\n0000000000 65535 f \n${offsets.join('')}trailer<</Size 8/Root 1 0 R>>\nstartxref\n${start}\n%%EOF`;
  return strToU8(body);
}

/** Um PDF por escrita, com o texto que a pessoa deve ler. */
export const CJK_PDFS = Object.freeze({
  'japonês em Unicode': {
    text: '日本語の本',
    pdf: {
      font: 'HeiseiMin-W3',
      ordering: 'Japan1',
      encoding: 'UniJIS-UCS2-H',
      hex: '65E5672C8A9E306E672C',
    },
  },
  'japonês em Shift-JIS': {
    text: '日本語の本',
    pdf: {
      font: 'HeiseiMin-W3',
      ordering: 'Japan1',
      encoding: '90ms-RKSJ-H',
      hex: '93FA967B8CEA82CC967B',
    },
  },
  'chinês simplificado': {
    text: '中文',
    pdf: { font: 'STSong-Light', ordering: 'GB1', encoding: 'GBK-EUC-H', hex: 'D6D0CEC4' },
  },
  'chinês tradicional': {
    text: '中文',
    pdf: { font: 'MSung-Light', ordering: 'CNS1', encoding: 'UniCNS-UCS2-H', hex: '4E2D6587' },
  },
  coreano: {
    text: '한국',
    pdf: {
      font: 'HYSMyeongJo-Medium',
      ordering: 'Korea1',
      encoding: 'UniKS-UCS2-H',
      hex: 'D55CAD6D',
    },
  },
});
