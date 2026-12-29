/**
 * Sessão de erros (Prompt 4b, parte 2): quais itens entram, a proporção entre os grupos, as vagas
 * que sobram e a marca gravada, sem mudar etapa, datas nem dia de estudo.
 */
import { describe, expect, test } from 'vitest';
import {
  DEFAULT_SESSION_SIZE,
  SESSION_GROUPS,
  SESSION_SIZES,
  errorSession,
  sessionMix,
  sessionPool,
} from '../js/study/error-session.js';
import { createNotebookFromMaterial } from '../js/study/notebook-material.js';
import {
  applyItemMark,
  downloadVersion,
  markDownloaded,
  showsEditedBadge,
} from '../js/study/open-notebooks.js';

const TODAY = new Date(2026, 11, 30, 9, 0);
const LATER = '2027-01-20';
const DUE = '2026-12-28';
const { REVIEW, DUE: DUE_GROUP, KNOWN } = SESSION_GROUPS;

const level = (nivel) => ({ revisadoEm: '2026-12-20', revisarEm: '2026-12-21', nivel });

/** Caderno aberto de verdade: um conteúdo por descrição. */
function entry(titulo, lessons, { extra = {}, ...notebook } = {}) {
  const contents = lessons.map(({ material, ...lesson }, i) => {
    const base = createNotebookFromMaterial(
      { tipo: 'palavras', titulo: 'Base', idioma: 'en-US', itens: ['one'], ...material },
      { titulo, hoje: new Date(2026, 11, 1, 9) }
    );
    return {
      base,
      lesson: { ...base.sessoes[0], id: `${titulo}-${i + 1}`, dataRevisao: LATER, ...lesson },
    };
  });
  const caderno = {
    ...contents[0].base,
    id: titulo,
    ...notebook,
    sessoes: contents.map(({ lesson }) => lesson),
  };
  return { id: titulo, fileName: `${titulo}.json`, caderno, arquivos: [], ...extra };
}

const pool = (entries) => sessionPool(entries, { hoje: TODAY });
const texts = (items) => items.map((item) => item.text);

