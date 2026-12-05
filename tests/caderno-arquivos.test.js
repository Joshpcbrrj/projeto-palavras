// @vitest-environment node
/**
 * Download dos arquivos do Caderno (P10): jeito separado (JSON e Caderno leve) ou só o
 * Caderno completo, ZIP com todos os arquivos e um arquivo por vez, com o mesmo nome-base.
 */
import * as fflate from 'fflate';
import { jsPDF } from 'jspdf';
import { describe, expect, test, vi } from 'vitest';
import { TIPOS } from '../js/config.js';
import {
  ARQUIVO_JSON,
  ERRO_DOWNLOAD_CADERNO,
  FORMATOS_CADERNO,
  JEITOS_GUARDAR,
  arquivosDoJeito,
  botoesDoJeito,
  baixarArquivoCaderno,
  baixarZipCaderno,
  gerarArquivoCaderno,
  gerarZipCaderno,
  modoDoJeito,
  pedeAvisoSeparados,
} from '../js/services/caderno-arquivos.js';
import { criarNovoCaderno, validarCaderno } from '../js/study/caderno.js';
import { MODOS_CADERNO, lerMarcadorCaderno } from '../js/study/caderno-copia.js';

const HOJE = new Date(2026, 11, 5, 18, 56);
const BASE = 'caderno_ingles_2026-12-05_18h56';
const libs = { carregarJsPDF: async () => jsPDF, carregarZip: async () => fflate };
const caderno = criarNovoCaderno(
  { titulo: 'Inglês', idioma: 'en-US' },
  { conteudo: { tipo: TIPOS.PALAVRAS, idioma: 'en-US', itens: ['ticket', 'station'] } },
  { hoje: new Date(2026, 11, 3) }
);
const SEPARADOS = JEITOS_GUARDAR.SEPARADOS;
const SO_CADERNO = JEITOS_GUARDAR.SO_CADERNO;
const ambos = [FORMATOS_CADERNO.EPUB, FORMATOS_CADERNO.PDF];

/** Marcador do Caderno dentro de um PDF gerado pelo jsPDF (propriedade Keywords). */
const marcadorDoPdf = (bytes) =>
  lerMarcadorCaderno(new TextDecoder('latin1').decode(bytes).match(/\/Keywords \(([^)]*)\)/)[1]);
const marcadorDoEpub = (bytes) =>
  lerMarcadorCaderno(new TextDecoder().decode(fflate.unzipSync(bytes)['OEBPS/content.opf']));

describe('escolha dos arquivos', () => {
  test('separados: o JSON primeiro e depois os formatos, na ordem PDF e EPUB', () => {
    expect(arquivosDoJeito({ jeito: SEPARADOS, formatos: ambos })).toEqual(['json', 'pdf', 'epub']);
    expect(arquivosDoJeito({ jeito: SEPARADOS, formatos: [] })).toEqual(['json']);
  });

  test('só o Caderno: sem o JSON; sem formato, nenhum arquivo', () => {
    expect(arquivosDoJeito({ jeito: SO_CADERNO, formatos: ambos })).toEqual(['pdf', 'epub']);
    expect(arquivosDoJeito({ jeito: SO_CADERNO, formatos: [] })).toEqual([]);
  });

  test('o JSON puro tem botão próprio nos dois jeitos (Decisão 21h)', () => {
    expect(botoesDoJeito({ jeito: SO_CADERNO, formatos: ambos })).toEqual(['json', 'pdf', 'epub']);
    expect(botoesDoJeito({ jeito: SO_CADERNO, formatos: [] })).toEqual(['json']);
    expect(botoesDoJeito({ jeito: SEPARADOS, formatos: [FORMATOS_CADERNO.EPUB] })).toEqual([
      'json',
      'epub',
    ]);
  });

  test('o aviso de baixar separados aparece só quando a escolha é só o Caderno', () => {
    expect(pedeAvisoSeparados(SO_CADERNO)).toBe(true);
    expect(pedeAvisoSeparados(SEPARADOS)).toBe(false);
    expect(modoDoJeito(SO_CADERNO)).toBe(MODOS_CADERNO.COMPLETO);
    expect(modoDoJeito(SEPARADOS)).toBe(MODOS_CADERNO.LEVE);
  });
});

