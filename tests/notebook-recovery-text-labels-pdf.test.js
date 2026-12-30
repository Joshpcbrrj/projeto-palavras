// @vitest-environment node
/**
 * Refazer o Caderno a partir do PDF: o texto da pessoa igual à legenda "REVISAR: …" ou à
 * descrição da tradução não some, e a nota refeita longa demais volta inteira. Os testes são
 * os mesmos do EPUB (`tests/helpers/recovery-text-labels.js`), com o PDF gerado pelo app.
 */
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { describe, vi } from 'vitest';
import { generateNotebookDocument } from '../js/pdf/notebook.js';
import { extractNotebookFromPdf } from '../js/pdf/notebook-recovery.js';
import { RECOVERY_TODAY } from './helpers/notebook-recovery.js';
import { recoveryTextTests } from './helpers/recovery-text-labels.js';

vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => pdfjsLib,
}));
vi.setConfig({ testTimeout: 60000 });

async function pdfOf(notebook) {
  const { doc } = generateNotebookDocument(notebook, {
    jsPDF,
    rasterize: null,
    hoje: RECOVERY_TODAY,
  });
  const pdf = await pdfjsLib.getDocument({
    data: new Uint8Array(doc.output('arraybuffer')),
    verbosity: 0,
  }).promise;
  try {
    return await extractNotebookFromPdf(pdf);
  } finally {
    pdf.destroy();
  }
}

describe('PDF', () => recoveryTextTests(pdfOf));
