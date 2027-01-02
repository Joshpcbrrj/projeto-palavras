/**
 * "Repetir só o que faltou" (Decisão 126e): o que faltou na primeira passada e o resumo da rodada.
 */
import { describe, expect, test } from 'vitest';
import { missedItems, roundSummary, roundMessage } from '../js/study/practice-round.js';

const items = ['a', 'b', 'c', 'd'];

describe('O que faltou na primeira passada', () => {
  test('entram os marcados "Revisar" e os errados, na ordem da sessão', () => {
    const marks = new Map([
      [0, 'entendi'],
      [2, 'revisar'],
      [3, null],
    ]);
    expect(missedItems({ items, marks, answers: new Map() })).toEqual(['c']);

    const answers = new Map([
      [3, false],
      [1, false],
      [0, true],
    ]);
    expect(missedItems({ items, marks: new Map(), answers })).toEqual(['b', 'd']);
  });

  test('sem marca nem resposta, nada faltou', () => {
    expect(missedItems({ items, marks: new Map(), answers: new Map() })).toEqual([]);
  });
});

describe('Resumo da rodada', () => {
  test('o que não foi respondido e o que foi pulado continuam faltando', () => {
    const answers = new Map([
      [0, true],
      [1, false],
    ]);
    expect(roundSummary({ items, marks: new Map(), answers })).toEqual({
      hits: 1,
      total: 4,
      left: ['b', 'c', 'd'],
    });

    const marks = new Map([
      [0, 'entendi'],
      [1, 'revisar'],
      [2, null],
    ]);
    expect(roundSummary({ items, marks, answers: new Map() }).left).toEqual(['b', 'c', 'd']);
  });

  test('o texto segue o modo e o número do que falta', () => {
    const message = (hits, left, listening) =>
      roundMessage({ hits, total: hits + left, left: Array(left).fill('x') }, listening);
    expect(message(3, 1, false)).toBe('Você acertou 3 de 4. Ainda falta 1.');
    expect(message(1, 2, false)).toBe('Você acertou 1 de 3. Ainda faltam 2.');
    expect(message(3, 1, true)).toBe('Você entendeu 3 de 4. Ainda falta 1.');
    expect(message(1, 2, true)).toBe('Você entendeu 1 de 3. Ainda faltam 2.');
    expect(message(2, 0, false)).toBe('Você acertou tudo nesta rodada.');
    expect(message(2, 0, true)).toBe('Você entendeu tudo nesta rodada.');
  });
});