describe('sessionPool', () => {
  test('separa os marcados "Revisar", os de conteúdo vencido e os já sabidos', () => {
    const { review, due, known } = pool([
      entry('A', [
        {
          dataRevisao: DUE,
          material: {
            itens: ['weak', 'plain', 'good'],
            progresso: [level('fraca'), null, level('forte')],
          },
        },
        {
          material: {
            itens: ['weak2', 'new', 'good2'],
            progresso: [level('fraca'), null, level('forte')],
          },
        },
      ]),
      entry('B', [{ etapaRevisao: 1, material: { itens: ['firm'] } }]),
    ]);
    expect(texts(review)).toEqual(['weak', 'weak2']);
    expect(texts(due)).toEqual(['plain', 'good']);
    // Um item sem marca só conta como sabido depois da primeira etapa.
    expect(texts(known)).toEqual(['good2', 'firm']);
  });

  test('no intervalo fixo, só "Entendi" conta como sabido', () => {
    const { known } = pool([
      entry(
        'A',
        [{ etapaRevisao: 3, material: { itens: ['a', 'b'], progresso: [null, level('forte')] } }],
        { revisao: { modo: 'intervalo', dias: 5 } }
      ),
    ]);
    expect(texts(known)).toEqual(['b']);
  });

  test('recordação, conteúdo fora do estudo e Caderno em conflito ficam fora', () => {
    const lesson = { dataRevisao: DUE, material: { progresso: [level('fraca')] } };
    expect(
      pool([
        entry('A', [lesson], { revisao: { modo: 'nenhum' } }),
        entry('B', [{ ...lesson, estudar: false }]),
        entry('C', [lesson], { extra: { conflict: {} } }),
      ])
    ).toEqual({ review: [], due: [], known: [] });
  });

  test('do Texto, só os trechos marcados, com a tradução alinhada', () => {
    const material = {
      tipo: 'texto',
      itens: undefined,
      texto: 'First line.\nSecond line.',
      marcacoesTexto: [1],
    };
    const { review, due, known } = pool([
      entry('A', [
        {
          dataRevisao: DUE,
          material: { ...material, traducaoAlinhada: ['Primeira.', 'Segunda.'] },
        },
        { etapaRevisao: 2, material },
        { material: { ...material, marcacoesTexto: undefined } },
      ]),
    ]);
    expect(review.map(({ text, index, answers }) => [text, index, answers])).toEqual([
      ['Second line.', 1, ['Segunda.']],
      ['Second line.', 1, []],
    ]);
    expect([due, known]).toEqual([[], []]);
  });

  test('cada item leva o Caderno, o conteúdo, o idioma e a resposta', () => {
    const { due } = pool([
      entry('A', [
        {
          dataRevisao: DUE,
          titulo: 'Casa',
          material: {
            itens: ['water', 'fire', 'air'],
            significados: ['líquido', 'fogo', ''],
            traducao: ['água', 'fogo', ''],
            contextos: ['a glass of water', '', ''],
            notas: ['sem plural', '', ''],
          },
        },
      ]),
    ]);
    expect(due[0]).toEqual({
      group: DUE_GROUP,
      notebookId: 'A',
      notebookTitle: 'A',
      lessonId: 'A-1',
      number: 1,
      lessonTitle: 'Casa',
      tipo: 'palavras',
      idioma: 'en-US',
      index: 0,
      text: 'water',
      answers: ['líquido', 'água'],
      context: 'a glass of water',
      note: 'sem plural',
    });
    expect(due[1].answers).toEqual(['fogo']);
    expect(due[2]).toMatchObject({ answers: [], context: '', note: '' });
  });
});

describe('sessionMix', () => {
  const counts = (review, due, known) => ({
    review: Array(review),
    due: Array(due),
    known: Array(known),
  });
  const mix = (...args) => Object.values(sessionMix(counts(...args.slice(0, 3)), args[3]));

  test.each([
    ['5 itens', 50, 50, 50, 5, [3, 1, 1]],
    ['10 itens', 50, 50, 50, 10, [5, 3, 2]],
    ['20 itens', 50, 50, 50, 20, [10, 6, 4]],
    ['poucos marcados e sabidos', 2, 20, 1, 10, [2, 7, 1]],
    ['sem vencidos, sobra para "Revisar"', 14, 0, 50, 10, [8, 0, 2]],
    ['só "Revisar"', 14, 0, 0, 10, [10, 0, 0]],
    ['sem marcados', 0, 20, 20, 10, [0, 8, 2]],
    ['poucos marcados e vencidos, sobra para os sabidos', 1, 1, 20, 10, [1, 1, 8]],
    ['menos itens que o limite', 1, 1, 1, 10, [1, 1, 1]],
    ['só sabidos: não há sessão', 0, 0, 20, 10, [0, 0, 0]],
    ['nada', 0, 0, 0, 10, [0, 0, 0]],
  ])('%s', (_name, review, due, known, size, expected) => {
    expect(mix(review, due, known, size)).toEqual(expected);
  });

  test('as quantidades oferecidas começam em 10', () => {
    expect(SESSION_SIZES).toEqual([5, 10, 20]);
    expect(DEFAULT_SESSION_SIZE).toBe(10);
  });
});

