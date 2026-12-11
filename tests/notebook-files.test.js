// @vitest-environment node
/**
 * Download dos arquivos do Caderno (P10): jeito separado (JSON e Caderno leve) ou só o
 * Caderno completo, ZIP com todos os arquivos e um arquivo por vez, com o mesmo nome-base.
 */
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { describe, expect, test, vi } from 'vitest';
import { TYPES } from '../js/config.js';
import {
  JSON_FILE,
  NOTEBOOK_DOWNLOAD_ERROR,
  NOTEBOOK_FORMATS,
  SAVE_OPTIONS,
  filesForOption,
  buttonsForOption,
  downloadNotebookFile,
  downloadNotebookZip,
  generateNotebookFile,
  generateNotebookZip,
  modeForOption,
  needsSeparateFilesNotice,
} from '../js/services/notebook-files.js';
import { createNotebook, validateNotebook } from '../js/study/notebook.js';
import { NOTEBOOK_MODES, readNotebookMarker } from '../js/study/notebook-copy.js';

const TODAY = new Date(2026, 11, 5, 18, 56);
const BASE = 'caderno_ingles_2026-12-05_18h56';
const libs = { loadJsPdf: async () => jsPDF, loadZip: async () => fflate };
const notebook = createNotebook(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['ticket', 'station'] } },
  { hoje: new Date(2026, 11, 3) }
);
const SEPARATE = SAVE_OPTIONS.SEPARATE;
const NOTEBOOK_ONLY = SAVE_OPTIONS.NOTEBOOK_ONLY;
const both = [NOTEBOOK_FORMATS.EPUB, NOTEBOOK_FORMATS.PDF];

/** Marcador do Caderno dentro de um PDF gerado pelo jsPDF (propriedade Keywords). */
const pdfMarker = (bytes) =>
  readNotebookMarker(new TextDecoder('latin1').decode(bytes).match(/\/Keywords \(([^)]*)\)/)[1]);
const epubMarker = (bytes) =>
  readNotebookMarker(new TextDecoder().decode(fflate.unzipSync(bytes)['OEBPS/content.opf']));

describe('escolha dos arquivos', () => {
  test('separados: o JSON primeiro e depois os formatos, na ordem PDF e EPUB', () => {
    expect(filesForOption({ option: SEPARATE, formats: both })).toEqual(['json', 'pdf', 'epub']);
    expect(filesForOption({ option: SEPARATE, formats: [] })).toEqual(['json']);
  });

  test('só o Caderno: sem o JSON; sem formato, nenhum arquivo', () => {
    expect(filesForOption({ option: NOTEBOOK_ONLY, formats: both })).toEqual(['pdf', 'epub']);
    expect(filesForOption({ option: NOTEBOOK_ONLY, formats: [] })).toEqual([]);
  });

  test('o JSON puro tem botão próprio nos dois jeitos (Decisão 21h)', () => {
    expect(buttonsForOption({ option: NOTEBOOK_ONLY, formats: both })).toEqual([
      'json',
      'pdf',
      'epub',
    ]);
    expect(buttonsForOption({ option: NOTEBOOK_ONLY, formats: [] })).toEqual(['json']);
    expect(buttonsForOption({ option: SEPARATE, formats: [NOTEBOOK_FORMATS.EPUB] })).toEqual([
      'json',
      'epub',
    ]);
  });

  test('o aviso de baixar separados aparece só quando a escolha é só o Caderno', () => {
    expect(needsSeparateFilesNotice(NOTEBOOK_ONLY)).toBe(true);
    expect(needsSeparateFilesNotice(SEPARATE)).toBe(false);
    expect(modeForOption(NOTEBOOK_ONLY)).toBe(NOTEBOOK_MODES.FULL);
    expect(modeForOption(SEPARATE)).toBe(NOTEBOOK_MODES.LIGHT);
  });
});

