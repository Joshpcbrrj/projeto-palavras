import { describe, expect, test } from 'vitest';
import { generateAnkiTsv } from '../js/services/tsv.js';

describe('exportação TSV para Anki', () => {
  test('mantém frente, tradução e contexto em UTF-8 sem colunas deslocadas', () => {
    const arquivo = generateAnkiTsv({
      itens: ['coração', 'apple'],
      traducao: ['heart', 'maçã'],
      contextos: ['Meu coração está bem.', 'I ate an apple.'],
    });

    expect(arquivo).toBe(
      '\uFEFFFrente\tVerso\tContexto\n' +
        'coração\theart\tMeu coração está bem.\n' +
        'apple\tmaçã\tI ate an apple.\n'
    );
  });

  test('limpa quebras e abas que poderiam criar colunas falsas', () => {
    expect(generateAnkiTsv({ itens: ['two\twords\nhere'] })).toContain('two words here\t\t\n');
  });

  test('rejeita lista vazia', () => {
    expect(() => generateAnkiTsv()).toThrow('Não há itens');
  });
});
