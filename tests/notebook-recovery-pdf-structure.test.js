// @vitest-environment node
/**
 * Refazer o Caderno a partir do PDF: o texto da pessoa não decide a estrutura. Só a etiqueta
 * desenhada pelo gerador (9 pt, na margem, no topo da página, com o título de 18 pt logo
 * abaixo) abre uma lição, calibra as posições e diz o idioma da interface; os títulos do
 * painel, do calendário e do sumário só valem antes da primeira lição, como o gerador os põe.
 */
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { TYPES } from '../js/config.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { extractNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { appendLesson } from '../js/study/notebook.js';
import { RECOVERY_TODAY, fullNotebook } from './helpers/notebook-recovery.js';

vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => pdfjsLib,
}));
vi.setConfig({ testTimeout: 30000 });

/** Itens de texto de cada página do PDF que o app gera para o Caderno. */
async function generatedPages(notebook) {
  const { doc } = generateNotebookDocument(notebook, {
    jsPDF,
    rasterize: null,
    hoje: RECOVERY_TODAY,
  });
  const bytes = new Uint8Array(doc.output('arraybuffer'));
  const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0 }).promise;
  const pages = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const { items } = await page.getTextContent();
    pages.push({ view: [...page.view], itens: structuredClone(items) });
  }
  return pages;
}

/** Documento no formato do pdf.js, com as páginas dadas. */
const fakePdf = (pages) => ({
  numPages: pages.length,
  getPage: async (number) => ({
    view: pages[number - 1].view,
    getTextContent: async () => ({ items: pages[number - 1].itens }),
    getAnnotations: async () => [],
  }),
});

const item = (str, size, x, y) => ({ str, transform: [size, 0, 0, size, x, y], height: size });
const lesson = (extracted, number) => extracted.licoes.find((l) => l.number === number);
const texts = (blocks) => blocks.map((b) => b.texto);

describe('etiqueta e títulos de seção no topo de uma página de continuação', () => {
  let base;
  beforeAll(async () => {
    base = await generatedPages(fullNotebook());
  });

  /**
   * Página de continuação da lição 3 (Texto), logo antes da lição 4, com dois parágrafos no
   * tamanho do corpo do texto: o primeiro escolhido pelo teste, no topo da página.
   */
  function withContinuation(first) {
    const pages = structuredClone(base);
    const next = pages.findIndex((p) => p.itens.some((i) => i.str === 'CONTEÚDO 4'));
    pages.splice(next, 0, {
      view: pages[next].view,
      itens: [item(first, 11.5, 51.02, 780), item('Depois.', 11.5, 51.02, 740)],
    });
    return extractNotebookFromPdf(fakePdf(pages));
  }

  test.each(['CONTEÚDO 9', 'LIÇÃO 9 · TEXTO', 'Sumário', 'Painel de estudo', 'NOTA 1'])(
    '"%s" escrito pela pessoa continua sendo texto da lição',
    async (first) => {
      const control = await withContinuation('Outra coisa.');
      const attacked = await withContinuation(first);
      expect(texts(lesson(control, 3).traducao.blocks).slice(-2)).toEqual([
        'Outra coisa.',
        'Depois.',
      ]);
      expect(attacked.licoes.map((l) => l.number)).toEqual([1, 2, 3, 4, 5]);
      expect(texts(lesson(attacked, 3).traducao.blocks).slice(-2)).toEqual([first, 'Depois.']);
      expect(attacked.outOfStudy).toEqual(control.outOfStudy);
      expect(attacked.notas).toEqual(control.notas);
      expect(attacked.licoes.filter((l) => l.number !== 3)).toEqual(
        control.licoes.filter((l) => l.number !== 3)
      );
    }
  );
});

test('título do Caderno igual a uma etiqueta não muda a calibração', async () => {
  const notebook = { ...fullNotebook(), titulo: 'CONTEÚDO 6' };
  const original = await extractNotebookFromPdf(fakePdf(await generatedPages(fullNotebook())));
  const extracted = await extractNotebookFromPdf(fakePdf(await generatedPages(notebook)));
  expect(extracted.titulo).toBe('CONTEÚDO 6');
  expect(extracted.licoes).toEqual(original.licoes);
});

test('texto com rótulos de outra interface não muda o idioma da interface', async () => {
  const lines = Array.from({ length: 10 }, (_, i) => `ENTRY ${i + 1}`);
  const notebook = appendLesson(
    fullNotebook(),
    {
      conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', titulo: 'Diário', texto: lines.join('\n') },
    },
    { hoje: RECOVERY_TODAY }
  );
  const extracted = await extractNotebookFromPdf(fakePdf(await generatedPages(notebook)));
  expect(extracted.idiomaInterface).toBe('pt-BR');
  expect(extracted.licoes).toHaveLength(6);
  expect(texts(lesson(extracted, 6).blocks)).toEqual(lines);
});
