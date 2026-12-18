// @vitest-environment node
/**
 * Palavras repetidas no PDF e no EPUB do Caderno (Prompt 14, fases P5f e P5h): a montagem
 * única (`buildNotebookContent`), o aviso em texto e a cor, o link para a lição de origem
 * (também quando ela vem depois na ordem do Caderno), a recuperação do JSON ignorando o
 * aviso e a ida e volta JSON → PDF/EPUB → reabrir com o Caderno idêntico.
 */
import * as fflate from 'fflate';
import { JSDOM } from 'jsdom';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { TYPES, UI_LANGUAGES } from '../js/config.js';
import { buildNotebookContent } from '../js/study/notebook-content.js';
import { appendLesson, validateNotebook } from '../js/study/notebook.js';
import { decodeNotebook } from '../js/study/notebook-copy.js';
import { UI_LANGUAGES_WITHOUT_PDF_RECOVERY } from '../js/study/notebook-recovery.js';
import { repeatedNotice } from '../js/study/notebook-repeated.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { buildNotebookEpubFiles, generateNotebookEpub } from '../js/epub/notebook.js';
import { recoverNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { RECOVERY_TODAY, fullNotebook, measureFidelity } from './helpers/notebook-recovery.js';
import { fullEpubCopy, fullPdfCopy } from './helpers/notebook-copy.js';

globalThis.DOMParser ??= new JSDOM().window.DOMParser;
vi.setConfig({ testTimeout: 30000 });

/** A única diferença já esperada na recuperação (parágrafos em volta do trecho marcado). */
const EXPECTED_DIFFERENCE = ['licao3.texto'];
const LATIN = Object.keys(UI_LANGUAGES).filter(
  (language) => !UI_LANGUAGES_WITHOUT_PDF_RECOVERY.includes(language)
);

/**
 * O Caderno completo dos testes de recuperação (lições 1 a 5) com duas lições a mais: a 6,
 * de Palavras, repete "ticket" e "Station" da lição 1 (com uma nota antes do aviso, para a
 * recuperação não colar o aviso na nota); a 7, de Frases, repete "Good morning." da lição 2.
 */
function notebookWithRepeated() {
  let c = fullNotebook();
  c = appendLesson(
    c,
    {
      conteudo: {
        tipo: TYPES.WORDS,
        idioma: 'en-GB',
        titulo: 'De novo na estação',
        itens: ['ticket', 'bus', 'Station'],
        notas: ['Comprar antes.', '', ''],
      },
    },
    { hoje: new Date(2026, 11, 5, 10, 0) }
  );
  return appendLesson(
    c,
    {
      conteudo: {
        tipo: TYPES.SENTENCES,
        idioma: 'en-US',
        titulo: 'Mais cumprimentos',
        itens: ['Hello.', 'Good morning.'],
      },
    },
    { hoje: new Date(2026, 11, 5, 11, 0) }
  );
}

const notebook = notebookWithRepeated();
/** O mesmo Caderno com a lição 6 na frente: a origem (lição 1 por data) vem depois. */
const reordered = validateNotebook({
  ...notebook,
  sessoes: [notebook.sessoes[5], ...notebook.sessoes.slice(0, 5), notebook.sessoes[6]],
});

function notebookPdf(c, options = {}) {
  const result = generateNotebookDocument(c, {
    jsPDF,
    rasterize: null,
    hoje: RECOVERY_TODAY,
    ...options,
  });
  return { ...result, bytes: new Uint8Array(result.doc.output('arraybuffer')) };
}
const openPdf = (bytes) => pdfjsLib.getDocument({ data: bytes.slice() }).promise;
async function pageText(pdf, number) {
  const content = await (await pdf.getPage(number)).getTextContent();
  return content.items.map((item) => item.str).join(' ');
}
/** Páginas de destino dos links internos de uma página. */
async function linkTargets(pdf, number) {
  const annotations = await (await pdf.getPage(number)).getAnnotations();
  const targets = [];
  for (const annotation of annotations.filter((a) => a.subtype === 'Link' && a.dest)) {
    const target =
      typeof annotation.dest === 'string'
        ? await pdf.getDestination(annotation.dest)
        : annotation.dest;
    targets.push((await pdf.getPageIndex(target[0])) + 1);
  }
  return targets;
}
const epubFiles = (c, options = {}) =>
  buildNotebookEpubFiles(c, { hoje: RECOVERY_TODAY, ...options }).arquivos;

describe('montagem única (buildNotebookContent)', () => {
  test('o aviso de cada item repetido, na ordem dos itens, no idioma da interface', () => {
    const content = buildNotebookContent(notebook, {
      hoje: RECOVERY_TODAY,
      idiomaInterface: 'en-US',
    });
    const [first, second, ...others] = content.sessoes;
    const [sixth, seventh] = others.slice(3);
    for (const lesson of [first, second, ...others.slice(0, 3)]) {
      expect(lesson.pacote).not.toHaveProperty('repetidos');
    }
    expect(sixth.pacote.repetidos).toEqual([
      { aviso: 'Word already studied in Entry 1', origem: { id: first.id, numero: 1 } },
      null,
      { aviso: 'Word already studied in Entry 1', origem: { id: first.id, numero: 1 } },
    ]);
    expect(seventh.pacote.repetidos).toEqual([
      null,
      { aviso: 'Sentence already studied in Entry 2', origem: { id: second.id, numero: 2 } },
    ]);
  });

  test('o campo é só do desenho: o Caderno e o JSON não mudam', () => {
    const copy = structuredClone(notebook);
    buildNotebookContent(notebook, { hoje: RECOVERY_TODAY });
    expect(notebook).toEqual(copy);
    expect(JSON.stringify(notebook)).not.toContain('repetidos');
  });
});

describe('PDF', () => {
  test('o aviso aparece em texto ao lado do item, e o link leva à lição de origem', async () => {
    const { bytes, pages } = notebookPdf(notebook);
    const pdf = await openPdf(bytes);
    const sixth = await pageText(pdf, pages[5].inicio);
    expect(sixth).toContain('Palavra já estudada no Conteúdo 1');
    expect(sixth.match(/Palavra já estudada no Conteúdo 1/g)).toHaveLength(2);
    expect(await pageText(pdf, pages[6].inicio)).toContain('Frase já estudada no Conteúdo 2');
    expect(await linkTargets(pdf, pages[5].inicio)).toEqual([pages[0].inicio, pages[0].inicio]);
    expect(await linkTargets(pdf, pages[6].inicio)).toEqual([pages[1].inicio]);
    // A primeira ocorrência não leva marca, nem a tradução no fim da lição 1.
    for (let page = pages[0].inicio; page <= pages[4].fim; page++) {
      expect(await pageText(pdf, page)).not.toMatch(/já estudada/);
      expect(await linkTargets(pdf, page)).toEqual([]);
    }
  });

  test('origem depois na ordem do Caderno: o link aponta para uma página seguinte', async () => {
    const { bytes, pages } = notebookPdf(reordered);
    const pdf = await openPdf(bytes);
    expect(await pageText(pdf, pages[0].inicio)).toContain('Palavra já estudada no Conteúdo 2');
    expect(await linkTargets(pdf, pages[0].inicio)).toEqual([pages[1].inicio, pages[1].inicio]);
    expect(pages[1].inicio).toBeGreaterThan(pages[0].inicio);
  });

  test('o item repetido sai em outra cor; a lição de Palavras sai em lista, com o aviso', () => {
    /** Cores de texto usadas na geração (o jsPDF guarda `setTextColor` em cada documento). */
    const textColors = (c) => {
      const colors = [];
      function SpyPdf(options) {
        const doc = new jsPDF(options);
        const original = doc.setTextColor;
        doc.setTextColor = (...rgb) => {
          colors.push(rgb.join(','));
          return original.apply(doc, rgb);
        };
        return doc;
      }
      generateNotebookDocument(c, { jsPDF: SpyPdf, rasterize: null, hoje: RECOVERY_TODAY });
      return colors;
    };
    expect(textColors(notebook)).toContain('15,118,110');
    expect(textColors(fullNotebook())).not.toContain('15,118,110');
  });
});

describe('EPUB', () => {
  test('aviso em texto e link para o capítulo da lição de origem', () => {
    const files = epubFiles(notebook);
    const sixth = files['OEBPS/sessao-6.xhtml'];
    expect(sixth).toContain(
      '<li class="repetida"><p class="item">ticket</p><p class="detalhe">Nota: Comprar antes.</p><p class="detalhe repetida"><a href="sessao-1.xhtml">Palavra já estudada no Conteúdo 1</a></p></li>'
    );
    expect(sixth).toContain('<li><p class="item">bus</p></li>');
    expect(files['OEBPS/sessao-7.xhtml']).toContain(
      '<a href="sessao-2.xhtml">Frase já estudada no Conteúdo 2</a>'
    );
    for (const n of [1, 2, 3, 4, 5]) {
      expect(files[`OEBPS/sessao-${n}.xhtml`]).not.toContain('repetida');
    }
    expect(files['OEBPS/estilo.css']).toContain('li.repetida .item');
  });

  test('origem depois na ordem do Caderno, no idioma da interface', () => {
    const files = epubFiles(reordered, { idiomaInterface: 'fr-FR' });
    expect(files['OEBPS/sessao-1.xhtml']).toContain(
      `<a href="sessao-2.xhtml">${repeatedNotice(TYPES.WORDS, 2, 'fr-FR')}</a>`
    );
    expect(repeatedNotice(TYPES.WORDS, 2, 'fr-FR')).toBe('Mot déjà étudié dans le Contenu 2');
  });
});

describe('recuperação do JSON: o aviso é ignorado (Prompt 11)', () => {
  const sameItems = (rebuilt) => {
    expect(rebuilt.sessoes[5].conteudo.itens).toEqual(['ticket', 'bus', 'Station']);
    expect(rebuilt.sessoes[5].conteudo.notas).toEqual(['Comprar antes.', '', '']);
    expect(rebuilt.sessoes[6].conteudo.itens).toEqual(['Hello.', 'Good morning.']);
  };

  test.each(Object.keys(UI_LANGUAGES))('EPUB com a interface em %s', (language) => {
    const { bytes } = generateNotebookEpub(notebook, {
      zipSync: fflate.zipSync,
      hoje: RECOVERY_TODAY,
      idiomaInterface: language,
    });
    const { caderno: rebuilt } = recoverNotebookFromEpub(bytes, {
      unzipSync: fflate.unzipSync,
      hoje: RECOVERY_TODAY,
    });
    sameItems(rebuilt);
    expect(measureFidelity(notebook, rebuilt).different).toEqual(EXPECTED_DIFFERENCE);
  });

  test.each(LATIN)('PDF com a interface em %s', async (language) => {
    const { bytes } = notebookPdf(notebook, { idiomaInterface: language });
    const { caderno: rebuilt } = await recoverNotebookFromPdf(bytes, {
      pdfjsLib,
      hoje: RECOVERY_TODAY,
    });
    sameItems(rebuilt);
    expect(measureFidelity(notebook, rebuilt).different).toEqual(EXPECTED_DIFFERENCE);
  });
});

describe('ida e volta JSON → PDF/EPUB → reabrir', () => {
  test('PDF completo: o Caderno reaberto é idêntico', async () => {
    const copy = await fullPdfCopy(notebook, RECOVERY_TODAY);
    const { bytes } = notebookPdf(notebook, { copia: copy });
    const { info } = await (await openPdf(bytes)).getMetadata();
    const reopened = await decodeNotebook(info.Keywords, { inflateSync: fflate.inflateSync });
    expect(reopened.caderno).toEqual(notebook);
  });

  test('EPUB completo: o Caderno reaberto é idêntico', async () => {
    const copy = await fullEpubCopy(notebook, RECOVERY_TODAY);
    const files = fflate.unzipSync(
      generateNotebookEpub(notebook, { zipSync: fflate.zipSync, hoje: RECOVERY_TODAY, copia: copy })
        .bytes
    );
    const opf = new TextDecoder().decode(files['OEBPS/content.opf']);
    const marker = opf.match(/<meta property="ap:caderno">([^<]+)<\/meta>/)[1];
    const reopened = await decodeNotebook(marker, { json: files['OEBPS/caderno.json'] });
    expect(reopened.caderno).toEqual(notebook);
  });
});
