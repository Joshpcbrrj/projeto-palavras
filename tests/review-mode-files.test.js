// @vitest-environment node
/**
 * Modo de revisão e "Estudar este conteúdo" nos arquivos (E01): a linha do modo no painel e a
 * marca "Fora do estudo" no sumário do PDF e do EPUB, a ida e volta pela cópia embutida e a
 * recuperação pelas páginas, com e sem perda. Hipótese da etapa: um campo opcional novo
 * atravessa validador, JSON, PDF, EPUB e recuperação sem se perder.
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { JSDOM } from 'jsdom';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, expect, test, vi } from 'vitest';
import { UI_LANGUAGES } from '../js/config.js';
import { translate } from '../js/services/i18n.js';
import {
  buildNotebookEpubFiles,
  generateNotebookEpub,
  generateNotebookEpubFile,
} from '../js/epub/notebook.js';
import { parseEpub } from '../js/epub/importer.js';
import { recoverNotebookFromEpub } from '../js/epub/notebook-recovery.js';
import { generateNotebookDocument, generateNotebookPdf } from '../js/pdf/notebook.js';
import { parsePdf } from '../js/pdf/importer.js';
import { recoverNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { serializeNotebook, validateNotebook } from '../js/study/notebook.js';
import { NOTEBOOK_MODES } from '../js/study/notebook-copy.js';
import {
  OUT_OF_STUDY_MARK,
  REVIEW_MODE_LABEL,
  REVIEW_MODE_TEXTS,
  buildDashboard,
  buildNotebookContent,
  reviewModeText,
} from '../js/study/notebook-content.js';
import { NOTEBOOK_STATUS } from '../js/study/notebook-study.js';
import {
  LOSSES,
  UI_LANGUAGES_WITHOUT_PDF_RECOVERY,
  readOutOfStudy,
  readReviewMode,
  recoveryLabels,
} from '../js/study/notebook-recovery.js';

globalThis.DOMParser ??= new JSDOM().window.DOMParser;
const nativeStructuredClone = globalThis.structuredClone;
globalThis.structuredClone = (value) => nativeStructuredClone(value);
vi.setConfig({ testTimeout: 30000 });

const TODAY = new Date(2026, 11, 5, 10, 30);
const LATIN = Object.keys(UI_LANGUAGES).filter(
  (i) => !UI_LANGUAGES_WITHOUT_PDF_RECOVERY.includes(i)
);
/** Caderno de teste: intervalo de 7 dias; lições 2 e 4 desmarcadas, 3 marcada explicitamente. */
const fixture = validateNotebook(
  JSON.parse(
    readFileSync(new URL('./fixtures/notebook-review-modes.json', import.meta.url), 'utf8')
  )
);
const withMode = (revisao) => {
  const { revisao: _removed, ...rest } = fixture;
  return validateNotebook(revisao ? { ...rest, revisao } : rest);
};
const MODES = [
  ['escada (sem o campo)', undefined],
  ['escada', { modo: 'escada' }],
  ['intervalo de 7 dias', { modo: 'intervalo', dias: 7 }],
  ['intervalo de 1 dia', { modo: 'intervalo', dias: 1 }],
  ['intervalo de 360 dias', { modo: 'intervalo', dias: 360 }],
  ['nenhum', { modo: 'nenhum' }],
];

const epubFiles = (c, options = {}) =>
  buildNotebookEpubFiles(c, { hoje: TODAY, ...options }).arquivos;
const epubBytes = (c, options = {}) =>
  generateNotebookEpub(c, { zipSync: fflate.zipSync, hoje: TODAY, ...options }).bytes;
function pdfBytes(c, options = {}) {
  const { doc } = generateNotebookDocument(c, { jsPDF, rasterize: null, hoje: TODAY, ...options });
  return new Uint8Array(doc.output('arraybuffer'));
}
async function pdfText(bytes) {
  const pdf = await pdfjsLib.getDocument({ data: bytes, verbosity: 0, isEvalSupported: false })
    .promise;
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const page = await pdf.getPage(n);
    pages.push((await page.getTextContent()).items.map((item) => item.str).join(' '));
  }
  return pages.join('\n');
}
const fromEpub = (bytes, options = {}) =>
  recoverNotebookFromEpub(bytes, { unzipSync: fflate.unzipSync, hoje: TODAY, ...options });
const fromPdf = (bytes, options = {}) =>
  recoverNotebookFromPdf(bytes, { pdfjsLib, hoje: TODAY, ...options });
const studyFlags = (c) => c.sessoes.map((s) => s.estudar);
/** O que a recuperação devolve: o padrão sem campo (escada e estudar). */
const expectedMode = (revisao) => (revisao && revisao.modo !== 'escada' ? revisao : undefined);
const EXPECTED_FLAGS = [undefined, false, undefined, false];

