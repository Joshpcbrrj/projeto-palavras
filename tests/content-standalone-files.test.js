// @vitest-environment node
/**
 * O conteúdo avulso no PDF (o EPUB em content-standalone-epub.test.js) (Prompt 3, 1b; questão 3 da parte): o cabeçalho com o tipo
 * ("DIÁRIO"), os campos antes do texto, sem o checklist da revisão, com a dica "Abrir conteúdo
 * salvo", e a ida e volta idêntica pelo pacote embutido. PDF e EPUB andam juntos.
 */
import { describe, expect, test, vi } from 'vitest';
import { jsPDF } from 'jspdf';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createPackage } from '../js/contracts/package.js';
import { generatePdfDocument } from '../js/pdf/exporter.js';
import { extractPdfText, parsePdf } from '../js/pdf/importer.js';
import { contentPackage, newContent } from '../js/study/content-editor.js';

vi.mock('../js/pdf/libs.js', async () => ({ getJsPdf: async () => (await import('jspdf')).jsPDF }));
const nativeStructuredClone = globalThis.structuredClone;
globalThis.structuredClone = (value) => nativeStructuredClone(value);

const TODAY = new Date(2026, 11, 18);
const diary = () =>
  contentPackage({
    ...newContent('diario', { idioma: 'pt-BR', hoje: TODAY }),
    titulo: 'Meu dia',
    texto: 'Fui à praia.',
  });
const pdfBytes = (pkg) =>
  Uint8Array.from(
    new Uint8Array(
      generatePdfDocument(pkg, { jsPDF, rasterize: null, hoje: TODAY }).output('arraybuffer')
    )
  );

describe('PDF do conteúdo avulso', () => {
  test('cabeçalho com o tipo, a data antes do texto, sem checklist e com a dica de abrir', async () => {
    const pkg = diary();
    const pdf = await pdfjsLib.getDocument({ data: pdfBytes(pkg), verbosity: 0 }).promise;
    const text = await extractPdfText(pdf);
    expect(text).toContain('DIÁRIO');
    expect(text).toContain('Data: 2026-12-18');
    expect(text.indexOf('Data: 2026-12-18')).toBeLessThan(text.indexOf('Fui à praia.'));
    expect(text).not.toContain('Checklist da revisão');
    expect(text).toContain('Como abrir este arquivo');
    expect(text).toContain('Abrir conteúdo salvo');
  });

  test('reabre com o mesmo pacote (ida e volta idêntica)', async () => {
    const pkg = diary();
    const { fileName: _f, origin, ...back } = await parsePdf(pdfBytes(pkg), 'a.pdf', pdfjsLib);
    expect(origin).toBe('pacote');
    expect(back).toEqual(pkg);
  });

  test('um material de Idiomas mantém o checklist e orienta a escolher Ler e PDF', async () => {
    const pkg = createPackage({ tipo: 'palavras', idioma: 'en-US', itens: ['ticket'] });
    const pdf = await pdfjsLib.getDocument({ data: pdfBytes(pkg), verbosity: 0 }).promise;
    const text = await extractPdfText(pdf);
    expect(text).toContain('Checklist da revisão');
    expect(text).toContain('"Ler" > "PDF"');
    expect(text).not.toContain('Revisar arquivo');
    expect(text).not.toContain('Abrir conteúdo salvo');
  });
});
