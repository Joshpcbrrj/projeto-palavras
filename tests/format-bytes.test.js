// @vitest-environment node
/**
 * Bytes congelados dos arquivos gerados (Prompt 16).
 *
 * Os instantâneos foram gravados antes da troca dos identificadores para o inglês: o JSON do
 * Caderno, a cópia embutida, o pacote dos materiais, o progresso, os arquivos de texto dos
 * EPUBs, o conteúdo dos PDFs e o TSV têm de sair idênticos. Mudar um instantâneo é mudar um
 * formato, o que exige uma versão nova do marcador (ver os docs/FORMATO-*.md). Só a versão do
 * app, que muda a cada lançamento, sai trocada por `<versão>`.
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { describe, expect, test } from 'vitest';
import { encodePackage, decodePackage, validatePackage } from '../js/contracts/package.js';
import { generatePdfDocument } from '../js/pdf/exporter.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { buildEpubFiles } from '../js/epub/exporter.js';
import { buildNotebookEpubFiles } from '../js/epub/notebook.js';
import { compactNotebookJson, serializeNotebook, validateNotebook } from '../js/study/notebook.js';
import { NOTEBOOK_MODES, prepareNotebookCopy } from '../js/study/notebook-copy.js';
import { createProgress, parseProgress, serializeProgress } from '../js/study/progress.js';
import { generateAnkiTsv } from '../js/services/tsv.js';
import { APP } from '../js/config.js';

const TODAY = new Date(Date.UTC(2026, 11, 5, 12));
const NOTEBOOK = JSON.parse(
  readFileSync(new URL('./fixtures/recovery/notebook.json', import.meta.url), 'utf8')
);
const PACKAGES = NOTEBOOK.sessoes.map((session) => session.conteudo);
const APP_VERSION = `${APP.nome} ${APP.versao}`;
const withoutVersion = (text) => text.replaceAll(APP_VERSION, `${APP.nome} <versão>`);

/** Texto dos arquivos de um EPUB, sem os binários (capa). */
function epubTexts(files) {
  return Object.fromEntries(
    Object.entries(files)
      .filter(([, content]) => typeof content === 'string')
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, content]) => [name, withoutVersion(content)])
  );
}

/** PDF sem o que muda a cada geração (data de criação e identificador do arquivo) nem a versão. */
function pdfText(doc) {
  return withoutVersion(doc.output())
    .replace(/\/CreationDate \([^)]*\)/g, '/CreationDate ()')
    .replace(/\/ModDate \([^)]*\)/g, '/ModDate ()')
    .replace(/\/ID \[[^\]]*\]/g, '/ID []');
}

describe('formatos: bytes idênticos aos de antes da troca dos identificadores', () => {
  test('JSON do Caderno, formatado e compacto', () => {
    expect(serializeNotebook(NOTEBOOK)).toMatchSnapshot();
    expect(compactNotebookJson(NOTEBOOK)).toMatchSnapshot();
    expect(JSON.parse(compactNotebookJson(NOTEBOOK))).toEqual(validateNotebook(NOTEBOOK));
  });

  test('cópia do Caderno: leve, completa no PDF e completa no EPUB', async () => {
    const light = await prepareNotebookCopy(NOTEBOOK, { modo: NOTEBOOK_MODES.LIGHT, hoje: TODAY });
    const pdf = await prepareNotebookCopy(NOTEBOOK, {
      modo: NOTEBOOK_MODES.FULL,
      formato: 'pdf',
      hoje: TODAY,
      deflateSync: fflate.deflateSync,
    });
    const epub = await prepareNotebookCopy(NOTEBOOK, {
      modo: NOTEBOOK_MODES.FULL,
      formato: 'epub',
      hoje: TODAY,
    });
    expect({ leve: light, pdf, epub }).toMatchSnapshot();
  });

  test('pacote de cada material, codificado e de volta', () => {
    for (const pkg of PACKAGES) {
      const encoded = encodePackage(validatePackage(pkg));
      expect(encoded).toMatchSnapshot();
      expect(decodePackage(encoded)).toEqual(validatePackage(pkg));
    }
  });

  test('progresso de cada material, gerado e lido de volta', () => {
    for (const pkg of PACKAGES) {
      const progress = createProgress({ data: pkg, now: TODAY });
      const json = serializeProgress(progress);
      expect(json).toMatchSnapshot();
      expect(serializeProgress(parseProgress(json))).toBe(json);
    }
  });

  test('arquivos de texto do EPUB de cada material e do Caderno', () => {
    for (const pkg of PACKAGES) {
      expect(epubTexts(buildEpubFiles(validatePackage(pkg), { hoje: TODAY }))).toMatchSnapshot();
    }
    const { arquivos: files } = buildNotebookEpubFiles(NOTEBOOK, {
      hoje: TODAY,
      idiomaInterface: 'pt-BR',
    });
    expect(epubTexts(files)).toMatchSnapshot();
  });

  test('conteúdo do PDF de cada material e do Caderno', () => {
    for (const pkg of PACKAGES) {
      const doc = generatePdfDocument(validatePackage(pkg), {
        jsPDF,
        rasterize: null,
        hoje: TODAY,
      });
      expect(pdfText(doc)).toMatchSnapshot();
    }
    const { doc } = generateNotebookDocument(NOTEBOOK, {
      jsPDF,
      rasterize: null,
      hoje: TODAY,
      idiomaInterface: 'pt-BR',
    });
    expect(pdfText(doc)).toMatchSnapshot();
  });

  test('TSV do Anki', () => {
    const pkg = PACKAGES.find((p) => p.itens?.length);
    expect(generateAnkiTsv(pkg)).toMatchSnapshot();
  });
});
