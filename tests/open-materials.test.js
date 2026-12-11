/**
 * Materiais avulsos abertos na tela Revisar: fila de hoje, itens fracos e vencidos e a
 * combinação de arquivos do mesmo tipo e idioma.
 */
import { describe, expect, test } from 'vitest';
import { TYPES } from '../js/config.js';
import {
  combinedContexts,
  todayQueue,
  combinableGroups,
  combinedItems,
  weakItems,
  dueItems,
  groupMaterials,
  combinedMetadata,
  studyParams,
} from '../js/study/open-materials.js';

const today = new Date(2026, 11, 10, 12, 0);

const words = (items, extra = {}) => ({
  tipo: TYPES.WORDS,
  idioma: 'en-US',
  itens: items,
  ...extra,
});

describe('itens fracos e vencidos', () => {
  const material = words(['a', 'b', 'c', 'd'], {
    progresso: [
      { nivel: 'fraca', revisarEm: '2026-12-11' },
      { nivel: 'forte', revisarEm: '2026-12-10' },
      null,
      { nivel: 'forte', revisarEm: '2026-12-01' },
    ],
  });

  test('fracos: só os itens com nível "fraca"', () => {
    expect(weakItems(material)).toEqual(['a']);
  });

  test('vencidos: revisão para hoje ou atrasada', () => {
    expect(dueItems(material, { hoje: today })).toEqual(['b', 'd']);
  });

  test('sem progresso ou sem itens, nada', () => {
    expect(weakItems(words(['a']))).toEqual([]);
    expect(dueItems(words(['a']), { hoje: today })).toEqual([]);
    expect(weakItems({ tipo: TYPES.TEXT })).toEqual([]);
    expect(dueItems({ tipo: TYPES.TEXT })).toEqual([]);
  });
});

describe('todayQueue', () => {
  test('junta a revisão do material e a dos itens e ordena da mais antiga', () => {
    const a = words(['x'], { revisao: { revisarEm: '2026-12-10' } });
    const b = words(['y'], { progresso: [null, { revisarEm: '2026-12-05' }, {}] });
    const future = words(['z'], { revisao: { revisarEm: '2026-12-20' } });
    const withoutDate = words(['w']);
    const queue = todayQueue([a, future, b, withoutDate], { hoje: today });
    expect(queue.map((f) => [f.indice, f.data, f.status.state])).toEqual([
      [2, '2026-12-05', 'atrasada'],
      [0, '2026-12-10', 'hoje'],
    ]);
    expect(queue[1].material).toBe(a);
  });

  test('sem nada vencido, fila vazia', () => {
    expect(todayQueue([], { hoje: today })).toEqual([]);
    expect(todayQueue([words(['a'])])).toEqual([]);
  });
});

describe('combinação', () => {
  const m1 = words(['a', 'b'], {
    contextos: ['ctx a', ''],
    significados: ['sig a', ''],
    notas: ['', 'nota b'],
    progresso: [{ nivel: 'forte', revisarEm: '2026-12-20' }, null],
  });
  const m2 = words(['b', 'a', 'c'], {
    contextos: ['ctx b', 'outro a', ''],
    significados: ['', 'outro sig a', ''],
    progresso: [
      { nivel: 'forte', revisarEm: '2026-12-15' },
      { nivel: 'fraca', revisarEm: '2026-12-30' },
      { nivel: 'forte' },
    ],
  });
  const m3 = words(['c'], { progresso: [{ nivel: 'forte', revisarEm: '2026-12-01' }] });
  const sentences = { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Hi.'] };
  const text = { tipo: TYPES.TEXT, idioma: 'en-US', texto: 'Hi.' };
  const otherLanguage = words(['a'], { idioma: 'fr-FR' });
  const materials = [m1, m2, m3, sentences, text, otherLanguage];

  test('grupos: só listas do mesmo tipo e idioma em mais de um arquivo', () => {
    expect(combinableGroups(materials)).toEqual([
      { tipo: TYPES.WORDS, idioma: 'en-US', arquivos: 3, itens: ['a', 'b', 'c'] },
    ]);
    expect(combinableGroups([text, text])).toEqual([]);
  });

  test('materiais e itens únicos do grupo', () => {
    expect(groupMaterials(materials, TYPES.WORDS, 'en-US')).toEqual([m1, m2, m3]);
    expect(combinedItems(materials, TYPES.WORDS, 'en-US')).toEqual(['a', 'b', 'c']);
  });

  test('contextos: o primeiro de cada item, só em Palavras', () => {
    expect(combinedContexts(materials, TYPES.WORDS, 'en-US', ['a', 'b', 'c'])).toEqual([
      'ctx a',
      'ctx b',
      '',
    ]);
    expect(combinedContexts(materials, TYPES.SENTENCES, 'en-US', ['Hi.'])).toBeUndefined();
  });

  test('metadados: o primeiro valor; no progresso, o fraco e a revisão mais próxima', () => {
    expect(combinedMetadata(materials, TYPES.WORDS, 'en-US', ['a', 'b', 'c', 'd'])).toEqual({
      significados: ['sig a', '', '', ''],
      notas: ['', 'nota b', '', ''],
      progresso: [
        { nivel: 'fraca', revisarEm: '2026-12-30' },
        { nivel: 'forte', revisarEm: '2026-12-15' },
        { nivel: 'forte', revisarEm: '2026-12-01' },
        null,
      ],
    });
  });
});

test('studyParams leva os campos de cada item escolhido', () => {
  const material = words(['a', 'b', 'c'], {
    contextos: ['ca', 'cb', 'cc'],
    significados: ['sa'],
    progresso: [null, { nivel: 'fraca' }],
  });
  expect(studyParams(material, ['b', 'a'])).toEqual({
    itens: ['b', 'a'],
    contextos: ['cb', 'ca'],
    significados: ['', 'sa'],
    notas: ['', ''],
    progresso: [{ nivel: 'fraca' }, null],
    material,
  });
});
