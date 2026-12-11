/**
 * Resultado do estudo (telas Estudo e Texto): progresso por item com 'forte' para "Entendi"
 * e 'fraca' para "Revisar", marcações da escuta e marcações dos trechos do Texto.
 */
import { describe, expect, test } from 'vitest';
import {
  LISTENING_MARKS,
  togglePassageMark,
  markedItems,
  selectionItems,
  savedListeningMarks,
  studyMode,
  markLevel,
  sessionProgress,
  itemsProgress,
  listeningMarkValue,
} from '../js/study/study-result.js';

const today = new Date(2026, 11, 10, 12, 0);
const { UNDERSTOOD, REVISAR: REVIEW, SKIP } = LISTENING_MARKS;

describe('marcações da escuta', () => {
  test('nível: "Revisar" é fraca, "Entendi" é forte', () => {
    expect(markLevel(REVIEW)).toBe('fraca');
    expect(markLevel(UNDERSTOOD)).toBe('forte');
  });

  test('"Pular" apaga a marcação; as outras ficam', () => {
    expect(listeningMarkValue(SKIP)).toBeNull();
    expect(listeningMarkValue(REVIEW)).toBe(REVIEW);
  });

  test('itens de cada marcação, na ordem da sessão', () => {
    const marks = new Map([
      [0, UNDERSTOOD],
      [1, REVIEW],
      [2, null],
      [3, UNDERSTOOD],
    ]);
    expect(markedItems(['a', 'b', 'c', 'd'], marks, UNDERSTOOD)).toEqual(['a', 'd']);
    expect(markedItems(['a', 'b', 'c', 'd'], marks, REVIEW)).toEqual(['b']);
  });

  test('salvas: só os itens marcados, com o índice', () => {
    const marks = new Map([
      [0, UNDERSTOOD],
      [1, null],
      [4, REVIEW],
    ]);
    expect(savedListeningMarks(marks)).toEqual([
      { indice: 0, marcacao: UNDERSTOOD },
      { indice: 4, marcacao: REVIEW },
    ]);
  });
});

describe('sessionProgress', () => {
  const previous = new Map([
    ['a', { revisadoEm: '2026-11-01', revisarEm: '2026-11-08', nivel: 'forte' }],
    ['z', { revisadoEm: '2026-11-01', revisarEm: '2026-11-02', nivel: 'fraca' }],
  ]);

  test('"Entendi" volta no intervalo escolhido, como forte; "Revisar" em 1 dia, como fraca', () => {
    const progress = sessionProgress({
      anterior: previous,
      marks: new Map([
        [0, UNDERSTOOD],
        [1, REVIEW],
        [2, null],
        [9, UNDERSTOOD],
      ]),
      lessonItems: ['a', 'b', 'c'],
      dias: 7,
      hoje: today,
    });
    expect(progress.get('a')).toEqual({
      revisadoEm: '2026-12-10',
      revisarEm: '2026-12-17',
      nivel: 'forte',
    });
    expect(progress.get('b')).toEqual({
      revisadoEm: '2026-12-10',
      revisarEm: '2026-12-11',
      nivel: 'fraca',
    });
    expect(progress.has('c')).toBe(false);
    expect(progress.get('z')).toBe(previous.get('z'));
    expect(previous.get('a').revisarEm).toBe('2026-11-08');
  });

  test('sem intervalo escolhido, "Entendi" volta em 1 dia', () => {
    const progress = sessionProgress({
      anterior: new Map(),
      marks: new Map([[0, UNDERSTOOD]]),
      lessonItems: ['a'],
      dias: 0,
      hoje: today,
    });
    expect(progress.get('a').revisarEm).toBe('2026-12-11');
  });

  test('sem data, usa a de agora', () => {
    const progress = sessionProgress({
      anterior: new Map(),
      marks: new Map([[0, REVIEW]]),
      lessonItems: ['a'],
    });
    expect(progress.get('a').nivel).toBe('fraca');
  });
});

test('itemsProgress: na ordem dos itens; sem nenhum progresso, sem o campo', () => {
  const progress = new Map([['b', { nivel: 'forte' }]]);
  expect(itemsProgress(['a', 'b'], progress)).toEqual([null, { nivel: 'forte' }]);
  expect(itemsProgress(['a'], progress)).toBeUndefined();
});

test('selectionItems segue a escolha do cartão de exportação', () => {
  const groups = { revisar: ['r'], understood: ['e'], vistos: ['v'], todos: ['t'] };
  expect(selectionItems('revisar', groups)).toEqual(['r']);
  expect(selectionItems('entendi', groups)).toEqual(['e']);
  expect(selectionItems('vistos', groups)).toEqual(['v']);
  expect(selectionItems('todos', groups)).toEqual(['t']);
});

test('studyMode: quiz, ditado, escuta ativa, shadowing ou flashcards', () => {
  expect(studyMode({ quiz: true, ditado: true })).toBe('quiz');
  expect(studyMode({ ditado: true, activeListening: true })).toBe('ditado');
  expect(studyMode({ activeListening: true })).toBe('escuta-ativa');
  expect(studyMode({ activeListening: true, shadowing: true })).toBe('shadowing');
  expect(studyMode({ shadowing: true })).toBe('flashcards');
});

test('togglePassageMark marca e desmarca sem alterar o conjunto recebido', () => {
  const initial = new Set([2]);
  const marked = togglePassageMark(initial, 5);
  expect(marked).toEqual({ marks: new Set([2, 5]), marked: true });
  const unmarked = togglePassageMark(marked.marks, 2);
  expect(unmarked).toEqual({ marks: new Set([5]), marked: false });
  expect(initial).toEqual(new Set([2]));
});
