/**
 * Calendário de revisões (Prompt 4): o que revisar em cada dia, em todos os Cadernos abertos.
 * Só cálculo, com "hoje" por parâmetro.
 */
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { recordLessonReview } from '../js/study/lesson-review.js';
import { lessonQueue } from '../js/study/lesson-review-flow.js';
import {
  calendarNotebooks,
  dayItems,
  limitDay,
  monthGrid,
  reviewCalendar,
  reviewTotals,
  shiftMonth,
} from '../js/study/review-calendar.js';
import { createWrittenNotebook } from '../js/study/written-lesson.js';

const TODAY = new Date(2026, 11, 30, 9, 0);

/** Caderno mínimo: as datas de revisão, com os campos extras de cada conteúdo. */
function entry(id, reviews, { fileName = `${id}.pdf`, ...notebook } = {}, extra = {}) {
  return {
    id,
    fileName,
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

const ids = (day) => dayItems(day).map((lesson) => lesson.id);

describe('reviewCalendar', () => {
  test('cada conteúdo fica no dia da revisão, por Caderno, na ordem dos dias', () => {
    const calendar = reviewCalendar(
      [
        entry('a', ['2027-01-02', '2026-12-30'], { tipo: 'musica', fileName: 'a.epub' }),
        entry('b', ['2026-12-30']),
      ],
      { hoje: TODAY }
    );
    expect(calendar.hoje).toBe('2026-12-30');
    expect(calendar.days.map((day) => [day.data, day.total, day.overdue])).toEqual([
      ['2026-12-30', 2, 0],
      ['2027-01-02', 1, 0],
    ]);
    const [today] = calendar.days;
    expect(today.notebooks.map(({ lessons: _lessons, ...rest }) => rest)).toEqual([
      { id: 'a', titulo: 'Caderno a', tipo: 'musica', formato: 'EPUB' },
      { id: 'b', titulo: 'Caderno b', tipo: 'idiomas', formato: 'PDF' },
    ]);
    expect(today.notebooks[0].lessons).toEqual([
      { id: 'a2', number: 2, titulo: 'Conteúdo a2', tipo: 'palavras', overdueDays: 0 },
    ]);
  });

  test('os atrasados entram em hoje, os mais atrasados primeiro, com os dias de atraso', () => {
    const calendar = reviewCalendar(
      [
        entry('a', ['2026-12-30', '2026-12-29']),
        entry('b', ['2026-12-30', '2026-11-30', '2026-12-28']),
      ],
      { hoje: TODAY }
    );
    expect(calendar.days).toHaveLength(1);
    const [today] = calendar.days;
    expect([today.total, today.overdue]).toEqual([5, 3]);
    expect(today.notebooks.map((n) => n.id)).toEqual(['b', 'a']);
    expect(dayItems(today).map((l) => [l.id, l.overdueDays])).toEqual([
      ['b2', 30],
      ['b3', 2],
      ['b1', 0],
      ['a2', 1],
      ['a1', 0],
    ]);
  });

  test('fora da revisão não entra: o conteúdo desmarcado e o modo "nenhum"', () => {
    const calendar = reviewCalendar(
      [
        entry('a', [
          { dataRevisao: '2026-12-30', estudar: false },
          { dataRevisao: '2026-12-30', estudar: true },
        ]),
        entry('b', ['2026-12-30'], { revisao: { modo: 'nenhum' } }),
      ],
      { hoje: TODAY }
    );
    expect(calendar.days.map(ids)).toEqual([['a2']]);
  });

  test('a elegibilidade é de cada conteúdo, sem veto do Caderno (Prompt 7)', () => {
    // O Prompt 7 vai permitir um conteúdo ativo num Caderno "nenhum": só `inReview` decide.
    const recordacao = entry('a', ['2026-12-30', '2026-12-31'], { revisao: { modo: 'nenhum' } });
    const calendar = reviewCalendar([recordacao], {
      hoje: TODAY,
      eligible: (_notebook, lesson) => lesson.id === 'a2',
    });
    expect(calendar.days.map(ids)).toEqual([['a2']]);
  });

  test('o Caderno em conflito fica fora, e o filtro deixa só um Caderno', () => {
    const entries = [
      entry('a', ['2026-12-30']),
      entry('b', ['2026-12-30'], {}, { conflict: { a: {}, b: {} } }),
      entry('c', ['2026-12-31']),
    ];
    expect(reviewCalendar(entries, { hoje: TODAY }).days.map(ids)).toEqual([['a1'], ['c1']]);
    expect(reviewCalendar(entries, { hoje: TODAY, notebookId: 'c' }).days.map(ids)).toEqual([
      ['c1'],
    ]);
    expect(calendarNotebooks(entries)).toEqual([
      { id: 'a', titulo: 'Caderno a' },
      { id: 'c', titulo: 'Caderno c' },
    ]);
  });

  test('o Caderno de recordação fica fora do filtro; com um conteúdo em revisão, entra', () => {
    const off = { dataRevisao: '2026-12-30', estudar: false };
    const entries = [
      entry('a', ['2026-12-30'], { revisao: { modo: 'nenhum' } }),
      entry('b', [off, off]),
      entry('c', [off, '2026-12-30']),
    ];
    expect(calendarNotebooks(entries)).toEqual([{ id: 'c', titulo: 'Caderno c' }]);
  });

  test('sem Caderno, nenhum dia', () => {
    expect(reviewCalendar([], { hoje: TODAY }).days).toEqual([]);
  });

  test('a contagem de hoje é a da fila "Revisar atrasadas e de hoje"', () => {
    const e = entry('a', [
      '2026-12-01',
      '2026-12-30',
      '2026-12-31',
      { dataRevisao: '2026-12-02', estudar: false },
    ]);
    const [today] = reviewCalendar([e], { hoje: TODAY }).days;
    expect(ids(today).sort()).toEqual(lessonQueue(e.caderno, { hoje: TODAY }).map((l) => l.id));
  });

  test.each([true, false])('revisado hoje (lembrei: %s) sai de hoje e ganha a data nova', (ok) => {
    const criado = createWrittenNotebook(
      {
        titulo: 'Músicas',
        idioma: 'en-US',
        tipo: 'musica',
        licao: { tipo: 'letra', texto: 'la la', estudar: true },
      },
      { hoje: new Date(2026, 11, 20, 9) }
    );
    const notebook = {
      ...criado,
      sessoes: criado.sessoes.map((l) => ({ ...l, estudar: true })),
    };
    const open = (caderno) => [{ id: caderno.id, fileName: 'm.json', caderno }];
    expect(reviewCalendar(open(notebook), { hoje: TODAY }).days[0].overdue).toBe(1);
    const reviewed = recordLessonReview(notebook, notebook.sessoes[0].id, {
      remembered: ok,
      content: notebook.sessoes[0].conteudo,
      hoje: TODAY,
    });
    // Nem no fim do mesmo dia ele volta para hoje.
    const { days } = reviewCalendar(open(reviewed), { hoje: new Date(2026, 11, 30, 23, 59) });
    expect(days.map((d) => d.data)).toEqual([ok ? '2027-01-02' : '2026-12-31']);
  });

  test('o dia é o do aparelho: o mesmo instante em dois fusos', () => {
    const module = path.resolve(import.meta.dirname, '../js/study/review-calendar.js');
    const script = `
      const { reviewCalendar } = await import(${JSON.stringify(module)});
      const caderno = { id: 'a', titulo: 'A', sessoes: [{ id: 'a1', titulo: 'x', modo: 'palavras', dataRevisao: '2026-12-31' }] };
      const { hoje, days } = reviewCalendar([{ id: 'a', fileName: 'a.json', caderno }], { hoje: new Date('2026-12-31T02:00:00Z') });
      console.log(JSON.stringify([hoje, days[0].data, days[0].overdue]));`;
    const run = (TZ) =>
      JSON.parse(
        execFileSync(process.execPath, ['--input-type=module', '-e', script], {
          env: { ...process.env, TZ },
          encoding: 'utf8',
        })
      );
    expect(run('America/Sao_Paulo')).toEqual(['2026-12-30', '2026-12-31', 0]);
    expect(run('Asia/Tokyo')).toEqual(['2026-12-31', '2026-12-31', 0]);
  });
});

describe('reviewTotals', () => {
  test('hoje, atrasados, amanhã e os próximos 7 dias, contando hoje e virando o ano', () => {
    const calendar = reviewCalendar(
      [
        entry('a', ['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-05']),
        entry('b', ['2026-12-31', '2027-01-06']),
      ],
      { hoje: TODAY }
    );
    const totals = reviewTotals(calendar);
    expect(totals).toMatchObject({ today: 2, overdue: 1, tomorrow: 2, week: 5 });
    expect(totals.nextDate).toBe('2026-12-30');
    expect(totals.days.map((d) => [d.data, d.total])).toEqual([
      ['2026-12-30', 2],
      ['2026-12-31', 2],
      ['2027-01-01', 0],
      ['2027-01-02', 0],
      ['2027-01-03', 0],
      ['2027-01-04', 0],
      ['2027-01-05', 1],
    ]);
  });

  test('nada nos 7 dias: a próxima data; nada em revisão: null', () => {
    const later = reviewCalendar([entry('a', ['2027-02-01'])], { hoje: TODAY });
    expect(reviewTotals(later)).toMatchObject({ today: 0, week: 0, nextDate: '2027-02-01' });
    expect(reviewTotals(reviewCalendar([], { hoje: TODAY })).nextDate).toBeNull();
  });
});

describe('limitDay', () => {
  const day = (reviews) => reviewCalendar([entry('a', reviews)], { hoje: TODAY }).days[0];

  test('até o limite, nada fica escondido', () => {
    const five = day(Array(5).fill('2026-12-30'));
    expect(limitDay(five, 5)).toEqual({ notebooks: five.notebooks, hidden: 0 });
  });

  test('acima do limite, o resto é contado', () => {
    const { notebooks, hidden } = limitDay(day(Array(7).fill('2026-12-30')), 5);
    expect(notebooks[0].lessons).toHaveLength(5);
    expect(hidden).toBe(2);
  });

  test('os atrasados de qualquer Caderno ficam à frente dos de hoje', () => {
    const [today] = reviewCalendar(
      [
        entry('a', ['2026-12-20', '2026-12-30', '2026-12-30']),
        entry('b', ['2026-12-29', '2026-12-30']),
        entry('c', ['2026-12-30']),
      ],
      { hoje: TODAY }
    ).days;
    const limited = limitDay(today, 2);
    expect(ids(limited)).toEqual(['a1', 'b1']);
    expect(limited.hidden).toBe(4);
  });
});

describe('monthGrid', () => {
  const calendar = reviewCalendar([entry('a', ['2026-12-20', '2026-12-30', '2027-01-03'])], {
    hoje: TODAY,
  });

  test('o mês em semanas, com hoje, os dias passados e as quantidades', () => {
    const weeks = monthGrid(calendar, { month: '2026-12', idiomaInterface: 'pt-BR' });
    // 1º de dezembro de 2026 é terça-feira.
    expect(weeks[0].map((cell) => cell?.number ?? null)).toEqual([null, null, 1, 2, 3, 4, 5]);
    expect(weeks.at(-1).map((cell) => cell?.number ?? null)).toEqual([
      27,
      28,
      29,
      30,
      31,
      null,
      null,
    ]);
    const cells = weeks.flat().filter(Boolean);
    expect(cells).toHaveLength(31);
    expect(cells[29]).toEqual({
      data: '2026-12-30',
      number: 30,
      total: 2,
      overdue: 1,
      hoje: true,
      past: false,
    });
    // O atrasado só aparece em hoje, não no dia em que venceu.
    expect(cells[19]).toMatchObject({ total: 0, past: true, hoje: false });
  });

  test('a semana começa na segunda-feira em espanhol', () => {
    const weeks = monthGrid(calendar, { month: '2026-12', idiomaInterface: 'es-ES' });
    expect(weeks[0].map((cell) => cell?.number ?? null)).toEqual([null, 1, 2, 3, 4, 5, 6]);
  });

  test('um mês que termina no fim da semana não ganha uma semana vazia', () => {
    const weeks = monthGrid(calendar, { month: '2027-02', idiomaInterface: 'es-ES' });
    expect(weeks).toHaveLength(4);
  });

  test('o mês seguinte e o anterior, com a virada do ano', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
    const cells = monthGrid(calendar, { month: '2027-01', idiomaInterface: 'pt-BR' }).flat();
    expect(cells.find((cell) => cell?.data === '2027-01-03').total).toBe(1);
  });
});
