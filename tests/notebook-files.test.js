// @vitest-environment node
/**
 * Download dos arquivos do Caderno (P10): o `.shn`, o JSON, o PDF e o EPUB leves, um arquivo por
 * vez ou o ZIP, com o mesmo nome-base.
 */
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { describe, expect, test, vi } from 'vitest';
import { TYPES } from '../js/config.js';
import {
  JSON_FILE,
  SHN_FILE,
  NOTEBOOK_DOWNLOAD_ERROR,
  NOTEBOOK_FORMATS,
  downloadNotebookFile,
  downloadNotebookZip,
  generateNotebookFile,
  generateNotebookZip,
} from '../js/services/notebook-files.js';
import { readShn } from '../js/files/shn.js';
import { createNotebook, validateNotebook } from '../js/study/notebook.js';
import { readNotebookMarker } from '../js/study/notebook-copy.js';

const TODAY = new Date(2026, 11, 5, 18, 56);
const BASE = 'caderno_ingles';
const libs = { loadJsPdf: async () => jsPDF, loadZip: async () => fflate };
const notebook = createNotebook(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['ticket', 'station'] } },
  { hoje: new Date(2026, 11, 3) }
);
const both = [NOTEBOOK_FORMATS.PDF, NOTEBOOK_FORMATS.EPUB];

/** Marcador do Caderno dentro de um PDF gerado pelo jsPDF (propriedade Keywords). */
const pdfMarker = (bytes) =>
  readNotebookMarker(new TextDecoder('latin1').decode(bytes).match(/\/Keywords \(([^)]*)\)/)[1]);
const epubMarker = (bytes) =>
  readNotebookMarker(new TextDecoder().decode(fflate.unzipSync(bytes)['OEBPS/content.opf']));

describe('generateNotebookFile', () => {
  test('JSON com o nome-base e o conteúdo serializado', async () => {
    const json = await generateNotebookFile(notebook, JSON_FILE, { hoje: TODAY });
    expect(json).toMatchObject({ nome: `${BASE}.json`, tipo: 'application/json', notices: [] });
    expect(validateNotebook(new TextDecoder().decode(json.bytes))).toEqual(notebook);
  });

  test('.shn com o nome-base e o mesmo Caderno, inclusive a capa', async () => {
    const cover =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    const withCover = validateNotebook({ ...notebook, imagemCapa: cover });
    const shn = await generateNotebookFile(withCover, SHN_FILE, { hoje: TODAY, ...libs });
    expect(shn).toMatchObject({
      nome: `${BASE}.shn`,
      tipo: 'application/vnd.skillhnotes+zip',
      notices: [],
    });
    expect((await readShn(shn.bytes, fflate)).caderno).toEqual(withCover);
  });

  test('PDF e EPUB saem leves, sem a cópia dos dados', async () => {
    const options = { hoje: TODAY, ...libs };
    const pdf = await generateNotebookFile(notebook, 'pdf', options);
    expect(pdf).toMatchObject({ nome: `${BASE}.pdf`, tipo: 'application/pdf' });
    expect(pdfMarker(pdf.bytes).modo).toBe('leve');
    const epub = await generateNotebookFile(notebook, 'epub', options);
    expect(epub).toMatchObject({ nome: `${BASE}.epub`, tipo: 'application/epub+zip' });
    expect(epubMarker(epub.bytes).modo).toBe('leve');
  });

  test('arquivo desconhecido é recusado', async () => {
    await expect(generateNotebookFile(notebook, 'docx', { hoje: TODAY })).rejects.toThrow('docx');
  });
});

describe('ZIP com todos os arquivos', () => {
  test('o .shn primeiro, depois o PDF e o EPUB leves, com o mesmo nome-base', async () => {
    const zip = await generateNotebookZip(notebook, both, {
      hoje: TODAY,
      ...libs,
    });
    expect(zip.nome).toBe(`${BASE}.zip`);
    expect(zip.arquivos).toEqual([`${BASE}.shn`, `${BASE}.pdf`, `${BASE}.epub`]);
    const content = fflate.unzipSync(zip.bytes);
    expect(Object.keys(content)).toEqual(zip.arquivos);
    expect((await readShn(content[`${BASE}.shn`], fflate)).caderno).toEqual(notebook);
    expect(pdfMarker(content[`${BASE}.pdf`]).modo).toBe('leve');
    expect(epubMarker(content[`${BASE}.epub`]).modo).toBe('leve');
  });

  test('só com o formato pedido: o .shn vai sempre', async () => {
    const zip = await generateNotebookZip(notebook, [NOTEBOOK_FORMATS.EPUB], {
      hoje: TODAY,
      ...libs,
    });
    expect(Object.keys(fflate.unzipSync(zip.bytes))).toEqual([`${BASE}.shn`, `${BASE}.epub`]);
  });

  test('sem o .shn, o ZIP não sai: ele é o arquivo que guarda o Caderno', async () => {
    const invalid = { ...notebook, sessoes: [] };
    await expect(
      generateNotebookZip(invalid, both, { hoje: TODAY, nomeBase: BASE, ...libs })
    ).rejects.toThrow();
  });
});

describe('baixar', () => {
  test('botão por arquivo e ZIP entregam o Blob com o nome e o tipo certos', async () => {
    const download = vi.fn();
    const json = await downloadNotebookFile(notebook, 'json', { hoje: TODAY, baixar: download });
    expect(json).toEqual({ nome: `${BASE}.json`, notices: [] });
    expect(download.mock.calls[0][0].type).toBe('application/json');
    expect(download.mock.calls[0][1]).toBe(`${BASE}.json`);

    const zip = await downloadNotebookZip(notebook, [], {
      hoje: TODAY,
      baixar: download,
      ...libs,
    });
    expect(zip).toEqual({
      nome: `${BASE}.zip`,
      notices: [],
      arquivos: [`${BASE}.shn`],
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
