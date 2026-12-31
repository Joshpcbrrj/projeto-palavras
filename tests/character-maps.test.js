import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import './helpers/pdfjs.js';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { CDN } from '../js/config.js';
import { CHARACTER_MAP_HASHES } from '../js/pdf/character-map-hashes.js';
import { characterMapUrl, createCharacterMaps } from '../js/pdf/character-maps.js';
import { readExternalFile } from '../js/services/external-file.js';
import { checkFile } from '../js/services/file-check.js';
import { CHARACTER_MAP_FILES, readLibrary } from '../scripts/cdn-check.js';
import { CJK_PDFS, cjkPdfFile, pdfFile } from './helpers/external-files.js';

const sri = (bytes) => `sha256-${createHash('sha256').update(bytes).digest('base64')}`;
/** Como o navegador: recusa o arquivo que não tem o hash pedido. */
const cdn = (change = (bytes) => bytes) =>
  vi.fn(async (url, { integrity }) => {
    const bytes = change(await readLibrary(url));
    if (sri(bytes) !== integrity) throw new TypeError('Failed to fetch');
    return new Response(bytes);
  });
const read = (bytes) =>
  readExternalFile(new File([bytes], 'livro.pdf'), { loadPdfJs: async () => pdfjsLib });
const japanese = () => cjkPdfFile(CJK_PDFS['japonês em Unicode'].pdf);
const NO_MAP =
  'Não foi possível baixar a tabela de caracteres para ler "livro.pdf". Verifique sua conexão e abra o arquivo de novo.';

vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => pdfjsLib,
}));

beforeEach(() => vi.stubGlobal('fetch', cdn()));
afterEach(() => vi.unstubAllGlobals());

describe('PDF que depende das tabelas de caracteres', () => {
  test.each(Object.entries(CJK_PDFS))('%s: lê o texto', async (_, { pdf, text }) => {
    const opened = await read(cjkPdfFile(pdf));
    expect(opened.material.texto).toBe(text);
    expect(opened.doc.parts[0].text).toBe(text);
    opened.close();
  });

  test('só as tabelas do PDF são pedidas, sem nada do arquivo no pedido', async () => {
    (await read(japanese())).close();
    expect(fetch.mock.calls.map(([url]) => url).sort()).toEqual([
      characterMapUrl('Adobe-Japan1-UCS2'),
      characterMapUrl('UniJIS-UCS2-H'),
    ]);
    for (const [, options] of fetch.mock.calls) expect(Object.keys(options)).toEqual(['integrity']);
  });

  test('um PDF comum não pede nenhuma', async () => {
    (await read(pdfFile([['Hello there']]))).close();
    expect(fetch).not.toHaveBeenCalled();
  });

  test.each([
    ['sem rede', async () => Promise.reject(new TypeError('Failed to fetch'))],
    ['CDN fora do ar', async () => new Response('', { status: 503 })],
    ['tabela adulterada', cdn((bytes) => Buffer.concat([bytes, Buffer.from('x')]))],
  ])('%s: pede para conferir a conexão, e não diz que é digitalizado', async (_, request) => {
    vi.stubGlobal('fetch', request);
    await expect(read(japanese())).rejects.toThrow(NO_MAP);
  });

  test('no "Verificar arquivo", é falha da conferência, e não defeito do arquivo', async () => {
    vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('Failed to fetch')));
    await expect(checkFile(new File([japanese()], 'livro.pdf'))).rejects.toThrow(NO_MAP);
  });

  test('uma falha não fica guardada: abrir de novo funciona', async () => {
    vi.stubGlobal('fetch', async () => Promise.reject(new TypeError('Failed to fetch')));
    await expect(read(japanese())).rejects.toThrow(NO_MAP);
    vi.stubGlobal('fetch', cdn());
    (await read(japanese())).close();
  });
});

describe('lista das tabelas', () => {
  test('são as do pacote do pdf.js, na mesma versão e com o hash de cada uma', async () => {
    const folder = path.resolve('node_modules/pdfjs-dist/cmaps');
    const files = readdirSync(folder).filter((name) => name.endsWith('.bcmap'));
    const hashes = files.map((name) => [
      name.replace('.bcmap', ''),
      sri(readFileSync(path.join(folder, name))).replace('sha256-', ''),
    ]);
    expect(CHARACTER_MAP_HASHES).toEqual(Object.fromEntries(hashes));
    const [version] = CDN.pdfjs.match(/pdfjs-dist@[\d.]+\//);
    expect(characterMapUrl('H')).toBe(`https://cdn.jsdelivr.net/npm/${version}cmaps/H.bcmap`);
    expect(Object.keys(CHARACTER_MAP_FILES)).toHaveLength(files.length);
  });

  test('um nome fora da lista não é pedido', async () => {
    const maps = createCharacterMaps();
    await expect(new maps.Reader().fetch({ name: '../x' })).rejects.toThrow('../x');
    expect(fetch).not.toHaveBeenCalled();
    expect(maps.failed).toBe(false);
  });
});