describe('generateNotebookFile', () => {
  test('JSON com o nome-base e o conteúdo serializado', async () => {
    const json = await generateNotebookFile(notebook, JSON_FILE, { hoje: TODAY });
    expect(json).toMatchObject({ nome: `${BASE}.json`, tipo: 'application/json', notices: [] });
    expect(validateNotebook(new TextDecoder().decode(json.bytes))).toEqual(notebook);
  });

  test('PDF e EPUB leves no jeito separado e completos no só o Caderno', async () => {
    const options = { hoje: TODAY, ...libs };
    const lightPdf = await generateNotebookFile(notebook, 'pdf', { ...options, option: SEPARATE });
    expect(lightPdf).toMatchObject({ nome: `${BASE}.pdf`, tipo: 'application/pdf' });
    expect(pdfMarker(lightPdf.bytes).modo).toBe('leve');
    const fullPdf = await generateNotebookFile(notebook, 'pdf', {
      ...options,
      option: NOTEBOOK_ONLY,
    });
    expect(pdfMarker(fullPdf.bytes).modo).toBe('completo');

    const lightEpub = await generateNotebookFile(notebook, 'epub', options);
    expect(lightEpub).toMatchObject({ nome: `${BASE}.epub`, tipo: 'application/epub+zip' });
    expect(epubMarker(lightEpub.bytes).modo).toBe('leve');
    const fullEpub = await generateNotebookFile(notebook, 'epub', {
      ...options,
      option: NOTEBOOK_ONLY,
    });
    expect(epubMarker(fullEpub.bytes).modo).toBe('completo');
  });

  test('arquivo desconhecido é recusado', async () => {
    await expect(generateNotebookFile(notebook, 'docx', { hoje: TODAY })).rejects.toThrow('docx');
  });
});

describe('ZIP com todos os arquivos', () => {
  test('separados: JSON, PDF e EPUB leves com o mesmo nome-base', async () => {
    const zip = await generateNotebookZip(
      notebook,
      { option: SEPARATE, formats: both },
      {
        hoje: TODAY,
        ...libs,
      }
    );
    expect(zip.nome).toBe(`${BASE}.zip`);
    expect(zip.arquivos).toEqual([`${BASE}.json`, `${BASE}.pdf`, `${BASE}.epub`]);
    const content = fflate.unzipSync(zip.bytes);
    expect(Object.keys(content)).toEqual(zip.arquivos);
    expect(validateNotebook(new TextDecoder().decode(content[`${BASE}.json`]))).toEqual(notebook);
    expect(pdfMarker(content[`${BASE}.pdf`]).modo).toBe('leve');
    expect(epubMarker(content[`${BASE}.epub`]).modo).toBe('leve');
  });

  test('só o Caderno: só o formato escolhido, completo, sem o JSON', async () => {
    const zip = await generateNotebookZip(
      notebook,
      { option: NOTEBOOK_ONLY, formats: [NOTEBOOK_FORMATS.EPUB] },
      { hoje: TODAY, ...libs }
    );
    const content = fflate.unzipSync(zip.bytes);
    expect(Object.keys(content)).toEqual([`${BASE}.epub`]);
    expect(epubMarker(content[`${BASE}.epub`]).modo).toBe('completo');
  });

  test('sem nenhum arquivo, o ZIP não é gerado', async () => {
    await expect(
      generateNotebookZip(
        notebook,
        { option: NOTEBOOK_ONLY, formats: [] },
        { hoje: TODAY, ...libs }
      )
    ).rejects.toThrow('Escolha pelo menos um formato do Caderno.');
  });
});

describe('baixar', () => {
  test('botão por arquivo e ZIP entregam o Blob com o nome e o tipo certos', async () => {
    const download = vi.fn();
    const json = await downloadNotebookFile(notebook, 'json', { hoje: TODAY, baixar: download });
    expect(json).toEqual({ nome: `${BASE}.json`, notices: [] });
    expect(download.mock.calls[0][0].type).toBe('application/json');
    expect(download.mock.calls[0][1]).toBe(`${BASE}.json`);

    const zip = await downloadNotebookZip(
      notebook,
      { option: SEPARATE, formats: [] },
      {
        hoje: TODAY,
        baixar: download,
        ...libs,
      }
    );
    expect(zip).toEqual({
      nome: `${BASE}.zip`,
      notices: [],
      arquivos: [`${BASE}.json`],
      missing: [],
    });
    expect(download.mock.calls[1][0].type).toBe('application/zip');
  });

  test('falha no download vira erro claro', async () => {
    const download = () => {
      throw new Error('bloqueado');
    };
    await expect(downloadNotebookFile(notebook, 'json', { baixar: download })).rejects.toThrow(
      NOTEBOOK_DOWNLOAD_ERROR
    );
  });
});
