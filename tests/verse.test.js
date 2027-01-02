import { describe, expect, test } from 'vitest';
import { LESSON_TYPES } from '../js/config.js';
import {
  expandTabs,
  hasChords,
  hasSectionTitles,
  isChordLine,
  textLayout,
} from '../js/text/verse.js';

describe('títulos de seção por tipo de conteúdo', () => {
  test('só os tipos de prosa têm títulos; sem tipo (Idiomas), como sempre', () => {
    const withTitles = Object.values(LESSON_TYPES).filter(hasSectionTitles);
    expect(withTitles.sort()).toEqual(
      ['documentacao', 'frases', 'livre', 'palavras', 'texto', 'traduzido', 'trecho'].sort()
    );
    expect(hasSectionTitles(undefined)).toBe(true);
  });
});

describe('linha de acordes', () => {
  test.each([
    'G              C',
    '  Am   F7M  C/G  G7(9/13)',
    'Bm7(b5)  E7(#9)  A7+  Dsus4  Cadd9  F#m7/C#',
    'B♭  E♭maj7  Gº  Bdim',
    '| G  D | Em  C | (2x)',
    '[G]  (D7)',
    'Em',
    'A',
  ])('reconhece "%s"', (line) => expect(isChordLine(line)).toBe(true));

  test.each([
    '',
    '   ',
    'O sol entrou pela janela',
    'E a vida segue',
    'A casa',
    'Do you',
    'Go',
    'Add',
    '| - |',
    'Refrão:',
  ])('não confunde "%s"', (line) => expect(isChordLine(line)).toBe(false));
});

describe('texto com acordes', () => {
  test.each([
    'G              C\nO sol entrou',
    'D7\nO sol entrou',
    'Am F\nO sol entrou',
    'F#\r\nO sol entrou',
  ])('é cifra: %j', (text) => expect(hasChords(text)).toBe(true));

  // Versos curtos que também são nomes de acordes não bastam sozinhos.
  test.each(['Em\nalgum lugar', 'A\nE\nvida', 'Am\nMorgen', 'A B C\nIt is easy', '', null])(
    'não é cifra: %j',
    (text) => expect(hasChords(text)).toBe(false)
  );
});

describe('desenho do texto', () => {
  const chords = 'G      C\nO sol entrou';
  test('só a Letra vira cifra, e só com acordes', () => {
    expect(textLayout(chords, 'letra')).toEqual({ titulos: false, cifra: true });
    expect(textLayout('O sol entrou', 'letra')).toEqual({ titulos: false, cifra: false });
    expect(textLayout(chords, 'poema')).toEqual({ titulos: false, cifra: false });
    expect(textLayout(chords, undefined)).toEqual({ titulos: true, cifra: false });
  });

  test('a tabulação vira espaços até a próxima coluna de 8', () => {
    expect(expandTabs('G\tC')).toBe('G       C');
    expect(expandTabs('12345678\tC')).toBe('12345678        C');
    expect(expandTabs('G  C')).toBe('G  C');
  });
});
