// @vitest-environment node
/**
 * A Nota de cada conteúdo no PDF (Prompt 3, parte 2b): a última parte do conteúdo, no Caderno e
 * no avulso; sem Nota, o PDF não muda; e a volta dela quando o JSON é refeito pelas páginas.
 */
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { createPackage } from '../js/contracts/package.js';
import { generatePdfDocument } from '../js/pdf/exporter.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { extractNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { LOSSES, buildRecoveredNotebook } from '../js/study/notebook-recovery.js';
import {
  RICH,
  contentNoteRecoveryTests,
  generalNote,
  loss,
  withContentNotes,
} from './helpers/content-note-files.js';
import { RECOVERY_TODAY, fullNotebook } from './helpers/notebook-recovery.js';

vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => pdfjsLib,
}));
vi.setConfig({ testTimeout: 60000 });

const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const asImage = () => ({ imagem: PNG, widthMm: 20, heightMm: 6 });

const open = (doc) =>
  pdfjsLib.getDocument({ data: new Uint8Array(doc.output('arraybuffer')), verbosity: 0 }).promise;
const generate = (notebook, rasterize = null) =>
  generateNotebookDocument(notebook, { jsPDF, rasterize, hoje: RECOVERY_TODAY });
async function read(notebook, { rasterize } = {}) {
  const pdf = await open(generate(notebook, rasterize).doc);
  try {
    return await extractNotebookFromPdf(pdf);
  } finally {
    pdf.destroy();
  }
}
/** O texto de cada página. */
async function pagesOf(doc) {
  const pdf = await open(doc);
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const { items } = await (await pdf.getPage(n)).getTextContent();
    pages.push(items.map((i) => i.str).join(' '));
  }
  pdf.destroy();
  return pages;
}

describe('recuperação pelo PDF', () => {
  contentNoteRecoveryTests(read);

  test('os blocos desenhados como imagem entram nas perdas; só eles se perdem', async () => {
    const extracted = await read(
      withContentNotes({ 1: 'Uma linha.\n\n日本語のメモ', 2: '日本語', 3: 'Outra.' }),
      { rasterize: asImage }
    );
    const { caderno, losses } = buildRecoveredNotebook(extracted, { hoje: RECOVERY_TODAY });
    expect(caderno.sessoes.map((l) => l.notaConteudo)).toEqual([
      'Uma linha.',
      undefined,
      'Outra.',
      undefined,
      undefined,
    ]);
    expect(losses).toContain(loss(LOSSES.contentNoteImages, { n: 1, blocos: 1 }));
    expect(losses).toContain(loss(LOSSES.contentNoteLost, { n: 2 }));
    expect(losses).not.toContain(loss(LOSSES.contentNoteLost, { n: 1 }));
  });

  test('uma Nota de várias páginas volta inteira', async () => {
    const long = Array.from({ length: 150 }, (_, i) => `Linha ${i + 1} da Nota.`).join('\n\n');
    const extracted = await read(withContentNotes({ 3: long }));
    const { caderno } = buildRecoveredNotebook(extracted, { hoje: RECOVERY_TODAY });
    expect(caderno.sessoes[2].notaConteudo).toBe(long);
    expect(caderno.sessoes).toHaveLength(5);
  });
});

describe('Caderno', () => {
  test('a Nota vem depois da tradução, no mesmo conteúdo, e o link leva à página certa', async () => {
    const base = fullNotebook();
    const { doc, pages } = generate(
      withContentNotes({ 3: `Ver [Frases](#licao:${base.sessoes[1].id}).` }, base)
    );
    const texts = await pagesOf(doc);
    const lesson = texts.slice(pages[2].inicio - 1, pages[2].fim).join(' ');
    expect(lesson.indexOf('A viagem foi longa')).toBeGreaterThan(0);
    expect(lesson.indexOf('Ver')).toBeGreaterThan(lesson.indexOf('A viagem foi longa'));
    const pdf = await open(doc);
    const page = await pdf.getPage(pages[2].fim);
    const [link] = (await page.getAnnotations()).filter((a) => a.dest);
    const target = await pdf.getPageIndex(link.dest[0]);
    expect(target + 1).toBe(pages[1].inicio);
    pdf.destroy();
  });

  test('com a seção "Notas" desligada, o link para uma nota geral fica só como texto', async () => {
    const notebook = {
      ...withContentNotes({ 3: 'Ver [a geral](#nota:n1).' }),
      notas: [generalNote('n1')],
    };
    const linksOf = async ({ doc, pages }) => {
      const pdf = await open(doc);
      const page = await pdf.getPage(pages[2].fim);
      const links = (await page.getAnnotations()).filter((a) => a.dest);
      pdf.destroy();
      return links;
    };
    expect(await linksOf(generate(notebook))).toHaveLength(1);
    const hidden = generate({ ...notebook, notasAtivas: false });
    expect(await linksOf(hidden)).toEqual([]);
    expect((await pagesOf(hidden.doc))[hidden.pages[2].fim - 1]).toMatch(
      /Ver\s+a\s+geral\s+\(Nota\s+1/
    );
  });

  test('sem Nota, as páginas e o mapa são os mesmos; com ela, os itens da página ficam', async () => {
    const plainOne = generate(fullNotebook());
    const noted = generate(withContentNotes({ 5: 'Curta.' }));
    expect(noted.pages[4].paginas).toEqual(plainOne.pages[4].paginas);
    const long = generate(withContentNotes({ 5: 'Linha.\n\n'.repeat(120) }));
    expect(long.pages[4].paginas[0]).toEqual(plainOne.pages[4].paginas[0]);
    expect(long.pages[4].paginas.at(-1)).toMatchObject({ secao: 'nota', itens: [] });
  });
});

describe('avulso', () => {
  const pkg = (extra) =>
    createPackage({
      tipo: 'texto',
      tipoConteudo: 'poema',
      titulo: 'Mar',
      idioma: 'pt-BR',
      texto: 'O mar vai e vem.',
      ...extra,
    });
  const textOf = async (data) =>
    (await pagesOf(generatePdfDocument(data, { jsPDF, rasterize: null }))).join(' ');

  test('a Nota vem depois do texto e antes da dica; com tradução, depois dela', async () => {
    const simple = await textOf(pkg({ notaConteudo: RICH }));
    expect(simple.indexOf('avental')).toBeGreaterThan(simple.indexOf('O mar vai'));
    expect(simple.indexOf('avental')).toBeLessThan(simple.indexOf('Como abrir este arquivo'));
    const translated = await textOf(
      pkg({ notaConteudo: 'Ver [a letra](#licao:l1 "Conteúdo 1 · X").', traducao: 'The sea.' })
    );
    expect(translated.indexOf('Ver')).toBeGreaterThan(translated.indexOf('The sea.'));
    // Fora de um Caderno, o link interno não leva a lugar nenhum: fica só o texto.
    expect(translated).not.toContain('Conteúdo 1 ·');
  });

  test('sem Nota, o título "Nota" não aparece', async () => {
    expect(await textOf(pkg({}))).not.toContain('Nota');
  });
});
