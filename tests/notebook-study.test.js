import { describe, expect, test } from 'vitest';
import { UI_LANGUAGES, TYPES } from '../js/config.js';
import { formatShortDate, formatLongDate } from '../js/core/utils.js';
import { translate } from '../js/services/i18n.js';
import {
  NOTEBOOK_MESSAGES,
  createNotebook,
  appendLesson,
  recordStudyDay,
} from '../js/study/notebook.js';
import {
  STUDY_EVENTS,
  NOTEBOOK_STATUS,
  pendingReviewsNotice,
  classifyReview,
  streakBrokenOn,
  studiedToday,
  todayReviewsMessage,
  longestStreak,
  pendingReviews,
  currentStreak,
  reviewSummary,
  notebookStatus,
  totalStudyDays,
} from '../js/study/notebook-study.js';

const day = (year, month, d) => new Date(year, month - 1, d, 12, 0);
const TODAY = day(2026, 12, 10);

/** Caderno mínimo para os cálculos: histórico e datas de revisão das lições. */
const notebook = (studyDays, reviews = []) => ({
  diasEstudo: studyDays,
  sessoes: reviews.map((dataRevisao, i) => ({ id: `s${i + 1}`, dataRevisao })),
});

describe('currentStreak', () => {
  test('termina hoje', () => {
    const c = notebook(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10']);
    expect(currentStreak(c, { hoje: TODAY })).toBe(4);
  });

  test('termina ontem e continua valendo', () => {
    const c = notebook(['2026-12-05', '2026-12-08', '2026-12-09']);
    expect(currentStreak(c, { hoje: TODAY })).toBe(2);
  });

  test('um dia inteiro sem estudo zera', () => {
    expect(currentStreak(notebook(['2026-12-07', '2026-12-08']), { hoje: TODAY })).toBe(0);
  });

  test('um dia de estudo isolado hoje conta 1', () => {
    expect(currentStreak(notebook(['2026-12-01', '2026-12-10']), { hoje: TODAY })).toBe(1);
  });

  test('virada de mês e de ano', () => {
    const c = notebook(['2026-11-29', '2026-11-30', '2026-12-01']);
    expect(currentStreak(c, { hoje: day(2026, 12, 1) })).toBe(3);
    const year = notebook(['2026-12-30', '2026-12-31', '2027-01-01']);
    expect(currentStreak(year, { hoje: day(2027, 1, 2) })).toBe(3);
    const leapYear = notebook(['2028-02-28', '2028-02-29', '2028-03-01']);
    expect(currentStreak(leapYear, { hoje: day(2028, 3, 1) })).toBe(3);
  });

  test('dias depois de hoje (relógio adiantado) não contam', () => {
    const c = notebook(['2026-12-09', '2026-12-10', '2026-12-12']);
    expect(currentStreak(c, { hoje: TODAY })).toBe(2);
  });
});

describe('recorde, total e estudo interrompido', () => {
  const c = notebook([
    '2026-11-01',
    '2026-11-02',
    '2026-11-03',
    '2026-11-20',
    '2026-12-07',
    '2026-12-08',
  ]);

  test('recorde é a maior sequência do histórico', () => {
    expect(longestStreak(c)).toBe(3);
    expect(longestStreak(notebook(['2026-12-31', '2027-01-01']))).toBe(2);
    expect(longestStreak(notebook(['2026-12-01']))).toBe(1);
  });

  test('total de dias de estudo', () => {
    expect(totalStudyDays(c)).toBe(6);
  });

  test('com a sequência zerada, devolve o último dia de estudo', () => {
    expect(currentStreak(c, { hoje: TODAY })).toBe(0);
    expect(streakBrokenOn(c, { hoje: TODAY })).toBe('2026-12-08');
  });

  test('com a sequência ativa, não há interrupção', () => {
    expect(streakBrokenOn(c, { hoje: day(2026, 12, 9) })).toBeNull();
    expect(streakBrokenOn(c, { hoje: day(2026, 12, 8) })).toBeNull();
  });

  test('ignora dias depois de hoje', () => {
    const future = notebook(['2026-12-01', '2026-12-20']);
    expect(streakBrokenOn(future, { hoje: TODAY })).toBe('2026-12-01');
  });
});

describe('reviewSummary', () => {
  test('separa atrasadas, para hoje e futuras; a próxima revisão é a mais próxima de todas', () => {
    const c = notebook([], ['2026-12-12', '2026-12-09', '2026-12-10', '2026-11-30', '2026-12-11']);
    const state = reviewSummary(c, { hoje: TODAY });
    expect(state.overdue.map((s) => s.id)).toEqual(['s2', 's4']);
    expect(state.forToday.map((s) => s.id)).toEqual(['s3']);
    expect(state.future.map((s) => s.id)).toEqual(['s1', 's5']);
    // Prompt 20: a atrasada mais antiga, e não só entre as futuras.
    expect(state.nextReview).toBe('2026-11-30');
  });

  test('próxima revisão: de hoje, só futuras e atrasadas', () => {
    expect(reviewSummary(notebook([], ['2026-12-10']), { hoje: TODAY }).nextReview).toBe(
      '2026-12-10'
    );
    expect(
      reviewSummary(notebook([], ['2026-12-20', '2026-12-11']), { hoje: TODAY }).nextReview
    ).toBe('2026-12-11');
    expect(
      reviewSummary(notebook([], ['2026-12-20', '2026-12-01']), { hoje: TODAY }).nextReview
    ).toBe('2026-12-01');
  });

  test('classificação de uma data (anterior, igual e posterior a hoje)', () => {
    expect(classifyReview('2026-12-09', { hoje: TODAY })).toBe('atrasada');
    expect(classifyReview('2026-12-10', { hoje: TODAY })).toBe('hoje');
    expect(classifyReview('2026-12-11', { hoje: TODAY })).toBe('futura');
    expect(classifyReview('2026-12-31', { hoje: day(2027, 1, 1) })).toBe('atrasada');
  });

  test('revisões pendentes somam atrasadas e de hoje', () => {
    const c = notebook([], ['2026-12-01', '2026-12-10', '2026-12-10', '2026-12-20']);
    expect(pendingReviews(c, { hoje: TODAY })).toBe(3);
    expect(pendingReviews(notebook([], ['2026-12-20']), { hoje: TODAY })).toBe(0);
  });
});

describe('notebookStatus', () => {
  const studied = ['2026-12-10'];
  const notStudied = ['2026-12-09'];
  const cases = [
    [studied, ['2026-12-01', '2026-12-10'], 'estudouComAtrasadas'],
    [studied, ['2026-12-10', '2026-12-20'], 'estudouComHoje'],
    [studied, ['2026-12-20'], 'estudouSemPendentes'],
    [notStudied, ['2026-12-01'], 'semEstudoComAtrasadas'],
    [notStudied, ['2026-12-10'], 'semEstudoComHoje'],
    [notStudied, ['2026-12-11'], 'semEstudoSemPendentes'],
  ];

  test.each(cases)('dias %j, revisões %j → %s', (days, reviews, key) => {
    expect(notebookStatus(notebook(days, reviews), { hoje: TODAY })).toBe(NOTEBOOK_STATUS[key]);
  });

  test('textos definidos', () => {
    expect(NOTEBOOK_STATUS).toEqual({
      estudouComAtrasadas: 'Dia de estudo adicionado, mas revisões em atraso',
      estudouComHoje: 'Dia de estudo adicionado, mas revisões para hoje',
      estudouSemPendentes: 'Dia de estudo adicionado e zero conteúdos para revisar',
      semEstudoComAtrasadas: 'Sem estudo hoje e com revisões em atraso',
      semEstudoComHoje: 'Sem estudo hoje e com revisões para hoje',
      semEstudoSemPendentes: 'Sem estudo hoje e zero conteúdos para revisar',
      recordacao: 'Caderno de recordação: sem revisões programadas',
    });
  });

  test('studiedToday confere o dia no histórico', () => {
    expect(studiedToday(notebook(studied), { hoje: TODAY })).toBe(true);
    expect(studiedToday(notebook(notStudied), { hoje: TODAY })).toBe(false);
  });
});

describe('fluxo com o Caderno real', () => {
  const words = {
    conteudo: { tipo: TYPES.WORDS, titulo: 'Viagem', idioma: 'en-US', itens: ['ticket'] },
  };
  const sentences = {
    titulo: 'Hotel',
    conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Good morning.'] },
  };
  const meta = { titulo: 'Inglês', idioma: 'en-US' };

  test('o Caderno nasce com o dia da criação e sequência 1', () => {
    const c = createNotebook(meta, words, { hoje: day(2026, 12, 3) });
    expect(currentStreak(c, { hoje: day(2026, 12, 3) })).toBe(1);
    expect(totalStudyDays(c)).toBe(1);
    expect(notebookStatus(c, { hoje: day(2026, 12, 3) })).toBe(NOTEBOOK_STATUS.estudouSemPendentes);
  });

  test('pendentes ao acrescentar uma lição nova', () => {
    const c = appendLesson(createNotebook(meta, words, { hoje: day(2026, 12, 3) }), sentences, {
      hoje: day(2026, 12, 6),
    });
    const today = day(2026, 12, 6);
    expect(currentStreak(c, { hoje: today })).toBe(1);
    expect(streakBrokenOn(c, { hoje: today })).toBeNull();
    expect(pendingReviews(c, { hoje: today })).toBe(1);
    expect(notebookStatus(c, { hoje: today })).toBe(NOTEBOOK_STATUS.estudouComAtrasadas);
    expect(pendingReviewsNotice(c, STUDY_EVENTS.licaoNova, { hoje: today })).toBe(
      'Conteúdo novo adicionado, mas falta revisar 1 conteúdo'
    );
  });

  test('pendentes ao editar uma lição', () => {
    let c = createNotebook(meta, words, { hoje: day(2026, 12, 1) });
    c = appendLesson(c, sentences, { hoje: day(2026, 12, 2) });
    const today = day(2026, 12, 8);
    c = recordStudyDay(c, { hoje: today });
    expect(pendingReviewsNotice(c, STUDY_EVENTS.licaoEditada, { hoje: today })).toBe(
      'Conteúdo editado, mas falta revisar 2 conteúdos'
    );
    expect(pendingReviewsNotice(c, STUDY_EVENTS.licaoNova, { hoje: today })).toBe(
      'Conteúdo novo adicionado, mas falta revisar 2 conteúdos'
    );
  });

  test('sem pendentes, não há aviso; evento desconhecido é erro', () => {
    const c = createNotebook(meta, words, { hoje: day(2026, 12, 3) });
    expect(
      pendingReviewsNotice(c, STUDY_EVENTS.licaoEditada, { hoje: day(2026, 12, 3) })
    ).toBeNull();
    expect(() => pendingReviewsNotice(c, 'gerenciar')).toThrow(TypeError);
  });
});

describe('datas por extenso', () => {
  const expected = {
    'pt-BR': 'quinta-feira, 3 de dezembro de 2026',
    'en-US': 'Thursday, December 3, 2026',
    'es-ES': 'jueves, 3 de diciembre de 2026',
    'fr-FR': 'jeudi 3 décembre 2026',
    'ja-JP': '2026年12月3日木曜日',
    'zh-CN': '2026年12月3日星期四',
    'ru-RU': 'четверг, 3 декабря 2026 г.',
    'it-IT': 'giovedì 3 dicembre 2026',
  };

  test('cobre os 8 idiomas da interface', () => {
    expect(Object.keys(expected).sort()).toEqual(Object.keys(UI_LANGUAGES).sort());
  });

  test.each(Object.entries(expected))('%s', (language, text) => {
    expect(formatLongDate('2026-12-03', language)).toBe(text);
    expect(formatLongDate(new Date(2026, 11, 3), language)).toBe(text);
  });

  test('aceita DD/MM/AAAA e trata vazio e inválido como a data curta', () => {
    expect(formatLongDate('03/12/2026')).toBe(expected['pt-BR']);
    expect(formatLongDate('')).toBe('—');
    expect(formatLongDate('—')).toBe('—');
    expect(formatLongDate('xyz')).toBe('xyz');
    expect(formatShortDate('2026-12-03', 'en-US')).toBe('Dec 3, 2026');
  });
});

describe('textos do painel nos 8 idiomas', () => {
  const languages = Object.keys(UI_LANGUAGES).filter((language) => language !== 'pt-BR');
  const texts = [
    ...Object.values(NOTEBOOK_STATUS),
    NOTEBOOK_MESSAGES.hora,
    NOTEBOOK_MESSAGES.diasEstudo,
    'Conteúdo novo adicionado, mas falta revisar 1 conteúdo',
    'Conteúdo editado, mas falta revisar 1 conteúdo',
  ];

  test.each(languages)('%s traduz o status, as mensagens e os avisos', (language) => {
    for (const text of texts) expect(translate(text, language)).not.toBe(text);
  });

  test.each(languages)('%s mantém o número dos avisos com várias lições', (language) => {
    for (const text of [
      'Conteúdo novo adicionado, mas falta revisar 7 conteúdos',
      'Conteúdo editado, mas falta revisar 7 conteúdos',
    ]) {
      const translated = translate(text, language);
      expect(translated).not.toBe(text);
      expect(translated).toContain('7');
    }
  });
});

describe('todayReviewsMessage', () => {
  const cases = [
    [['2026-12-11'], 'Hoje não tem nada para revisar'],
    [['2026-12-10'], 'Hoje você precisa revisar 1 conteúdo'],
    [['2026-12-01'], 'Hoje você precisa revisar 1 conteúdo, e ele está atrasado'],
    [['2026-12-10', '2026-12-10', '2026-12-20'], 'Hoje você precisa revisar 2 conteúdos'],
    [
      ['2026-12-01', '2026-12-10', '2026-12-10'],
      'Hoje você precisa revisar 3 conteúdos, 1 deles atrasado',
    ],
    [
      ['2026-12-01', '2026-12-09', '2026-12-10'],
      'Hoje você precisa revisar 3 conteúdos, 2 deles atrasados',
    ],
    [['2026-12-01', '2026-12-09'], 'Hoje você precisa revisar 2 conteúdos, 2 deles atrasados'],
  ];

  test.each(cases)('revisões %j → %s', (reviews, message) => {
    expect(todayReviewsMessage(notebook([], reviews), { hoje: TODAY })).toBe(message);
  });

  const languages = Object.keys(UI_LANGUAGES).filter((language) => language !== 'pt-BR');
  test.each(languages)('%s traduz as mensagens e mantém os números', (language) => {
    for (const [, message] of cases) {
      const translated = translate(message, language);
      expect(translated, message).not.toBe(message);
      for (const number of message.match(/\d+/g) || []) expect(translated).toContain(number);
    }
    for (const text of [
      'Sequência atual: 1 dia',
      'Sequência atual: 12 dias',
      'Recorde: 1 dia',
      'Recorde: 40 dias',
    ]) {
      const translated = translate(text, language);
      expect(translated, text).not.toBe(text);
      expect(translated).toContain(text.match(/\d+/)[0]);
    }
  });
});
