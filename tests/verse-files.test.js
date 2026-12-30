// @vitest-environment node
/**
 * Letras, poemas e receitas no PDF e no EPUB (Decisão 113), no Caderno e no conteúdo avulso:
 * versos não viram títulos, a cifra mantém os acordes alinhados e as estrofes ficam separadas.
 */
import { describe, expect, test, vi } from 'vitest';
import { JSDOM } from 'jsdom';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as fflate from 'fflate';
import { generateEpub } from '../js/epub/exporter.js';
import { buildNotebookEpubFiles, generateNotebookEpub } from '../js/epub/notebook.js';
import { recoverNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { generatePdfDocument } from '../js/pdf/exporter.js';
import { MARGIN } from '../js/pdf/layout.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { createRasterizer } from '../js/pdf/raster.js';
import { contentPackage, newContent } from '../js/study/content-editor.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';
import { splitForReading } from '../js/text/extract.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);
globalThis.DOMParser = new JSDOM().window.DOMParser;

const TODAY = new Date(2026, 11, 30);
const CHORDS = 'G              C';
const SONG = [
  CHORDS,
  'O sol entrou pela janela',
  'D7             G',
  'E acordou o meu quintal',
  '',
  '    Am\tF',
  'Tem café na cozinha',
].join('\n');
const VERSES = 'O sol entrou pela janela\nE acordou o meu quintal\n\nTem café na cozinha';
const SECTIONS = 'Primeira linha do texto.\nSegunda parte\nMais um parágrafo aqui.';

const notebook = (tipo, texto) =>
  createWrittenNotebook(
    { titulo: 'Teste', tipo: 'misto', idioma: 'pt-BR', licao: { tipo, titulo: 'Um', texto } },
    { hoje: TODAY }
  );
const standalone = (tipo, texto, extra = {}) => ({
  ...contentPackage({
    ...newContent(tipo, { idioma: 'pt-BR', hoje: TODAY }),
    titulo: 'Um',
    texto,
  }),
  ...extra,
});

/** Os dois jeitos de baixar: o conteúdo no Caderno e o avulso. */
const EPUBS = {
  Caderno: (tipo, texto) => {
    const files = buildNotebookEpubFiles(notebook(tipo, texto), { hoje: TODAY }).arquivos;
    return { chapter: files['OEBPS/sessao-1.xhtml'], css: files['OEBPS/estilo.css'] };
  },
  avulso: (tipo, texto, extra) => {
    const bytes = generateEpub(standalone(tipo, texto, extra), {
      zipSync: fflate.zipSync,
      hoje: TODAY,
    });
    const files = fflate.unzipSync(bytes);
    const text = (path) => fflate.strFromU8(files[path]);
    return { chapter: text('OEBPS/conteudo.xhtml'), css: text('OEBPS/estilo.css'), text };
  },
};
const PDFS = {
  Caderno: (tipo, texto, options = {}) =>
    generateNotebookDocument(notebook(tipo, texto), {
      jsPDF,
      rasterize: null,
      hoje: TODAY,
      ...options,
    }).doc,
  avulso: (tipo, texto, { extra, ...options } = {}) =>
    generatePdfDocument(standalone(tipo, texto, extra), {
      jsPDF,
      rasterize: null,
      hoje: TODAY,
      ...options,
    }),
};

const parse = (xhtml) => new DOMParser().parseFromString(xhtml, 'application/xhtml+xml');
const materialOf = (xhtml) => [...parse(xhtml).querySelector('.material').children];
const shape = (xhtml) =>
  materialOf(xhtml).map((el) => [el.localName, el.getAttribute('class') ?? '', el.textContent]);
const pdfBytes = (doc) => new Uint8Array(doc.output('arraybuffer'));

/** Cada texto do PDF, com o tamanho, a posição e a família da fonte. */
async function pdfItems(doc) {
  const pdf = await pdfjsLib.getDocument({
    data: pdfBytes(doc),
    verbosity: 0,
    isEvalSupported: false,
  }).promise;
  const items = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const content = await (await pdf.getPage(n)).getTextContent();
    for (const item of content.items) {
      if (!item.str.trim()) continue;
      items.push({
        str: item.str,
        page: n,
        x: item.transform[4],
        y: item.transform[5],
        size: Math.hypot(item.transform[2], item.transform[3]),
        family: content.styles[item.fontName].fontFamily,
      });
    }
  }
  return items;
}

