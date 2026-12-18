/**
 * Fila, marcas, status e avisos com o modo de revisão e "Estudar este conteúdo" (E01): só as
 * lições que entram na revisão contam, e o Caderno de recordação não cobra revisão.
 */
import { describe, expect, test } from 'vitest';
import {
  NOTEBOOK_STATUS,
  REVIEW_MARKS,
  STUDY_EVENTS,
  notebookStatus,
  pendingReviews,
  pendingReviewsNotice,
  reviewMarks,
  reviewSummary,
  todayReviewsMessage,
} from '../js/study/notebook-study.js';
import { openNotebookSummary } from '../js/study/open-notebooks.js';
import { newVersionState, notebookLessons } from '../js/study/notebook-material.js';

const TODAY = new Date(2026, 11, 10, 12, 0);

/** Lições: atrasada, para hoje, futura e futura mais distante. */
const notebook = ({ revisao, estudar = [], studied = false } = {}) => ({
  ...(revisao ? { revisao } : {}),
  diasEstudo: studied ? ['2026-12-10'] : ['2026-12-01'],
  ultimaRevisao: null,
  sessoes: ['2026-12-05', '2026-12-10', '2026-12-12', '2026-12-20'].map((dataRevisao, i) => ({
    id: `s${i + 1}`,
    dataRevisao,
    titulo: `Lição ${i + 1}`,
    modo: 'palavras',
    dataCriacao: '2026-12-01',
    conteudo: { idioma: 'en-US', itens: [`w${i}`] },
    ...(estudar[i] === undefined ? {} : { estudar: estudar[i] }),
  })),
});

const ids = (list) => list.map((s) => s.id);
const hoje = { hoje: TODAY };

describe('Caderno sem os campos: igual a antes', () => {
  test('fila, marcas, status e mensagem', () => {
    const c = notebook({ studied: true });
    const summary = reviewSummary(c, hoje);
    expect(ids(summary.overdue)).toEqual(['s1']);
    expect(ids(summary.forToday)).toEqual(['s2']);
    // Prompt 20: a próxima revisão inclui a atrasada.
    expect(summary.nextReview).toBe('2026-12-05');
    expect(pendingReviews(c, hoje)).toBe(2);
    expect([...reviewMarks(c, hoje)]).toEqual([
      ['s1', ['atrasada', 'pendente']],
      ['s2', ['hoje', 'pendente']],
      ['s3', []],
      ['s4', []],
    ]);
    expect(notebookStatus(c, hoje)).toBe(NOTEBOOK_STATUS.estudouComAtrasadas);
    expect(todayReviewsMessage(c, hoje)).toBe(
      'Hoje você precisa revisar 2 conteúdos, 1 deles atrasado'
    );
  });
});

describe('lição desmarcada (estudar: false)', () => {
  const c = notebook({ estudar: [false, true, false], studied: true });

  test('sai da fila e da próxima revisão', () => {
    const summary = reviewSummary(c, hoje);
    expect(ids(summary.overdue)).toEqual([]);
    expect(ids(summary.forToday)).toEqual(['s2']);
    expect(ids(summary.future)).toEqual(['s4']);
    expect(summary.nextReview).toBe('2026-12-10');
    expect(pendingReviews(c, hoje)).toBe(1);
  });

  test('marca "Fora do estudo", sem atrasada nem de hoje', () => {
    expect(REVIEW_MARKS.foraDoEstudo).toBe('foraDoEstudo');
    expect([...reviewMarks(c, hoje)]).toEqual([
      ['s1', ['foraDoEstudo']],
      ['s2', ['hoje', 'pendente']],
      ['s3', ['foraDoEstudo']],
      ['s4', []],
    ]);
  });

  test('status, aviso e mensagem contam só as lições marcadas', () => {
    expect(notebookStatus(c, hoje)).toBe(NOTEBOOK_STATUS.estudouComHoje);
    expect(pendingReviewsNotice(c, STUDY_EVENTS.licaoNova, hoje)).toBe(
      'Conteúdo novo adicionado, mas falta revisar 1 conteúdo'
    );
    expect(todayReviewsMessage(c, hoje)).toBe('Hoje você precisa revisar 1 conteúdo');
  });

  test('card: a revisão mais próxima ignora as lições fora do estudo', () => {
    expect(openNotebookSummary(c, hoje).nextReview).toBe('2026-12-10');
    expect(notebookLessons(c, 'pt-BR').map((l) => l.foraDoEstudo)).toEqual([
      true,
      false,
      true,
      false,
    ]);
  });
});

describe('Caderno de recordação', () => {
  test.each([
    ['modo nenhum', notebook({ revisao: { modo: 'nenhum' }, studied: true })],
    ['só lições desmarcadas', notebook({ estudar: [false, false, false, false], studied: true })],
  ])('%s: sem fila, sem próxima revisão, sem aviso nem cobrança', (_, c) => {
    const summary = reviewSummary(c, hoje);
    expect(summary).toEqual({ overdue: [], forToday: [], future: [], nextReview: null });
    expect(pendingReviews(c, hoje)).toBe(0);
    expect(pendingReviewsNotice(c, STUDY_EVENTS.licaoEditada, hoje)).toBeNull();
    expect(todayReviewsMessage(c, hoje)).toBeNull();
    expect(notebookStatus(c, hoje)).toBe(NOTEBOOK_STATUS.recordacao);
    expect(notebookStatus({ ...c, diasEstudo: ['2026-12-01'] }, hoje)).toBe(
      NOTEBOOK_STATUS.recordacao
    );
    expect(openNotebookSummary(c, hoje)).toMatchObject({
      nextReview: null,
      todayReviews: null,
      status: NOTEBOOK_STATUS.recordacao,
    });
    expect(newVersionState(c, { ...hoje, evento: STUDY_EVENTS.licaoEditada })).toMatchObject({
      pending: 0,
      aviso: null,
      status: NOTEBOOK_STATUS.recordacao,
    });
  });

  test('modo nenhum: nenhuma marca, nem "Fora do estudo" (só estudar: false a leva)', () => {
    const none = notebook({ revisao: { modo: 'nenhum' }, estudar: [false] });
    expect([...reviewMarks(none, hoje)]).toEqual([
      ['s1', ['foraDoEstudo']],
      ['s2', []],
      ['s3', []],
      ['s4', []],
    ]);
  });

  test('o texto do status é o do Caderno de recordação', () => {
    expect(NOTEBOOK_STATUS.recordacao).toBe('Caderno de recordação: sem revisões programadas');
  });
});

describe('modo intervalo', () => {
  test('a fila é a mesma da escada: vale a data guardada de cada lição', () => {
    const c = notebook({ revisao: { modo: 'intervalo', dias: 5 } });
    expect(pendingReviews(c, hoje)).toBe(2);
    expect(reviewSummary(c, hoje).nextReview).toBe('2026-12-05');
  });
});
