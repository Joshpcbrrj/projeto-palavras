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

const HOJE = new Date(2026, 11, 5, 18, 56);
const BASE = 'caderno_ingles_2026-12-05_18h56';
const libs = { carregarJsPDF: async () => jsPDF, carregarZip: async () => fflate };
const caderno = createNotebook(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TYPES.PALAVRAS, idioma: 'en-US', itens: ['ticket', 'station'] } },
  { hoje: new Date(2026, 11, 3) }
);
const SEPARADOS = SAVE_OPTIONS.SEPARADOS;
const SO_CADERNO = SAVE_OPTIONS.SO_CADERNO;
const ambos = [NOTEBOOK_FORMATS.EPUB, NOTEBOOK_FORMATS.PDF];

/** Marcador do Caderno dentro de um PDF gerado pelo jsPDF (propriedade Keywords). */
const marcadorDoPdf = (bytes) =>
  readNotebookMarker(new TextDecoder('latin1').decode(bytes).match(/\/Keywords \(([^)]*)\)/)[1]);
const marcadorDoEpub = (bytes) =>
  readNotebookMarker(new TextDecoder().decode(fflate.unzipSync(bytes)['OEBPS/content.opf']));

describe('escolha dos arquivos', () => {
  test('separados: o JSON primeiro e depois os formatos, na ordem PDF e EPUB', () => {
    expect(filesForOption({ jeito: SEPARADOS, formatos: ambos })).toEqual(['json', 'pdf', 'epub']);
    expect(filesForOption({ jeito: SEPARADOS, formatos: [] })).toEqual(['json']);
  });

  test('só o Caderno: sem o JSON; sem formato, nenhum arquivo', () => {
    expect(filesForOption({ jeito: SO_CADERNO, formatos: ambos })).toEqual(['pdf', 'epub']);
    expect(filesForOption({ jeito: SO_CADERNO, formatos: [] })).toEqual([]);
  });

  test('o JSON puro tem botão próprio nos dois jeitos (Decisão 21h)', () => {
    expect(buttonsForOption({ jeito: SO_CADERNO, formatos: ambos })).toEqual([
      'json',
      'pdf',
      'epub',
    ]);
    expect(buttonsForOption({ jeito: SO_CADERNO, formatos: [] })).toEqual(['json']);
    expect(buttonsForOption({ jeito: SEPARADOS, formatos: [NOTEBOOK_FORMATS.EPUB] })).toEqual([
      'json',
      'epub',
    ]);
  });

  test('o aviso de baixar separados aparece só quando a escolha é só o Caderno', () => {
    expect(needsSeparateFilesNotice(SO_CADERNO)).toBe(true);
    expect(needsSeparateFilesNotice(SEPARADOS)).toBe(false);
    expect(modeForOption(SO_CADERNO)).toBe(NOTEBOOK_MODES.COMPLETO);
    expect(modeForOption(SEPARADOS)).toBe(NOTEBOOK_MODES.LEVE);
  });
});

describe('gerarArquivoCaderno', () => {
  test('JSON com o nome-base e o conteúdo serializado', async () => {
    const json = await generateNotebookFile(caderno, JSON_FILE, { hoje: HOJE });
    expect(json).toMatchObject({ nome: `${BASE}.json`, tipo: 'application/json', avisos: [] });
    expect(validateNotebook(new TextDecoder().decode(json.bytes))).toEqual(caderno);
  });

  test('PDF e EPUB leves no jeito separado e completos no só o Caderno', async () => {
    const opcoes = { hoje: HOJE, ...libs };
    const pdfLeve = await generateNotebookFile(caderno, 'pdf', { ...opcoes, jeito: SEPARADOS });
    expect(pdfLeve).toMatchObject({ nome: `${BASE}.pdf`, tipo: 'application/pdf' });
    expect(marcadorDoPdf(pdfLeve.bytes).modo).toBe('leve');
    const pdfCompleto = await generateNotebookFile(caderno, 'pdf', {
      ...opcoes,
      jeito: SO_CADERNO,
    });
    expect(marcadorDoPdf(pdfCompleto.bytes).modo).toBe('completo');

    const epubLeve = await generateNotebookFile(caderno, 'epub', opcoes);
    expect(epubLeve).toMatchObject({ nome: `${BASE}.epub`, tipo: 'application/epub+zip' });
    expect(marcadorDoEpub(epubLeve.bytes).modo).toBe('leve');
    const epubCompleto = await generateNotebookFile(caderno, 'epub', {
      ...opcoes,
      jeito: SO_CADERNO,
    });
    expect(marcadorDoEpub(epubCompleto.bytes).modo).toBe('completo');
  });

  test('arquivo desconhecido é recusado', async () => {
    await expect(generateNotebookFile(caderno, 'docx', { hoje: HOJE })).rejects.toThrow('docx');
  });
});

