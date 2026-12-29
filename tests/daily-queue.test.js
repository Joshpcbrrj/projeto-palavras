/**
 * Fila do dia (Prompt 4b): o que revisar agora em todos os Cadernos abertos, a ordem, o limite e
 * a regra de "revisado hoje não volta hoje". Só cálculo, com "hoje" por parâmetro.
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import {
  DEFAULT_QUEUE_LIMIT,
  QUEUE_LIMITS,
  dailyQueue,
  emptyRound,
  recordInRound,
  roundForDay,
} from '../js/study/daily-queue.js';
import { applyOpenReview, lessonQueue } from '../js/study/lesson-review-flow.js';
import { registerOpenNotebook, emptyOpenNotebooksState } from '../js/study/open-notebooks.js';
import { calendarDay, dueNotebook, reviewCalendar } from '../js/study/review-calendar.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';

const TODAY = new Date(2026, 11, 30, 9, 0);

/** Caderno mínimo: um conteúdo por data de revisão. */
function entry(id, reviews, notebook = {}, extra = {}) {
  return {
    id,
    fileName: `${id}.json`,
    caderno: {
      id,
      titulo: `Caderno ${id}`,
      ...notebook,
      sessoes: reviews.map((review, i) => ({
        id: `${id}${i + 1}`,
        titulo: `Conteúdo ${id}${i + 1}`,
        modo: 'palavras',
        ...(typeof review === 'string' ? { dataRevisao: review } : review),
      })),
    },
    ...extra,
  };
}

/** Caderno de verdade, com um conteúdo em revisão na data. */
function realEntry(dataRevisao = '2026-12-28') {
  const created = createWrittenNotebook(
    { titulo: 'Músicas', idioma: 'en-US', tipo: 'musica', licao: { tipo: 'letra', texto: 'la' } },
    { hoje: new Date(2026, 11, 20, 9) }
  );
  const caderno = {
    ...created,
    sessoes: created.sessoes.map((lesson) => ({ ...lesson, estudar: true, dataRevisao })),
  };
  return { id: caderno.id, fileName: 'm.json', arquivo: 'json', caderno, arquivos: [] };
}

const review = (openEntry, remembered, hoje) =>
  applyOpenReview(openEntry, openEntry.caderno.sessoes[0].id, {
    remembered,
    content: openEntry.caderno.sessoes[0].conteudo,
    hoje,
  });

const ids = (items) => items.map((item) => item.id);
const queue = (entries, options) => dailyQueue(entries, { hoje: TODAY, ...options });