/** As linhas em largura fixa, refeitas pela posição de cada palavra (11,5 pt, 0,6 por coluna). */
function monoLines(items, left = MARGIN) {
  const lines = new Map();
  for (const item of items.filter(({ family }) => family === 'monospace')) {
    expect(item.size).toBeCloseTo(11.5, 1);
    const key = `${item.page}:${item.y.toFixed(1)}`;
    const column = (item.x - (left * 72) / 25.4) / (11.5 * 0.6);
    expect(column).toBeCloseTo(Math.round(column), 1);
    lines.set(key, (lines.get(key) ?? '').padEnd(Math.round(column)) + item.str);
  }
  return [...lines.values()];
}

describe.each(['Caderno', 'avulso'])('EPUB: %s', (way) => {
  test.each(['letra', 'poema', 'roteiro', 'receita', 'anotacao', 'diario'])(
    '%s: os versos são parágrafos, com a estrofe separada',
    (type) => {
      const { chapter, css } = EPUBS[way](type, VERSES);
      expect(shape(chapter)).toEqual([
        ['p', '', 'O sol entrou pela janela'],
        ['p', '', 'E acordou o meu quintal'],
        ['p', 'estrofe', 'Tem café na cozinha'],
      ]);
      expect(css).toContain('p.estrofe {');
    }
  );

  test.each(['trecho', 'documentacao', 'livre'])('%s: os títulos de seção continuam', (type) => {
    const { chapter, css } = EPUBS[way](type, SECTIONS);
    expect(css).not.toContain('p.estrofe');
    expect(shape(chapter)).toEqual([
      ['p', '', 'Primeira linha do texto.'],
      ['h2', '', 'Segunda parte'],
      ['p', '', 'Mais um parágrafo aqui.'],
    ]);
  });

  test('cifra: largura fixa, espaços guardados e estrofe separada', () => {
    const { chapter, css } = EPUBS[way]('letra', SONG);
    expect(shape(chapter)).toEqual([
      ['p', 'cifra acordes', CHORDS],
      ['p', 'cifra', 'O sol entrou pela janela'],
      ['p', 'cifra acordes', 'D7             G'],
      ['p', 'cifra', 'E acordou o meu quintal'],
      ['p', 'cifra acordes estrofe', '    Am  F'],
      ['p', 'cifra', 'Tem café na cozinha'],
    ]);
    expect(css).toMatch(/p\.cifra \{[^}]*font-family: [^;}]*monospace[^}]*white-space: pre-wrap/);
  });
});

describe.each(['Caderno', 'avulso'])('PDF: %s', (way) => {
  test.each(['letra', 'poema', 'receita'])('%s: nenhum verso em destaque', async (type) => {
    const items = await pdfItems(PDFS[way](type, VERSES));
    const verses = VERSES.split('\n').filter(Boolean);
    const lines = items.filter((item) => verses.includes(item.str));
    expect(lines.map((item) => item.str)).toEqual(verses);
    for (const line of lines) {
      expect(line.size).toBeCloseTo(11.5, 1);
      expect(line.family).toBe('sans-serif');
    }
  });

  test('livre: o título de seção continua em destaque', async () => {
    const items = await pdfItems(PDFS[way]('livre', SECTIONS));
    expect(items.find((item) => item.str === 'Segunda parte').size).toBeCloseTo(13, 1);
  });

  test('cifra: cada acorde sobre a coluna dele, em largura fixa', async () => {
    expect(monoLines(await pdfItems(PDFS[way]('letra', SONG)))).toEqual([
      CHORDS,
      'O sol entrou pela janela',
      'D7             G',
      'E acordou o meu quintal',
      '    Am  F',
      'Tem café na cozinha',
    ]);
  });
});