describe('errorSession', () => {
  const entries = [
    entry('A', [
      {
        dataRevisao: DUE,
        material: {
          itens: ['r1', 'r2', 'r3', 'r4', 'd1', 'd2'],
          progresso: [...Array(4).fill(level('fraca')), null, null],
        },
      },
      { etapaRevisao: 2, material: { itens: ['k1', 'k2'] } },
    ]),
  ];

  test('sorteia em cada grupo e mistura tudo, sem repetir', () => {
    const items = errorSession(entries, {
      hoje: TODAY,
      size: 5,
      shuffle: (list) => [...list].reverse(),
    });
    expect(texts(items)).toEqual(['k2', 'd2', 'r2', 'r3', 'r4']);
    expect(items.map((item) => item.group)).toEqual([KNOWN, DUE_GROUP, REVIEW, REVIEW, REVIEW]);
  });

  test('o padrão é de 10 itens, em ordem sorteada', () => {
    const items = errorSession(entries, { hoje: TODAY });
    expect(texts(items).sort()).toEqual(['d1', 'd2', 'k1', 'k2', 'r1', 'r2', 'r3', 'r4']);
  });
});

describe('applyItemMark', () => {
  const schedule = ({ caderno }) => ({
    diasEstudo: caderno.diasEstudo,
    ultimaRevisao: caderno.ultimaRevisao,
    versao: caderno.versaoConteudo,
    lessons: caderno.sessoes.map(({ etapaRevisao, dataRevisao }) => [etapaRevisao, dataRevisao]),
  });
  const words = () =>
    entry('A', [
      { dataRevisao: DUE, material: { itens: ['a', 'b'], progresso: [level('fraca'), null] } },
    ]);

  test('"Entendi" e "Revisar" mudam só a marca, e a versão sobe uma vez no download', () => {
    const before = words();
    const copy = structuredClone(before);
    const { review, due } = pool([before]);
    const first = applyItemMark(before, review[0], true);
    const second = applyItemMark(first, due[0], false);
    const [{ conteudo }] = second.caderno.sessoes;
    expect(conteudo.progresso).toEqual([
      { ...level('forte') },
      { revisadoEm: '', revisarEm: '', nivel: 'fraca' },
    ]);
    expect(schedule(second)).toEqual(schedule(before));
    expect(before).toEqual(copy);
    expect(second.pendingDownload).toBe(true);
    expect(showsEditedBadge(second)).toBe(true);
    const { versao } = downloadVersion(new Map(), second, { hoje: TODAY });
    expect(versao.caderno.versaoConteudo).toBe(before.caderno.versaoConteudo + 1);
    expect(versao.caderno.diasEstudo).toEqual(before.caderno.diasEstudo);
    expect(showsEditedBadge(markDownloaded(second))).toBe(false);
  });

  test('a marca que já estava lá não muda o Caderno', () => {
    const before = words();
    const [item] = pool([before]).review;
    expect(applyItemMark(before, item, false)).toBe(before);
  });

  test('no Texto, "Entendi" desmarca o trecho e "Revisar" o deixa como está', () => {
    const before = entry('A', [
      {
        material: {
          tipo: 'texto',
          itens: undefined,
          texto: 'First line.\nSecond line.',
          marcacoesTexto: [0, 1],
        },
      },
    ]);
    const [item] = pool([before]).review;
    expect(applyItemMark(before, item, false)).toBe(before);
    const after = applyItemMark(before, item, true);
    expect(after.caderno.sessoes[0].conteudo).toMatchObject({
      texto: 'First line.\nSecond line.',
      marcacoesTexto: [1],
    });
    expect(schedule(after)).toEqual(schedule(before));
  });

  test('o item que saiu do Caderno devolve null', () => {
    const before = words();
    const [item] = pool([before]).review;
    expect(applyItemMark(before, { ...item, lessonId: 'x' }, true)).toBeNull();
    expect(applyItemMark(before, { ...item, text: 'outro' }, true)).toBeNull();
    const [lesson] = before.caderno.sessoes;
    const outside = {
      ...before,
      caderno: { ...before.caderno, sessoes: [{ ...lesson, estudar: false }] },
    };
    expect(applyItemMark(outside, item, true)).toBeNull();
    expect(applyItemMark({ ...before, conflict: {} }, item, true)).toBeNull();
  });
});
