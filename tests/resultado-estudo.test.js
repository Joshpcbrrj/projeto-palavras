/**
 * Resultado do estudo (telas Estudo e Texto): progresso por item com 'forte' para "Entendi"
 * e 'fraca' para "Revisar", marcações da escuta e marcações dos trechos do Texto.
 */
import { describe, expect, test } from 'vitest';
import {
  MARCACOES_ESCUTA,
  alternarMarcacaoTrecho,
  itensComMarcacao,
  itensDaSelecao,
  marcacoesEscutaSalvas,
  modoDeEstudo,
  nivelDaMarcacao,
  progressoDaSessao,
  progressoDosItens,
  valorMarcacaoEscuta,
} from '../js/study/resultado-estudo.js';

const hoje = new Date(2026, 11, 10, 12, 0);
const { ENTENDI, REVISAR, PULAR } = MARCACOES_ESCUTA;

describe('marcações da escuta', () => {
  test('nível: "Revisar" é fraca, "Entendi" é forte', () => {
    expect(nivelDaMarcacao(REVISAR)).toBe('fraca');
    expect(nivelDaMarcacao(ENTENDI)).toBe('forte');
  });

  test('"Pular" apaga a marcação; as outras ficam', () => {
    expect(valorMarcacaoEscuta(PULAR)).toBeNull();
    expect(valorMarcacaoEscuta(REVISAR)).toBe(REVISAR);
  });

  test('itens de cada marcação, na ordem da sessão', () => {
    const marcacoes = new Map([
      [0, ENTENDI],
      [1, REVISAR],
      [2, null],
      [3, ENTENDI],
    ]);
    expect(itensComMarcacao(['a', 'b', 'c', 'd'], marcacoes, ENTENDI)).toEqual(['a', 'd']);
    expect(itensComMarcacao(['a', 'b', 'c', 'd'], marcacoes, REVISAR)).toEqual(['b']);
  });

  test('salvas: só os itens marcados, com o índice', () => {
    const marcacoes = new Map([
      [0, ENTENDI],
      [1, null],
      [4, REVISAR],
    ]);
    expect(marcacoesEscutaSalvas(marcacoes)).toEqual([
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
    const progresso = progressoDaSessao({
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
    const progresso = progressoDaSessao({
      anterior: new Map(),
      marcacoes: new Map([[0, ENTENDI]]),
      itensSessao: ['a'],
      dias: 0,
      hoje,
    });
    expect(progresso.get('a').revisarEm).toBe('2026-12-11');
  });

  test('sem data, usa a de agora', () => {
    const progresso = progressoDaSessao({
      anterior: new Map(),
      marcacoes: new Map([[0, REVISAR]]),
      itensSessao: ['a'],
    });
    expect(progresso.get('a').nivel).toBe('fraca');
  });
});

test('progressoDosItens: na ordem dos itens; sem nenhum progresso, sem o campo', () => {
  const progresso = new Map([['b', { nivel: 'forte' }]]);
  expect(progressoDosItens(['a', 'b'], progresso)).toEqual([null, { nivel: 'forte' }]);
  expect(progressoDosItens(['a'], progresso)).toBeUndefined();
});

test('itensDaSelecao segue a escolha do cartão de exportação', () => {
  const grupos = { revisar: ['r'], entendidos: ['e'], vistos: ['v'], todos: ['t'] };
  expect(itensDaSelecao('revisar', grupos)).toEqual(['r']);
  expect(itensDaSelecao('entendi', grupos)).toEqual(['e']);
  expect(itensDaSelecao('vistos', grupos)).toEqual(['v']);
  expect(itensDaSelecao('todos', grupos)).toEqual(['t']);
});

test('modoDeEstudo: quiz, ditado, escuta ativa, shadowing ou flashcards', () => {
  expect(modoDeEstudo({ quiz: true, ditado: true })).toBe('quiz');
  expect(modoDeEstudo({ ditado: true, escutaAtiva: true })).toBe('ditado');
  expect(modoDeEstudo({ escutaAtiva: true })).toBe('escuta-ativa');
  expect(modoDeEstudo({ escutaAtiva: true, shadowing: true })).toBe('shadowing');
  expect(modoDeEstudo({ shadowing: true })).toBe('flashcards');
});

test('alternarMarcacaoTrecho marca e desmarca sem alterar o conjunto recebido', () => {
  const inicial = new Set([2]);
  const marcou = alternarMarcacaoTrecho(inicial, 5);
  expect(marcou).toEqual({ marcacoes: new Set([2, 5]), marcado: true });
  const desmarcou = alternarMarcacaoTrecho(marcou.marcacoes, 2);
  expect(desmarcou).toEqual({ marcacoes: new Set([5]), marcado: false });
  expect(inicial).toEqual(new Set([2]));
});