describe('cifra com partes especiais', () => {
  const song = Array.from({ length: 60 }, (_, i) => `G      C\nVerso número ${i} da canção`).join(
    '\n'
  );

  test('PDF: a linha de acordes nunca fica sozinha no fim da página', async () => {
    const items = await pdfItems(PDFS.avulso('letra', song));
    const body = items.filter((item) => item.family === 'monospace');
    const pages = new Set(body.map((item) => item.page));
    expect(pages.size).toBeGreaterThan(1);
    for (const page of pages) {
      const lowest = body
        .filter((item) => item.page === page)
        .reduce((a, b) => (b.y < a.y ? b : a));
      expect(lowest.str).not.toMatch(/^[GC]$/);
    }
  });

  test('trecho marcado para revisar mantém a fonte e os espaços', async () => {
    const texto = `${CHORDS}\n  O sol entrou\nTem café. Tem pão.\n\nBom dia`;
    const passages = splitForReading(texto, { idioma: 'pt-BR' });
    const at = (part) => passages.findIndex((p) => texto.slice(p.inicio, p.fim).includes(part));
    const extra = { marcacoesTexto: [at('O sol'), at('Tem pão')] };
    const { chapter } = EPUBS.avulso('letra', texto, extra);
    expect(shape(chapter)).toEqual([
      ['p', 'cifra acordes', CHORDS],
      ['p', 'revisar cifra', 'REVISAR  O sol entrou'],
      ['p', 'cifra', 'Tem café.'],
      ['p', 'revisar cifra', 'REVISARTem pão.'],
      ['p', 'cifra estrofe', 'Bom dia'],
    ]);
    const items = await pdfItems(PDFS.avulso('letra', texto, { extra }));
    const words = items.filter((item) => item.family === 'monospace').map((item) => item.str);
    expect(words.join(' ')).toBe('G C O sol entrou Tem café. Tem pão. Bom dia');
  });

  test('a tradução segue a mesma regra', async () => {
    const extra = { idiomaDestino: 'en-US', traducao: 'G      C\nThe sun came in\nAnd woke me' };
    const { text } = EPUBS.avulso('letra', SONG, extra);
    const translation = text('OEBPS/traducao.xhtml');
    expect(translation).toContain('<p class="cifra acordes">G      C</p>');
    expect(translation).not.toContain('<h2');
    const items = await pdfItems(PDFS.avulso('letra', SONG, { extra }));
    expect(monoLines(items).slice(-3)).toEqual(['G      C', 'The sun came in', 'And woke me']);
  });

  test('verso fora do Latin-1: a imagem também usa a largura fixa', () => {
    const rasterize = vi.fn(() => ({
      imagem:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      widthMm: 100,
      heightMm: 5,
    }));
    PDFS.avulso('letra', 'G      C\n보고 싶다', { rasterize });
    PDFS.avulso('letra', '보고 싶다', { rasterize });
    const calls = rasterize.mock.calls.filter(([text]) => text === '보고 싶다');
    expect(calls.map(([, options]) => options.mono)).toEqual([true, false]);
  });

  test('o rasterizador desenha em fonte de largura fixa', () => {
    const fonts = [];
    const ctx = {
      set font(value) {
        fonts.push(value);
      },
      measureText: (text) => ({ width: text.length }),
      clearRect: () => {},
      fillText: () => {},
    };
    const canvas = { getContext: () => ctx, toDataURL: () => 'data:,' };
    vi.stubGlobal('document', { createElement: () => canvas });
    const rasterize = createRasterizer();
    vi.unstubAllGlobals();
    rasterize('보고', { mono: true });
    rasterize('보고');
    expect(fonts[0]).toMatch(/monospace$/);
    expect(fonts.at(-1)).toMatch(/sans-serif$/);
  });
});

describe('Refazer o Caderno', () => {
  // Voltam as linhas; as linhas em branco e os espaços extras já estão na lista de perdas.
  const EXPECTED = SONG.split('\n')
    .filter((line) => line.trim())
    .map((line) => line.trim().replace(/\s+/g, ' '))
    .join('\n');

  test.each([
    [SONG, EXPECTED],
    [VERSES, VERSES.replace('\n\n', '\n')],
  ])('pelo EPUB e pelo PDF, linha por linha (%#)', async (texto, expected) => {
    const original = notebook('letra', texto);
    const epub = generateNotebookEpub(original, { zipSync: fflate.zipSync, hoje: TODAY }).bytes;
    const fromEpub = await recoverNotebookFromEpub(epub, {
      unzipSync: fflate.unzipSync,
      hoje: TODAY,
    });
    const fromPdf = await recoverNotebookFromPdf(pdfBytes(PDFS.Caderno('letra', texto)), {
      pdfjsLib,
      hoje: TODAY,
    });
    for (const { caderno } of [fromEpub, fromPdf]) {
      expect(caderno.sessoes[0].tipo).toBe('letra');
      expect(caderno.sessoes[0].conteudo.texto).toBe(expected);
    }
  });
});
