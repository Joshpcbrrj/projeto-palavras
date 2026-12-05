/**
 * Serviço de exportação EPUB: mesma origem de dados do PDF, tradução opcional,
 * avisos com o nome do formato, erros e integração com o projeto.
 */
import { readFileSync } from 'node:fs';
import { unzipSync, zipSync } from 'fflate';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { validarEpub } from './helpers/epub.js';

const { CDN } = await import('../js/config.js');
const { AVISO_SEM_TRADUTOR_EPUB, nomeBaseKit } = await import('../js/services/export.js');
const { exportarMaterialEpub } = await import('../js/services/export-epub.js');
const { chavesDoCatalogo, traduzir } = await import('../js/services/i18n.js');
const { settings } = await import('../js/services/settings.js');
const { ERRO_BIBLIOTECA_EPUB } = await import('../js/epub/libs.js');
const { TIPO_MIME_EPUB } = await import('../js/epub/exporter.js');
const { interpretarEpub } = await import('../js/epub/importer.js');

const HOJE = new Date('2026-12-03T10:20:30.456Z');
const zip = async () => ({ zipSync });

beforeEach(() => {
  localStorage.clear();
  settings._resetar();
});

describe('exportarMaterialEpub', () => {
  test('usa a mesma origem de dados do PDF e baixa um .epub que reabre igual', async () => {
    const baixar = vi.fn();
    const etapas = [];
    const resultado = await exportarMaterialEpub(
      { tipo: 'frases', titulo: 'Aula', idioma: 'en-US', itens: ['Hello.'], traducao: ['Olá.'] },
      {
        traduzir: false,
        carregarZip: zip,
        baixar,
        hoje: HOJE,
        aoEtapa: (etapa) => etapas.push(etapa),
      }
    );
    expect(etapas).toEqual(['Gerando EPUB…']);
    expect(resultado.aviso).toBe('');
    expect(resultado.pacote.traducao).toBeUndefined();
    expect(resultado.nome).toBe(`${nomeBaseKit(resultado.pacote, HOJE)}.epub`);
    const [blob, nome] = baixar.mock.calls[0];
    expect(nome).toBe(resultado.nome);
    expect(blob.type).toBe(TIPO_MIME_EPUB);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    validarEpub(bytes);
    expect(await interpretarEpub(bytes, nome, { unzipSync })).toMatchObject(resultado.pacote);
  });

  test('respeita o nome de arquivo pedido e inclui a tradução existente', async () => {
    const resultado = await exportarMaterialEpub(
      { tipo: 'frases', titulo: 'Aula', idioma: 'en-US', itens: ['Hello.'] },
      {
        traduzir: true,
        conhecidas: new Map([['Hello.', 'Olá.']]),
        nomeArquivo: 'meu.epub',
        carregarZip: zip,
        baixar: vi.fn(),
      }
    );
    expect(resultado.nome).toBe('meu.epub');
    expect(resultado.pacote.traducao).toEqual(['Olá.']);
  });

  test('avisa, no texto do EPUB, quando o tradutor não está disponível', async () => {
    const api = { availability: vi.fn(async () => 'unavailable'), create: vi.fn() };
    const resultado = await exportarMaterialEpub(
      { tipo: 'texto', titulo: 'T', idioma: 'en-US', texto: 'Hello.' },
      { traduzir: true, api, carregarZip: zip, baixar: vi.fn() }
    );
    expect(resultado.aviso).toBe(AVISO_SEM_TRADUTOR_EPUB);
  });

  test('avisa, no texto do EPUB, quando a tradução falha', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const api = {
      availability: vi.fn(async () => 'available'),
      create: vi.fn(async () => ({
        translate: vi.fn(async () => {
          throw new Error('cota');
        }),
      })),
    };
    const resultado = await exportarMaterialEpub(
      { tipo: 'frases', titulo: 'T', idioma: 'en-US', itens: ['Hello.'] },
      { traduzir: true, api, carregarZip: zip, baixar: vi.fn() }
    );
    expect(resultado.aviso).toContain('O EPUB saiu sem a tradução.');
  });

  test('rejeita material vazio sem carregar a biblioteca', async () => {
    const carregarZip = vi.fn(zip);
    await expect(
      exportarMaterialEpub({ tipo: 'frases', itens: [] }, { carregarZip, baixar: vi.fn() })
    ).rejects.toThrow('Não há conteúdo para exportar.');
    expect(carregarZip).not.toHaveBeenCalled();
  });

  test('propaga falha ao carregar a biblioteca', async () => {
    await expect(
      exportarMaterialEpub(
        { tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] },
        {
          traduzir: false,
          carregarZip: async () => {
            throw new Error(ERRO_BIBLIOTECA_EPUB);
          },
          baixar: vi.fn(),
        }
      )
    ).rejects.toThrow(ERRO_BIBLIOTECA_EPUB);
  });
});

describe('integração com o projeto', () => {
  test('a CDN usa a mesma versão fixa do fflate dos testes e é guardada pelo service worker', () => {
    const pacote = JSON.parse(readFileSync('package.json', 'utf8'));
    const versao = pacote.devDependencies.fflate;
    expect(versao).toMatch(/^\d+\.\d+\.\d+$/);
    expect(CDN.fflate).toBe(`https://cdn.jsdelivr.net/npm/fflate@${versao}/esm/browser.js`);
    expect(readFileSync('sw.js', 'utf8')).toContain(`'${CDN.fflate}'`);
  });

  test('botões, mensagens e erros do EPUB existem em todos os idiomas da interface', () => {
    const chaves = [
      '📚 Exportar EPUB',
      '📦 Exportar kit (EPUB + MP3)',
      'Gerando EPUB…',
      'Sumário',
      'Não foi possível baixar o EPUB.',
      'Arraste arquivos EPUB aqui ou clique para escolher',
      'Exportar EPUB combinado',
      'Abra o Aprendendo Palavras, escolha "Revisar arquivo" e selecione este EPUB.',
    ];
    for (const idioma of ['en-US', 'es-ES', 'fr-FR', 'ja-JP', 'zh-CN', 'ru-RU', 'it-IT']) {
      const presentes = new Set(chavesDoCatalogo(idioma));
      for (const chave of chaves) expect(presentes.has(chave)).toBe(true);
      expect(traduzir('Sumário', idioma)).not.toBe('Sumário');
      expect(traduzir('EPUB gerado: aula.epub', idioma)).toContain('aula.epub');
      expect(
        traduzir('"livro.epub" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.', idioma)
      ).toContain('livro.epub');
    }
  });
});
