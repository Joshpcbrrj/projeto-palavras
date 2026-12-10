/**
 * Materiais avulsos abertos na tela Revisar: fila de hoje, itens fracos e vencidos e a
 * combinação de arquivos do mesmo tipo e idioma.
 */
import { describe, expect, test } from 'vitest';
import { TIPOS } from '../js/config.js';
import {
  contextosCombinados,
  filaHoje,
  gruposCombinaveis,
  itensCombinados,
  itensFracos,
  itensVencidos,
  materiaisDoGrupo,
  metadadosCombinados,
  parametrosEstudo,
} from '../js/study/materiais-abertos.js';

const hoje = new Date(2026, 11, 10, 12, 0);

const palavras = (itens, extra = {}) => ({
  tipo: TIPOS.PALAVRAS,
  idioma: 'en-US',
  itens,
  ...extra,
});

describe('itens fracos e vencidos', () => {
  const material = palavras(['a', 'b', 'c', 'd'], {
    progresso: [
      { nivel: 'fraca', revisarEm: '2026-12-11' },
      { nivel: 'forte', revisarEm: '2026-12-10' },
      null,
      { nivel: 'forte', revisarEm: '2026-12-01' },
    ],
  });

  test('fracos: só os itens com nível "fraca"', () => {
    expect(itensFracos(material)).toEqual(['a']);
  });

  test('vencidos: revisão para hoje ou atrasada', () => {
    expect(itensVencidos(material, { hoje })).toEqual(['b', 'd']);
  });

  test('sem progresso ou sem itens, nada', () => {
    expect(itensFracos(palavras(['a']))).toEqual([]);
    expect(itensVencidos(palavras(['a']), { hoje })).toEqual([]);
    expect(itensFracos({ tipo: TIPOS.TEXTO })).toEqual([]);
    expect(itensVencidos({ tipo: TIPOS.TEXTO })).toEqual([]);
  });
});

describe('filaHoje', () => {
  test('junta a revisão do material e a dos itens e ordena da mais antiga', () => {
    const a = palavras(['x'], { revisao: { revisarEm: '2026-12-10' } });
    const b = palavras(['y'], { progresso: [null, { revisarEm: '2026-12-05' }, {}] });
    const futuro = palavras(['z'], { revisao: { revisarEm: '2026-12-20' } });
    const semData = palavras(['w']);
    const fila = filaHoje([a, futuro, b, semData], { hoje });
    expect(fila.map((f) => [f.indice, f.data, f.status.situacao])).toEqual([
      [2, '2026-12-05', 'atrasada'],
      [0, '2026-12-10', 'hoje'],
    ]);
    expect(fila[1].material).toBe(a);
  });

  test('sem nada vencido, fila vazia', () => {
    expect(filaHoje([], { hoje })).toEqual([]);
    expect(filaHoje([palavras(['a'])])).toEqual([]);
  });
});

describe('combinação', () => {
  const m1 = palavras(['a', 'b'], {
    contextos: ['ctx a', ''],
    significados: ['sig a', ''],
    notas: ['', 'nota b'],
    progresso: [{ nivel: 'forte', revisarEm: '2026-12-20' }, null],
  });
  const m2 = palavras(['b', 'a', 'c'], {
    contextos: ['ctx b', 'outro a', ''],
    significados: ['', 'outro sig a', ''],
    progresso: [
      { nivel: 'forte', revisarEm: '2026-12-15' },
      { nivel: 'fraca', revisarEm: '2026-12-30' },
      { nivel: 'forte' },
    ],
  });
  const m3 = palavras(['c'], { progresso: [{ nivel: 'forte', revisarEm: '2026-12-01' }] });
  const frases = { tipo: TIPOS.FRASES, idioma: 'en-US', itens: ['Hi.'] };
  const texto = { tipo: TIPOS.TEXTO, idioma: 'en-US', texto: 'Hi.' };
  const outroIdioma = palavras(['a'], { idioma: 'fr-FR' });
  const materiais = [m1, m2, m3, frases, texto, outroIdioma];

  test('grupos: só listas do mesmo tipo e idioma em mais de um arquivo', () => {
    expect(gruposCombinaveis(materiais)).toEqual([
      { tipo: TIPOS.PALAVRAS, idioma: 'en-US', arquivos: 3, itens: ['a', 'b', 'c'] },
    ]);
    expect(gruposCombinaveis([texto, texto])).toEqual([]);
  });

  test('materiais e itens únicos do grupo', () => {
    expect(materiaisDoGrupo(materiais, TIPOS.PALAVRAS, 'en-US')).toEqual([m1, m2, m3]);
    expect(itensCombinados(materiais, TIPOS.PALAVRAS, 'en-US')).toEqual(['a', 'b', 'c']);
  });

  test('contextos: o primeiro de cada item, só em Palavras', () => {
    expect(contextosCombinados(materiais, TIPOS.PALAVRAS, 'en-US', ['a', 'b', 'c'])).toEqual([
      'ctx a',
      'ctx b',
      '',
    ]);
    expect(contextosCombinados(materiais, TIPOS.FRASES, 'en-US', ['Hi.'])).toBeUndefined();
  });

  test('metadados: o primeiro valor; no progresso, o fraco e a revisão mais próxima', () => {
    expect(metadadosCombinados(materiais, TIPOS.PALAVRAS, 'en-US', ['a', 'b', 'c', 'd'])).toEqual({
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

test('parametrosEstudo leva os campos de cada item escolhido', () => {
  const material = palavras(['a', 'b', 'c'], {
    contextos: ['ca', 'cb', 'cc'],
    significados: ['sa'],
    progresso: [null, { nivel: 'fraca' }],
  });
  expect(parametrosEstudo(material, ['b', 'a'])).toEqual({
    itens: ['b', 'a'],
    contextos: ['cb', 'ca'],
    significados: ['', 'sa'],
    notas: ['', ''],
    progresso: [{ nivel: 'fraca' }, null],
    material,
  });
});
