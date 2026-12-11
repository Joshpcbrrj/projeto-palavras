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

const hoje = new Date(2026, 11, 10, 12, 0);
const { ENTENDI, REVISAR, PULAR } = LISTENING_MARKS;

describe('marcações da escuta', () => {
  test('nível: "Revisar" é fraca, "Entendi" é forte', () => {
    expect(markLevel(REVISAR)).toBe('fraca');
    expect(markLevel(ENTENDI)).toBe('forte');
  });

  test('"Pular" apaga a marcação; as outras ficam', () => {
    expect(listeningMarkValue(PULAR)).toBeNull();
    expect(listeningMarkValue(REVISAR)).toBe(REVISAR);
  });

  test('itens de cada marcação, na ordem da sessão', () => {
    const marcacoes = new Map([
      [0, ENTENDI],
      [1, REVISAR],
      [2, null],
      [3, ENTENDI],
    ]);
    expect(markedItems(['a', 'b', 'c', 'd'], marcacoes, ENTENDI)).toEqual(['a', 'd']);
    expect(markedItems(['a', 'b', 'c', 'd'], marcacoes, REVISAR)).toEqual(['b']);
  });

  test('salvas: só os itens marcados, com o índice', () => {
    const marcacoes = new Map([
      [0, ENTENDI],
      [1, null],
      [4, REVISAR],
    ]);
    expect(savedListeningMarks(marcacoes)).toEqual([
      { indice: 0, marcacao: ENTENDI },
      { indice: 4, marcacao: REVISAR },
    ]);
  });
});

describe('progressoDaSessao', () => {
  const anterior = new Map([
    ['a', { revisadoEm: '2026-11-01', revisarEm: '2026-11-08', nivel: 'forte' }],
    ['z', { revisadoEm: '2026-11-01', revisarEm: '2026-11-02', nivel: 'fraca' }],
  ]);

  test('"Entendi" volta no intervalo escolhido, como forte; "Revisar" em 1 dia, como fraca', () => {
    const progresso = sessionProgress({
      anterior,
      marcacoes: new Map([
        [0, ENTENDI],
        [1, REVISAR],
        [2, null],
        [9, ENTENDI],
      ]),
      itensSessao: ['a', 'b', 'c'],
      dias: 7,
      hoje,
    });
    expect(progresso.get('a')).toEqual({
      revisadoEm: '2026-12-10',
      revisarEm: '2026-12-17',
      nivel: 'forte',
    });
    expect(progresso.get('b')).toEqual({
      revisadoEm: '2026-12-10',
      revisarEm: '2026-12-11',
      nivel: 'fraca',
    });
    expect(progresso.has('c')).toBe(false);
    expect(progresso.get('z')).toBe(anterior.get('z'));
    expect(anterior.get('a').revisarEm).toBe('2026-11-08');
  });

  test('sem intervalo escolhido, "Entendi" volta em 1 dia', () => {
    const progresso = sessionProgress({
      anterior: new Map(),
      marcacoes: new Map([[0, ENTENDI]]),
      itensSessao: ['a'],
      dias: 0,
      hoje,
    });
    expect(progresso.get('a').revisarEm).toBe('2026-12-11');
  });

  test('sem data, usa a de agora', () => {
    const progresso = sessionProgress({
      anterior: new Map(),
      marcacoes: new Map([[0, REVISAR]]),
      itensSessao: ['a'],
    });
    expect(progresso.get('a').nivel).toBe('fraca');
  });
});

test('progressoDosItens: na ordem dos itens; sem nenhum progresso, sem o campo', () => {
  const progresso = new Map([['b', { nivel: 'forte' }]]);
  expect(itemsProgress(['a', 'b'], progresso)).toEqual([null, { nivel: 'forte' }]);
  expect(itemsProgress(['a'], progresso)).toBeUndefined();
});

test('itensDaSelecao segue a escolha do cartão de exportação', () => {
  const grupos = { revisar: ['r'], entendidos: ['e'], vistos: ['v'], todos: ['t'] };
  expect(selectionItems('revisar', grupos)).toEqual(['r']);
  expect(selectionItems('entendi', grupos)).toEqual(['e']);
  expect(selectionItems('vistos', grupos)).toEqual(['v']);
  expect(selectionItems('todos', grupos)).toEqual(['t']);
});

test('modoDeEstudo: quiz, ditado, escuta ativa, shadowing ou flashcards', () => {
  expect(studyMode({ quiz: true, ditado: true })).toBe('quiz');
  expect(studyMode({ ditado: true, escutaAtiva: true })).toBe('ditado');
  expect(studyMode({ escutaAtiva: true })).toBe('escuta-ativa');
  expect(studyMode({ escutaAtiva: true, shadowing: true })).toBe('shadowing');
  expect(studyMode({ shadowing: true })).toBe('flashcards');
});

test('alternarMarcacaoTrecho marca e desmarca sem alterar o conjunto recebido', () => {
  const inicial = new Set([2]);
  const marcou = togglePassageMark(inicial, 5);
  expect(marcou).toEqual({ marcacoes: new Set([2, 5]), marcado: true });
  const desmarcou = togglePassageMark(marcou.marcacoes, 2);
  expect(desmarcou).toEqual({ marcacoes: new Set([5]), marcado: false });
  expect(inicial).toEqual(new Set([2]));
});