describe('dailyQueue', () => {
  test('atrasados e de hoje de todos os Cadernos, com o Caderno, o número e o atraso', () => {
    const { now, total, overdue, notebooks } = queue([
      entry('a', ['2026-12-31', '2026-12-30'], { tipo: 'musica' }),
      entry('b', ['2026-12-24']),
    ]);
    expect([total, overdue, notebooks]).toEqual([2, 1, 2]);
    expect(now).toEqual([
      {
        id: 'b1',
        number: 1,
        titulo: 'Conteúdo b1',
        tipo: 'palavras',
        overdueDays: 6,
        notebookId: 'b',
        notebookTitle: 'Caderno b',
      },
      {
        id: 'a2',
        number: 2,
        titulo: 'Conteúdo a2',
        tipo: 'palavras',
        overdueDays: 0,
        notebookId: 'a',
        notebookTitle: 'Caderno a',
      },
    ]);
  });

  test('os mais atrasados primeiro; no empate, a ordem dos Cadernos abertos e a do Caderno', () => {
    // O calendário põe "b" antes de "a", por causa do b1; o empate segue a ordem de abertura.
    const entries = [
      entry('a', ['2026-12-30', '2026-12-28', '2026-12-28']),
      entry('b', ['2026-12-24', '2026-12-28', '2026-12-30']),
    ];
    expect(ids(queue(entries).now)).toEqual(['b1', 'a2', 'a3', 'b2', 'a1']);
    expect(ids(queue(entries).later)).toEqual(['b3']);
  });

  test.each([
    [2, ['a1', 'a2'], ['a3']],
    [3, ['a1', 'a2', 'a3'], []],
    [5, ['a1', 'a2', 'a3'], []],
    [null, ['a1', 'a2', 'a3'], []],
  ])('limite %s: o que cabe agora e o que fica para depois', (limit, now, later) => {
    const entries = [entry('a', Array(3).fill('2026-12-30'))];
    const before = structuredClone(entries);
    const result = queue(entries, { limit });
    expect(ids(result.now)).toEqual(now);
    expect(ids(result.later)).toEqual(later);
    // "Para depois" não muda data nenhuma.
    expect(entries).toEqual(before);
  });

  test('os concluídos na rodada contam no limite', () => {
    const entries = [entry('a', Array(3).fill('2026-12-30'))];
    expect(ids(queue(entries, { limit: 2, done: 1 }).now)).toEqual(['a1']);
    expect(ids(queue(entries, { limit: 2, done: 2 }).now)).toEqual([]);
    expect(ids(queue(entries, { limit: 2, done: 3 }).now)).toEqual([]);
    expect(ids(queue(entries, { limit: null, done: 9 }).now)).toEqual(['a1', 'a2', 'a3']);
  });

  test('recordação, fora do estudo e Caderno em conflito ficam fora', () => {
    const result = queue([
      entry('a', ['2026-12-30'], { revisao: { modo: 'nenhum' } }),
      entry('b', [{ dataRevisao: '2026-12-30', estudar: false }]),
      entry('c', ['2026-12-30'], {}, { conflict: {} }),
    ]);
    expect(result).toEqual({ total: 0, overdue: 0, notebooks: 0, now: [], later: [] });
  });

  test('na virada do dia, entra o que passou a vencer', () => {
    const entries = [entry('a', ['2026-12-31'])];
    expect(queue(entries).total).toBe(0);
    expect(dailyQueue(entries, { hoje: new Date(2026, 11, 31, 0, 1) }).total).toBe(1);
  });

  test('a contagem de hoje é a do calendário', () => {
    const cases = [
      [],
      [entry('a', ['2026-12-30', '2026-12-31', '2026-12-01'])],
      [entry('a', ['2026-12-30']), entry('b', ['2026-12-29'], {}, { conflict: {} })],
      [entry('a', ['2026-12-30'], { revisao: { modo: 'nenhum' } }), entry('b', ['2026-12-29'])],
      [review(realEntry(), false, TODAY), entry('b', ['2026-12-29'])],
    ];
    for (const entries of cases) {
      const today = calendarDay(reviewCalendar(entries, { hoje: TODAY }), '2026-12-30');
      const { total, overdue, now, later } = queue(entries, { limit: 1 });
      expect([total, overdue]).toEqual([today.total, today.overdue]);
      expect(now.length + later.length).toBe(today.total);
    }
  });
});

describe('rodada da visita', () => {
  test('começa com o limite inicial, que é um dos oferecidos', () => {
    expect(emptyRound('2026-12-30')).toEqual({ day: '2026-12-30', limit: 5, done: [] });
    expect(QUEUE_LIMITS).toContain(DEFAULT_QUEUE_LIMIT);
    expect(QUEUE_LIMITS).toEqual([2, 5, 10, 20, null]);
  });

  test('guarda os concluídos sem mudar a rodada anterior', () => {
    const round = emptyRound('2026-12-30');
    const next = recordInRound(round, { titulo: 'A' });
    expect(next.done).toEqual([{ titulo: 'A' }]);
    expect(round.done).toEqual([]);
  });

  test('noutro dia, recomeça e mantém o limite escolhido', () => {
    const round = { day: '2026-12-30', limit: 2, done: [{ titulo: 'A' }] };
    expect(roundForDay(round, '2026-12-30')).toBe(round);
    expect(roundForDay(round, '2026-12-31')).toEqual({ day: '2026-12-31', limit: 2, done: [] });
  });
});