describe('painel e sumário', () => {
  test.each([
    [undefined, 'Escada'],
    [{ modo: 'intervalo', dias: 1 }, 'A cada 1 dia'],
    [{ modo: 'intervalo', dias: 30 }, 'A cada 30 dias'],
    [{ modo: 'nenhum' }, 'Sem revisão'],
  ])('linha do modo %j: "%s"', (revisao, text) => {
    expect(reviewModeText(withMode(revisao), 'pt-BR')).toBe(text);
    const reviews = buildDashboard(withMode(revisao), { hoje: TODAY, idiomaInterface: 'pt-BR' })
      .sections[2];
    expect(reviews.lines.at(-1)).toEqual(['Modo de revisão', text]);
  });

  test('Caderno de recordação: só o status e o modo, sem fila nem próxima revisão', () => {
    const lines = (c) =>
      buildDashboard(c, { hoje: TODAY, idiomaInterface: 'pt-BR' }).sections[2].lines;
    expect(lines(withMode({ modo: 'nenhum' }))).toEqual([
      ['Status do caderno', NOTEBOOK_STATUS.recordacao],
      ['Modo de revisão', 'Sem revisão'],
    ]);
    const allOff = validateNotebook({
      ...fixture,
      sessoes: fixture.sessoes.map((s) => ({ ...s, estudar: false })),
    });
    expect(lines(allOff)).toEqual([
      ['Status do caderno', NOTEBOOK_STATUS.recordacao],
      ['Modo de revisão', 'A cada 7 dias'],
    ]);
  });

  test('sumário: "Fora do estudo" nas lições desmarcadas; intervalo do modo nos cabeçalhos', () => {
    const content = buildNotebookContent(fixture, { hoje: TODAY });
    expect(content.sessoes.map((s) => s.marks.map((m) => m.texto))).toEqual([
      ['Atrasada'],
      ['Fora do estudo'],
      ['Atrasada'],
      ['Fora do estudo'],
    ]);
    expect(content.sessoes.map((s) => s.intervaloDias)).toEqual([7, 7, 7, 7]);
    expect(
      buildNotebookContent(withMode(undefined), { hoje: TODAY }).sessoes[0].intervaloDias
    ).toBe(1);
  });

  test('EPUB: a linha no painel e a marca no sumário, em texto', () => {
    const files = epubFiles(fixture);
    expect(files['OEBPS/painel.xhtml']).toContain('<li>Modo de revisão: A cada 7 dias</li>');
    const nav = files['OEBPS/nav.xhtml'];
    expect(
      nav.match(/<span class="marca marca-foraDoEstudo">Fora do estudo<\/span>/g)
    ).toHaveLength(2);
    expect(nav).not.toContain('marca-hoje');
  });

  test('PDF: a linha no painel e a marca no sumário, em texto', async () => {
    const text = await pdfText(pdfBytes(fixture));
    expect(text).toContain('Modo de revisão: A cada 7 dias');
    expect(text.match(/FORA DO ESTUDO/g)).toHaveLength(2);
  });
});

describe('ida e volta pela cópia embutida (Caderno completo)', () => {
  test.each(MODES)('%s: JSON → PDF/EPUB → JSON idêntico', async (_, revisao) => {
    const c = withMode(revisao);
    const json = serializeNotebook(c);
    const pdf = await generateNotebookPdf(c, {
      modo: NOTEBOOK_MODES.FULL,
      hoje: TODAY,
      rasterize: null,
      loadJsPdf: async () => jsPDF,
      loadZip: async () => fflate,
    });
    const fromPdfFile = await parsePdf(pdf.bytes, 'c.pdf', pdfjsLib, {
      loadZip: async () => fflate,
    });
    expect(serializeNotebook(fromPdfFile.caderno)).toBe(json);
    const epub = await generateNotebookEpubFile(c, {
      modo: NOTEBOOK_MODES.FULL,
      hoje: TODAY,
      loadZip: async () => fflate,
    });
    const fromEpubFile = await parseEpub(epub.bytes, 'c.epub', { unzipSync: fflate.unzipSync });
    expect(serializeNotebook(fromEpubFile.caderno)).toBe(json);
  });
});

