import { expect, test, vi } from 'vitest';
import { getFflate } from '../js/files/compression.js';
import { createMaterial, openNotebookEntry, parseText } from '../js/files/importer.js';
import { NotebookError } from '../js/study/notebook.js';

vi.mock('../js/config.js', async (original) => {
  const config = await original();
  return { ...config, CDN: { ...config.CDN, fflate: 'fflate' } };
});

test('o carregador padrão abre a biblioteca e preserva os bytes ao compactar', async () => {
  const { deflateSync, inflateSync } = await getFflate();
  const bytes = new TextEncoder().encode('Caderno de música 🎵');
  expect(inflateSync(deflateSync(bytes))).toEqual(bytes);
});

test('a leitura propaga falhas que não indicam uma cópia quebrada', async () => {
  for (const error of [new Error('sem rede'), new NotebookError('versão inválida', 'versao')]) {
    const loadZip = async () => {
      throw error;
    };
    await expect(openNotebookEntry({ data: 'abc' }, 'a.pdf', { loadZip })).rejects.toBe(error);
  }
});

test('material inválido não abre e um bloco antigo vazio ainda permite ler o texto livre', () => {
  expect(createMaterial({ tipo: 'texto', texto: '' }, { fileName: 'vazio.txt' })).toBeNull();
  const text = '=== CONTEUDO ===';
  expect(parseText(text, 'rascunho.txt')).toMatchObject({ origin: 'texto-livre', texto: text });
});
