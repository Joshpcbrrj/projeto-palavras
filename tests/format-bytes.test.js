// @vitest-environment node
/**
 * Bytes congelados dos arquivos gerados (Prompt 16).
 *
 * Os instantâneos foram gravados antes da troca dos identificadores para o inglês: o JSON do
 * Caderno, a cópia embutida, o pacote dos materiais, o progresso, os arquivos de texto dos
 * EPUBs, o conteúdo dos PDFs e o TSV têm de sair idênticos. Mudar um instantâneo é mudar um
 * formato, o que exige uma versão nova do marcador (ver os docs/FORMATO-*.md).
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { describe, expect, test } from 'vitest';
import { encodePackage, decodePackage, validatePackage } from '../js/pdf/format.js';
import { generatePdfDocument } from '../js/pdf/exporter.js';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { buildEpubFiles } from '../js/epub/exporter.js';
import { buildNotebookEpubFiles } from '../js/epub/notebook.js';
import { compactNotebookJson, serializeNotebook, validateNotebook } from '../js/study/notebook.js';
import { NOTEBOOK_MODES, prepareNotebookCopy } from '../js/study/notebook-copy.js';
import { createProgress, parseProgress, serializeProgress } from '../js/study/progress.js';
import { generateAnkiTsv } from '../js/services/tsv.js';

const HOJE = new Date(Date.UTC(2026, 11, 5, 12));
const CADERNO = JSON.parse(
  readFileSync(new URL('./fixtures/recovery/notebook.json', import.meta.url), 'utf8')
);
const PACOTES = CADERNO.sessoes.map((sessao) => sessao.conteudo);

/** Texto dos arquivos de um EPUB, sem os binários (capa). */
function textosEpub(arquivos) {
  return Object.fromEntries(
    Object.entries(arquivos)
      .filter(([, conteudo]) => typeof conteudo === 'string')
      .sort(([a], [b]) => a.localeCompare(b))
  );
}

/** PDF sem o que muda a cada geração (data de criação e identificador do arquivo). */
function textoPdf(doc) {
  return doc
    .output()
    .replace(/\/CreationDate \([^)]*\)/g, '/CreationDate ()')
    .replace(/\/ModDate \([^)]*\)/g, '/ModDate ()')
    .replace(/\/ID \[[^\]]*\]/g, '/ID []');
}

describe('formatos: bytes idênticos aos de antes da troca dos identificadores', () => {
  test('JSON do Caderno, formatado e compacto', () => {
    expect(serializeNotebook(CADERNO)).toMatchSnapshot();
    expect(compactNotebookJson(CADERNO)).toMatchSnapshot();
    expect(JSON.parse(compactNotebookJson(CADERNO))).toEqual(validateNotebook(CADERNO));
  });

  test('cópia do Caderno: leve, completa no PDF e completa no EPUB', async () => {
    const leve = await prepareNotebookCopy(CADERNO, { modo: NOTEBOOK_MODES.LEVE, hoje: HOJE });
    const pdf = await prepareNotebookCopy(CADERNO, {
      modo: NOTEBOOK_MODES.COMPLETO,
      formato: 'pdf',
      hoje: HOJE,
      deflateSync: fflate.deflateSync,
    });
    const epub = await prepareNotebookCopy(CADERNO, {
      modo: NOTEBOOK_MODES.COMPLETO,
      formato: 'epub',
      hoje: HOJE,
    });
    expect({ leve, pdf, epub }).toMatchSnapshot();
  });

  test('pacote de cada material, codificado e de volta', () => {
    for (const pacote of PACOTES) {
      const codificado = encodePackage(validatePackage(pacote));
      expect(codificado).toMatchSnapshot();
      expect(decodePackage(codificado)).toEqual(validatePackage(pacote));
    }
  });

  test('progresso de cada material, gerado e lido de volta', () => {
    for (const pacote of PACOTES) {
      const progresso = createProgress({ dados: pacote, agora: HOJE });
      const json = serializeProgress(progresso);
      expect(json).toMatchSnapshot();
      expect(serializeProgress(parseProgress(json))).toBe(json);
    }
  });

  test('arquivos de texto do EPUB de cada material e do Caderno', () => {
    for (const pacote of PACOTES) {
      expect(textosEpub(buildEpubFiles(validatePackage(pacote), { hoje: HOJE }))).toMatchSnapshot();
    }
    const { arquivos } = buildNotebookEpubFiles(CADERNO, {
      hoje: HOJE,
      idiomaInterface: 'pt-BR',
    });
    expect(textosEpub(arquivos)).toMatchSnapshot();
  });

  test('conteúdo do PDF de cada material e do Caderno', () => {
    for (const pacote of PACOTES) {
      const doc = generatePdfDocument(validatePackage(pacote), {
        jsPDF,
        rasterizar: null,
        hoje: HOJE,
      });
      expect(textoPdf(doc)).toMatchSnapshot();
    }
    const { doc } = generateNotebookDocument(CADERNO, {
      jsPDF,
      rasterizar: null,
      hoje: HOJE,
      idiomaInterface: 'pt-BR',
    });
    expect(textoPdf(doc)).toMatchSnapshot();
  });

  test('TSV do Anki', () => {
    const pacote = PACOTES.find((p) => p.itens?.length);
    expect(generateAnkiTsv(pacote)).toMatchSnapshot();
  });
});