describe('ZIP com todos os arquivos', () => {
  test('separados: JSON, PDF e EPUB leves com o mesmo nome-base', async () => {
    const zip = await generateNotebookZip(
      caderno,
      { jeito: SEPARADOS, formatos: ambos },
      {
        hoje: HOJE,
        ...libs,
      }
    );
    expect(zip.nome).toBe(`${BASE}.zip`);
    expect(zip.arquivos).toEqual([`${BASE}.json`, `${BASE}.pdf`, `${BASE}.epub`]);
    const conteudo = fflate.unzipSync(zip.bytes);
    expect(Object.keys(conteudo)).toEqual(zip.arquivos);
    expect(validateNotebook(new TextDecoder().decode(conteudo[`${BASE}.json`]))).toEqual(caderno);
    expect(marcadorDoPdf(conteudo[`${BASE}.pdf`]).modo).toBe('leve');
    expect(marcadorDoEpub(conteudo[`${BASE}.epub`]).modo).toBe('leve');
  });

  test('só o Caderno: só o formato escolhido, completo, sem o JSON', async () => {
    const zip = await generateNotebookZip(
      caderno,
      { jeito: SO_CADERNO, formatos: [NOTEBOOK_FORMATS.EPUB] },
      { hoje: HOJE, ...libs }
    );
    const conteudo = fflate.unzipSync(zip.bytes);
    expect(Object.keys(conteudo)).toEqual([`${BASE}.epub`]);
    expect(marcadorDoEpub(conteudo[`${BASE}.epub`]).modo).toBe('completo');
  });

  test('sem nenhum arquivo, o ZIP não é gerado', async () => {
    await expect(
      generateNotebookZip(caderno, { jeito: SO_CADERNO, formatos: [] }, { hoje: HOJE, ...libs })
    ).rejects.toThrow('Escolha pelo menos um formato do Caderno.');
  });
});

describe('baixar', () => {
  test('botão por arquivo e ZIP entregam o Blob com o nome e o tipo certos', async () => {
    const baixar = vi.fn();
    const json = await downloadNotebookFile(caderno, 'json', { hoje: HOJE, baixar });
    expect(json).toEqual({ nome: `${BASE}.json`, avisos: [] });
    expect(baixar.mock.calls[0][0].type).toBe('application/json');
    expect(baixar.mock.calls[0][1]).toBe(`${BASE}.json`);

    const zip = await downloadNotebookZip(
      caderno,
      { jeito: SEPARADOS, formatos: [] },
      {
        hoje: HOJE,
        baixar,
        ...libs,
      }
    );
    expect(zip).toEqual({
      nome: `${BASE}.zip`,
      avisos: [],
      arquivos: [`${BASE}.json`],
      faltaram: [],
    });
    expect(baixar.mock.calls[1][0].type).toBe('application/zip');
  });

  test('falha no download vira erro claro', async () => {
    const baixar = () => {
      throw new Error('bloqueado');
    };
    await expect(downloadNotebookFile(caderno, 'json', { baixar })).rejects.toThrow(
      NOTEBOOK_DOWNLOAD_ERROR
    );
  });
});
