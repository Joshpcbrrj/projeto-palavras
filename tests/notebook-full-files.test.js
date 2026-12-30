// @vitest-environment node
/**
 * O PDF e o EPUB completos já baixados continuam abrindo até a 4.0.0 (Decisão 110). Os arquivos de
 * `fixtures/` saíram do gerador da 3.55.0, a última versão que fazia o completo: não podem ser
 * gerados de novo.
 */
import { readFileSync } from 'node:fs';
import * as fflate from 'fflate';
import { JSDOM } from 'jsdom';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { expect, test } from 'vitest';
import { parseEpub } from '../js/epub/importer.js';
import { parsePdf } from '../js/pdf/importer.js';

const nativeStructuredClone = globalThis.structuredClone;
// Avoid transfer-list incompatibility in PDF.js's loopback worker under Node's test runner.
globalThis.structuredClone = (value) => nativeStructuredClone(value);
globalThis.DOMParser ??= new JSDOM().window.DOMParser;

const fixture = (extension) =>
  readFileSync(new URL(`./fixtures/caderno-completo-3.55.0.${extension}`, import.meta.url));
const NOTEBOOK = JSON.parse(fixture('json'));

const readers = {
  pdf: (bytes) => parsePdf(bytes, 'c.pdf', pdfjsLib, { loadZip: async () => fflate }),
  epub: (bytes) => parseEpub(bytes, 'c.epub', { unzipSync: fflate.unzipSync }),
};

test.each(Object.keys(readers))(
  '%s completo da 3.55.0 abre com o Caderno inteiro',
  async (kind) => {
    const entry = await readers[kind](new Uint8Array(fixture(kind)));
    expect(entry).toMatchObject({ arquivo: 'completo', id: NOTEBOOK.id });
    expect(entry.caderno).toEqual(NOTEBOOK);
  }
);