describe('recuperação pelas páginas', () => {
  test.each(MODES)('EPUB, %s: modo e "Fora do estudo" voltam, sem perda nova', (_, revisao) => {
    const { caderno: rebuilt, losses } = fromEpub(epubBytes(withMode(revisao)));
    expect(rebuilt.revisao).toEqual(expectedMode(revisao));
    expect(studyFlags(rebuilt)).toEqual(EXPECTED_FLAGS);
    expect(losses).not.toContain(LOSSES.reviewMode);
    expect(losses).not.toContain(LOSSES.outOfStudy);
  });

  test.each(MODES)(
    'PDF, %s: modo e "Fora do estudo" voltam, sem perda nova',
    async (_, revisao) => {
      const { caderno: rebuilt, losses } = await fromPdf(pdfBytes(withMode(revisao)));
      expect(rebuilt.revisao).toEqual(expectedMode(revisao));
      expect(studyFlags(rebuilt)).toEqual(EXPECTED_FLAGS);
      expect(losses).not.toContain(LOSSES.reviewMode);
      expect(losses).not.toContain(LOSSES.outOfStudy);
    }
  );

  test.each(Object.keys(UI_LANGUAGES))('EPUB com a interface em %s', (language) => {
    const { caderno: rebuilt } = fromEpub(epubBytes(fixture, { idiomaInterface: language }));
    expect(rebuilt.revisao).toEqual({ modo: 'intervalo', dias: 7 });
    expect(studyFlags(rebuilt)).toEqual(EXPECTED_FLAGS);
  });

  test.each(LATIN)('PDF com a interface em %s', async (language) => {
    const { caderno: rebuilt } = await fromPdf(pdfBytes(fixture, { idiomaInterface: language }));
    expect(rebuilt.revisao).toEqual({ modo: 'intervalo', dias: 7 });
    expect(studyFlags(rebuilt)).toEqual(EXPECTED_FLAGS);
  });

  test('EPUB sem a linha do modo e sem o sumário: as duas perdas, com os padrões', () => {
    const files = fflate.unzipSync(epubBytes(fixture));
    const decode = (path) => new TextDecoder().decode(files[path]);
    files['OEBPS/painel.xhtml'] = fflate.strToU8(
      decode('OEBPS/painel.xhtml').replace(/<li>Modo de revisão: [^<]*<\/li>/, '')
    );
    files['OEBPS/nav.xhtml'] = fflate.strToU8(
      decode('OEBPS/nav.xhtml').replace(/<ol class="sumario">[\s\S]*<\/ol>/, '<ol></ol>')
    );
    const { caderno: rebuilt, losses } = fromEpub(fflate.zipSync(files));
    expect(rebuilt.revisao).toBeUndefined();
    expect(studyFlags(rebuilt)).toEqual([undefined, undefined, undefined, undefined]);
    expect(losses).toContain(LOSSES.reviewMode);
    expect(losses).toContain(LOSSES.outOfStudy);
  });

  test('a lista de perdas sai no idioma pedido', () => {
    const files = fflate.unzipSync(epubBytes(fixture));
    files['OEBPS/painel.xhtml'] = fflate.strToU8(
      new TextDecoder()
        .decode(files['OEBPS/painel.xhtml'])
        .replace(/<li>Modo de revisão: [^<]*<\/li>/, '')
    );
    const { losses } = fromEpub(fflate.zipSync(files), { idioma: 'en-US' });
    expect(losses).toContain(translate(LOSSES.reviewMode, 'en-US'));
    expect(losses).not.toContain(translate(LOSSES.outOfStudy, 'en-US'));
  });
});

describe('leitura do modo e das marcas', () => {
  const r = recoveryLabels('pt-BR');

  test('readReviewMode: cada texto, e null fora dos limites ou desconhecido', () => {
    expect(readReviewMode('Escada', r)).toEqual({ modo: 'escada' });
    expect(readReviewMode('Sem revisão', r)).toEqual({ modo: 'nenhum' });
    expect(readReviewMode('A cada 1 dia', r)).toEqual({ modo: 'intervalo', dias: 1 });
    expect(readReviewMode('a cada  12 dias', r)).toEqual({ modo: 'intervalo', dias: 12 });
    expect(readReviewMode('A cada 0 dias', r)).toBeNull();
    expect(readReviewMode('A cada 361 dias', r)).toBeNull();
    expect(readReviewMode('Outro', r)).toBeNull();
  });

  test('readOutOfStudy: marca na entrada ou na linha seguinte; sem entradas, null', () => {
    expect(
      readOutOfStudy(
        [
          'Sumário',
          'Lição 1 · Palavras · Um 4',
          'Revisar em 2 de dezembro',
          'FORA DO ESTUDO',
          'Lição 2 · Frases · Dois Revisar em 3 de dezembro Fora do estudo',
          'Lição 3 · Frases · Três',
          'ATRASADA PENDENTE',
        ],
        r
      )
    ).toEqual([1, 2]);
    expect(readOutOfStudy(['Lição 1 · Palavras · Um'], r)).toEqual([]);
    expect(readOutOfStudy(['FORA DO ESTUDO', 'Sumário'], r)).toBeNull();
  });
});

describe('textos nos 8 idiomas', () => {
  const texts = [
    REVIEW_MODE_LABEL,
    ...Object.values(REVIEW_MODE_TEXTS),
    OUT_OF_STUDY_MARK,
    NOTEBOOK_STATUS.recordacao,
    LOSSES.reviewMode,
    LOSSES.outOfStudy,
  ];

  test.each(Object.keys(UI_LANGUAGES).filter((l) => l !== 'pt-BR'))('%s', (language) => {
    for (const text of texts) {
      const translated = translate(text, language);
      expect(translated, `${language}: ${text}`).not.toBe(text);
      expect(translated.includes('{n}')).toBe(text.includes('{n}'));
    }
  });
});
