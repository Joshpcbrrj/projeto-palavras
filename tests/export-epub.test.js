/**
 * Serviço de exportação EPUB: mesma origem de dados do PDF, tradução opcional,
 * avisos com o nome do formato, erros e integração com o projeto.
 */
import { readFileSync } from 'node:fs';
import { unzipSync, zipSync } from 'fflate';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { validateEpub } from './helpers/epub.js';

const { CDN } = await import('../js/config.js');
const { NO_TRANSLATOR_NOTICE_EPUB, kitBaseName } = await import('../js/services/export.js');
const { exportMaterialEpub } = await import('../js/services/export-epub.js');
const { catalogKeys, translate } = await import('../js/services/i18n.js');
const { settings } = await import('../js/services/settings.js');
const { EPUB_LIBRARY_ERROR } = await import('../js/files/compression.js');
const { EPUB_MIME_TYPE } = await import('../js/epub/exporter.js');
const { parseEpub } = await import('../js/epub/importer.js');

const TODAY = new Date('2026-12-03T10:20:30.456Z');
const zip = async () => ({ zipSync });

beforeEach(() => {
  localStorage.clear();
  settings._reset();
});

describe('exportMaterialEpub', () => {
  test('usa a mesma origem de dados do PDF e baixa um .epub que reabre igual', async () => {
    const download = vi.fn();
    const steps = [];
    const result = await exportMaterialEpub(
      { tipo: 'frases', titulo: 'Aula', idioma: 'en-US', itens: ['Hello.'], traducao: ['Olá.'] },
      {
        translate: false,
        loadZip: zip,
        baixar: download,
        hoje: TODAY,
        onStep: (step) => steps.push(step),
      }
    );
    expect(steps).toEqual(['Gerando EPUB…']);
    expect(result.aviso).toBe('');
    expect(result.pacote.traducao).toBeUndefined();
    expect(result.nome).toBe(`${kitBaseName(result.pacote, TODAY)}.epub`);
    const [blob, name] = download.mock.calls[0];
    expect(name).toBe(result.nome);
    expect(blob.type).toBe(EPUB_MIME_TYPE);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    validateEpub(bytes);
    expect(await parseEpub(bytes, name, { unzipSync })).toMatchObject(result.pacote);
  });

  test('respeita o nome de arquivo pedido e inclui a tradução existente', async () => {
    const result = await exportMaterialEpub(
      { tipo: 'frases', titulo: 'Aula', idioma: 'en-US', itens: ['Hello.'] },
      {
        translate: true,
        known: new Map([['Hello.', 'Olá.']]),
        fileName: 'meu.epub',
        loadZip: zip,
        baixar: vi.fn(),
      }
    );
    expect(result.nome).toBe('meu.epub');
    expect(result.pacote.traducao).toEqual(['Olá.']);
  });

  test('avisa, no texto do EPUB, quando o tradutor não está disponível', async () => {
    const api = { availability: vi.fn(async () => 'unavailable'), create: vi.fn() };
    const result = await exportMaterialEpub(
      { tipo: 'texto', titulo: 'T', idioma: 'en-US', texto: 'Hello.' },
      { translate: true, api, loadZip: zip, baixar: vi.fn() }
    );
    expect(result.aviso).toBe(NO_TRANSLATOR_NOTICE_EPUB);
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
    const result = await exportMaterialEpub(
      { tipo: 'frases', titulo: 'T', idioma: 'en-US', itens: ['Hello.'] },
      { translate: true, api, loadZip: zip, baixar: vi.fn() }
    );
    expect(result.aviso).toContain('O EPUB saiu sem a tradução.');
  });

  test('rejeita material vazio sem carregar a biblioteca', async () => {
    const loadZip = vi.fn(zip);
    await expect(
      exportMaterialEpub({ tipo: 'frases', itens: [] }, { loadZip, baixar: vi.fn() })
    ).rejects.toThrow('Não há conteúdo para exportar.');
    expect(loadZip).not.toHaveBeenCalled();
  });

  test('propaga falha ao carregar a biblioteca', async () => {
    await expect(
      exportMaterialEpub(
        { tipo: 'frases', titulo: 'F', idioma: 'en-US', itens: ['A.'] },
        {
          translate: false,
          loadZip: async () => {
            throw new Error(EPUB_LIBRARY_ERROR);
          },
          baixar: vi.fn(),
        }
      )
    ).rejects.toThrow(EPUB_LIBRARY_ERROR);
  });
});

describe('integração com o projeto', () => {
  test('a CDN usa a mesma versão fixa do fflate dos testes e é guardada pelo service worker', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    const version = pkg.devDependencies.fflate;
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(CDN.fflate).toBe(`https://cdn.jsdelivr.net/npm/fflate@${version}/esm/browser.js`);
    expect(readFileSync('sw.js', 'utf8')).toContain(`'${CDN.fflate}'`);
  });

  test('botões, mensagens e erros do EPUB existem em todos os idiomas da interface', () => {
    const keys = [
      '📚 Exportar EPUB',
      '📦 Exportar kit (EPUB + MP3)',
      'Gerando EPUB…',
      'Sumário',
      'Não foi possível baixar o EPUB.',
      'Arraste arquivos EPUB aqui ou clique para escolher',
      'Exportar EPUB combinado',
      'Abra o Aprendendo Palavras, escolha "Ler" > "EPUB" e selecione este arquivo.',
    ];
    for (const language of ['en-US', 'es-ES', 'fr-FR', 'ja-JP', 'zh-CN', 'ru-RU', 'it-IT']) {
      const present = new Set(catalogKeys(language));
      for (const key of keys) expect(present.has(key)).toBe(true);
      expect(translate('Sumário', language)).not.toBe('Sumário');
      expect(translate('EPUB gerado: aula.epub', language)).toContain('aula.epub');
      expect(
        translate('"livro.epub" é um EPUB. Use a área de EPUB logo abaixo para abri-lo.', language)
      ).toContain('livro.epub');
    }
  });
});