describe('revisado hoje não volta hoje (Decisão 100p)', () => {
  test('sem troca de fuso, com a aba aberta até a data marcada: volta', () => {
    const openEntry = review(realEntry(), false, new Date(2026, 11, 30, 22, 0));
    expect(queue([openEntry], {}).total).toBe(0);
    expect(dailyQueue([openEntry], { hoje: new Date(2026, 11, 30, 23, 59) }).total).toBe(0);
    expect(dailyQueue([openEntry], { hoje: new Date(2026, 11, 31, 0, 1) }).total).toBe(1);
    expect(dueNotebook(openEntry, { hoje: new Date(2026, 11, 31, 0, 1) })).toBe(openEntry.caderno);
  });

  test('sem revisão na visita, o Caderno é o mesmo objeto', () => {
    const openEntry = realEntry();
    expect(dueNotebook(openEntry, { hoje: TODAY })).toBe(openEntry.caderno);
  });

  test('revisado num fuso mais a oeste, onde o dia ainda não acabou: conta em amanhã', () => {
    const hoje = new Date(2026, 11, 31, 2, 0);
    const openEntry = entry('a', ['2026-12-31', '2026-12-31']);
    // O aparelho estava 12 horas atrás de agora: lá ainda é dia 30.
    const stamp = {
      at: hoje.getTime() - 3_600_000,
      offset: hoje.getTimezoneOffset() + 720,
      dataRevisao: '2026-12-31',
    };
    openEntry.reviewedAt = new Map([['a1', stamp]]);
    const due = dueNotebook(openEntry, { hoje });
    expect(due.sessoes.map((l) => l.dataRevisao)).toEqual(['2027-01-01', '2026-12-31']);
    expect(ids(dailyQueue([openEntry], { hoje }).now)).toEqual(['a2']);
    expect(openEntry.caderno.sessoes[0].dataRevisao).toBe('2026-12-31');
  });

  /** Roda num processo próprio, que pode trocar o fuso no meio. */
  function inTimezones(body) {
    const from = (file) =>
      JSON.stringify(path.resolve(import.meta.dirname, '../js/study', `${file}.js`));
    const script = `
      const { applyOpenReview, lessonQueue } = await import(${from('lesson-review-flow')});
      const { dailyQueue } = await import(${from('daily-queue')});
      const { dueNotebook, reviewCalendar, reviewTotals } = await import(${from('review-calendar')});
      const openEntry = ${JSON.stringify(realEntry())};
      const [lesson] = openEntry.caderno.sessoes;
      const review = (remembered, hoje) => applyOpenReview(openEntry, lesson.id, { remembered, content: lesson.conteudo, hoje });
      const counts = (reviewed, hoje) => [
        dailyQueue([reviewed], { hoje }).total,
        reviewTotals(reviewCalendar([reviewed], { hoje })).today,
        lessonQueue(dueNotebook(reviewed, { hoje }), { hoje }).length,
        reviewTotals(reviewCalendar([reviewed], { hoje })).tomorrow,
      ];
      const result = (() => { ${body} })();
      console.log(JSON.stringify(result));`;
    return JSON.parse(
      execFileSync(process.execPath, ['--input-type=module', '-e', script], {
        env: { ...process.env, TZ: 'America/Sao_Paulo' },
        encoding: 'utf8',
      })
    );
  }

  test('revisado às 22h em São Paulo e visto uma hora depois em Tóquio: fora de hoje', () => {
    const [seen, stored, later] = inTimezones(`
      const reviewed = review(false, new Date('2026-12-31T01:00:00Z'));
      process.env.TZ = 'Asia/Tokyo';
      return [
        counts(reviewed, new Date('2026-12-31T02:00:00Z')),
        reviewed.caderno.sessoes[0].dataRevisao,
        counts(reviewed, new Date('2026-12-31T04:00:00Z')),
      ];`);
    // Fora da fila, do calendário de hoje e do card; aparece em amanhã.
    expect(seen).toEqual([0, 0, 0, 1]);
    // O arquivo guarda a data de sempre.
    expect(stored).toBe('2026-12-31');
    // Depois da meia-noite do lugar da revisão, o conteúdo volta.
    expect(later).toEqual([1, 1, 1, 0]);
  });

  test('a data mudada depois da revisão vale como está', () => {
    const [total] = inTimezones(`
      const reviewed = review(false, new Date('2026-12-31T01:00:00Z'));
      process.env.TZ = 'Asia/Tokyo';
      reviewed.caderno.sessoes[0].dataRevisao = '2026-12-30';
      return counts(reviewed, new Date('2026-12-31T02:00:00Z'));`);
    expect(total).toBe(1);
  });

  test('abrir na mesma visita o JSON baixado mantém o que foi revisado', () => {
    const openEntry = { ...review(realEntry(), false, TODAY), pendingDownload: false };
    const state = { ...emptyOpenNotebooksState(), notebooks: [openEntry] };
    const newer = {
      ...realEntry(),
      id: openEntry.id,
      caderno: { ...openEntry.caderno, versaoConteudo: openEntry.caderno.versaoConteudo + 1 },
    };
    const [reopened] = registerOpenNotebook(state, newer).notebooks;
    expect(reopened.reviewedAt).toBe(openEntry.reviewedAt);
  });
});

describe('lessonQueue', () => {
  test('continua na ordem do Caderno, e não na dos atrasos', () => {
    const { caderno } = entry('a', ['2026-12-30', '2026-12-01', '2027-01-01', '2026-12-29']);
    expect(lessonQueue(caderno, { hoje: TODAY })).toEqual([
      { id: 'a1', number: 1 },
      { id: 'a2', number: 2 },
      { id: 'a4', number: 4 },
    ]);
  });
});