describe('gerarArquivoCaderno', () => {
  test('JSON com o nome-base e o conteúdo serializado', async () => {
    const json = await gerarArquivoCaderno(caderno, ARQUIVO_JSON, { hoje: HOJE });
    expect(json).toMatchObject({ nome: `${BASE}.json`, tipo: 'application/json', avisos: [] });
    expect(validarCaderno(new TextDecoder().decode(json.bytes))).toEqual(caderno);
  });

  test('PDF e EPUB leves no jeito separado e completos no só o Caderno', async () => {
    const opcoes = { hoje: HOJE, ...libs };
    const pdfLeve = await gerarArquivoCaderno(caderno, 'pdf', { ...opcoes, jeito: SEPARADOS });
    expect(pdfLeve).toMatchObject({ nome: `${BASE}.pdf`, tipo: 'application/pdf' });
    expect(marcadorDoPdf(pdfLeve.bytes).modo).toBe('leve');
    const pdfCompleto = await gerarArquivoCaderno(caderno, 'pdf', { ...opcoes, jeito: SO_CADERNO });
    expect(marcadorDoPdf(pdfCompleto.bytes).modo).toBe('completo');

    const epubLeve = await gerarArquivoCaderno(caderno, 'epub', opcoes);
    expect(epubLeve).toMatchObject({ nome: `${BASE}.epub`, tipo: 'application/epub+zip' });
    expect(marcadorDoEpub(epubLeve.bytes).modo).toBe('leve');
    const epubCompleto = await gerarArquivoCaderno(caderno, 'epub', {
      ...opcoes,
      jeito: SO_CADERNO,
    });
    expect(marcadorDoEpub(epubCompleto.bytes).modo).toBe('completo');
  });

  test('arquivo desconhecido é recusado', async () => {
    await expect(gerarArquivoCaderno(caderno, 'docx', { hoje: HOJE })).rejects.toThrow('docx');
  });
});

describe('ZIP com todos os arquivos', () => {
  test('separados: JSON, PDF e EPUB leves com o mesmo nome-base', async () => {
    const zip = await gerarZipCaderno(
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
    expect(validarCaderno(new TextDecoder().decode(conteudo[`${BASE}.json`]))).toEqual(caderno);
    expect(marcadorDoPdf(conteudo[`${BASE}.pdf`]).modo).toBe('leve');
    expect(marcadorDoEpub(conteudo[`${BASE}.epub`]).modo).toBe('leve');
  });

  test('só o Caderno: só o formato escolhido, completo, sem o JSON', async () => {
    const zip = await gerarZipCaderno(
      caderno,
      { jeito: SO_CADERNO, formatos: [FORMATOS_CADERNO.EPUB] },
      { hoje: HOJE, ...libs }
    );
    const conteudo = fflate.unzipSync(zip.bytes);
    expect(Object.keys(conteudo)).toEqual([`${BASE}.epub`]);
    expect(marcadorDoEpub(conteudo[`${BASE}.epub`]).modo).toBe('completo');
  });

  test('sem nenhum arquivo, o ZIP não é gerado', async () => {
    await expect(
      gerarZipCaderno(caderno, { jeito: SO_CADERNO, formatos: [] }, { hoje: HOJE, ...libs })
    ).rejects.toThrow('Escolha pelo menos um formato do Caderno.');
  });
});

describe('baixar', () => {
  test('botão por arquivo e ZIP entregam o Blob com o nome e o tipo certos', async () => {
    const baixar = vi.fn();
    const json = await baixarArquivoCaderno(caderno, 'json', { hoje: HOJE, baixar });
    expect(json).toEqual({ nome: `${BASE}.json`, avisos: [] });
    expect(baixar.mock.calls[0][0].type).toBe('application/json');
    expect(baixar.mock.calls[0][1]).toBe(`${BASE}.json`);

    const zip = await baixarZipCaderno(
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
    await expect(baixarArquivoCaderno(caderno, 'json', { baixar })).rejects.toThrow(
      ERRO_DOWNLOAD_CADERNO
    );
  });
});
