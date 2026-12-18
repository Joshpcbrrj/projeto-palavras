/**
 * Modo de revisão do Caderno e "Estudar este conteúdo" (etapa E01, Decisão 53): os campos
 * opcionais `revisao` e `estudar` no validador e as regras puras de `js/study/review-mode.js`.
 */
import { describe, expect, test } from 'vitest';
import { REVIEW_INTERVAL_DAYS, REVIEW_MODES, REVIEW_STEPS, TYPES } from '../js/config.js';
import {
  NotebookError,
  NOTEBOOK_MESSAGES,
  computeNextReview,
  createNotebook,
  appendLesson,
  serializeNotebook,
  validateNotebook,
} from '../js/study/notebook.js';
import {
  inReview,
  isKeepsake,
  nextReviewByMode,
  reviewLessons,
  reviewMode,
} from '../js/study/review-mode.js';

const TODAY = new Date(2026, 11, 3, 15, 30);
const words = (titulo) => ({
  conteudo: { tipo: TYPES.WORDS, titulo, idioma: 'en-US', itens: ['ticket', 'train'] },
});

function base() {
  let notebook = createNotebook({ titulo: 'Inglês', idioma: 'en-US' }, words('Um'), {
    hoje: TODAY,
  });
  notebook = appendLesson(notebook, words('Dois'), { hoje: TODAY });
  return appendLesson(notebook, words('Três'), { hoje: TODAY });
}

const withFields = (revisao, estudar = []) => {
  const notebook = structuredClone(base());
  if (revisao !== undefined) notebook.revisao = revisao;
  estudar.forEach((value, i) => {
    if (value !== undefined) notebook.sessoes[i].estudar = value;
  });
  return notebook;
};

function expectCorrupted(notebook) {
  let error;
  try {
    validateNotebook(notebook);
  } catch (e) {
    error = e;
  }
  expect(error).toBeInstanceOf(NotebookError);
  expect(error.message).toBe(NOTEBOOK_MESSAGES.corrompido);
}

describe('constantes', () => {
  test('três modos e os limites do intervalo, congelados', () => {
    expect(REVIEW_MODES).toEqual({ LADDER: 'escada', INTERVAL: 'intervalo', NONE: 'nenhum' });
    expect(REVIEW_INTERVAL_DAYS).toEqual({ min: 1, max: 360 });
    expect(Object.isFrozen(REVIEW_MODES)).toBe(true);
    expect(Object.isFrozen(REVIEW_INTERVAL_DAYS)).toBe(true);
  });
});

describe('validador: campo revisao do Caderno', () => {
  test.each([
    [{ modo: 'escada' }],
    [{ modo: 'nenhum' }],
    [{ modo: 'intervalo', dias: 1 }],
    [{ modo: 'intervalo', dias: 7 }],
    [{ modo: 'intervalo', dias: 360 }],
  ])('aceita e devolve %j', (revisao) => {
    expect(validateNotebook(withFields(revisao)).revisao).toEqual(revisao);
  });

  test('sem o campo, continua sem o campo', () => {
    expect('revisao' in validateNotebook(base())).toBe(false);
  });

  test.each([
    ['dias 0', { modo: 'intervalo', dias: 0 }],
    ['dias 361', { modo: 'intervalo', dias: 361 }],
    ['dias não inteiro', { modo: 'intervalo', dias: 1.5 }],
    ['dias em texto', { modo: 'intervalo', dias: '7' }],
    ['intervalo sem dias', { modo: 'intervalo' }],
    ['dias na escada', { modo: 'escada', dias: 7 }],
    ['dias no nenhum', { modo: 'nenhum', dias: 7 }],
    ['modo desconhecido', { modo: 'fsrs' }],
    ['sem modo', {}],
    ['campo a mais', { modo: 'escada', outro: 1 }],
    ['texto', 'escada'],
    ['nulo', null],
    ['lista', ['escada']],
  ])('recusa %s como corrompido', (_, revisao) => {
    expectCorrupted(withFields(revisao));
  });

  test('a ordem dos campos é a do validador, então a ida e volta é idêntica', () => {
    const notebook = validateNotebook(withFields({ dias: 7, modo: 'intervalo' }, [false]));
    const json = serializeNotebook(notebook);
    expect(serializeNotebook(JSON.parse(json))).toBe(json);
    expect(Object.keys(notebook.revisao)).toEqual(['modo', 'dias']);
    expect(Object.keys(notebook).indexOf('revisao')).toBe(
      Object.keys(notebook).indexOf('dataCriacao') - 1
    );
  });
});

describe('validador: campo estudar da lição', () => {
  test('true e false são aceitos e devolvidos; ausente continua ausente', () => {
    const notebook = validateNotebook(withFields(undefined, [true, false]));
    expect(notebook.sessoes[0].estudar).toBe(true);
    expect(notebook.sessoes[1].estudar).toBe(false);
    expect('estudar' in notebook.sessoes[2]).toBe(false);
    const keys = Object.keys(notebook.sessoes[1]);
    expect(keys.indexOf('estudar')).toBe(keys.indexOf('etapaRevisao') + 1);
  });

  test.each([['sim'], [1], [null], [0]])('recusa estudar = %j como corrompido', (value) => {
    expectCorrupted(withFields(undefined, [value]));
  });

  test('ida e volta idêntica com e sem os campos', () => {
    for (const notebook of [base(), withFields({ modo: 'nenhum' }, [false, true])]) {
      const json = serializeNotebook(notebook);
      expect(JSON.parse(json)).toEqual(notebook);
      expect(serializeNotebook(JSON.parse(json))).toBe(json);
    }
  });

  test('acrescentar lição mantém os campos e não grava estudar na lição nova', () => {
    const notebook = appendLesson(withFields({ modo: 'intervalo', dias: 5 }, [false]), words('4'), {
      hoje: TODAY,
    });
    expect(notebook.revisao).toEqual({ modo: 'intervalo', dias: 5 });
    expect(notebook.sessoes[0].estudar).toBe(false);
    expect('estudar' in notebook.sessoes[3]).toBe(false);
  });
});

describe('regras puras', () => {
  test('modo efetivo: sem o campo, a escada', () => {
    expect(reviewMode(base())).toEqual({ modo: 'escada' });
    expect(reviewMode({})).toEqual({ modo: 'escada' });
    expect(reviewMode(withFields({ modo: 'intervalo', dias: 9 }))).toEqual({
      modo: 'intervalo',
      dias: 9,
    });
    expect(reviewMode(withFields({ modo: 'nenhum' }))).toEqual({ modo: 'nenhum' });
  });

  test('a lição entra na revisão se o modo não é nenhum e estudar não é false', () => {
    const marked = withFields(undefined, [true, false]);
    expect(marked.sessoes.map((s) => inReview(marked, s))).toEqual([true, false, true]);
    const interval = withFields({ modo: 'intervalo', dias: 3 }, [undefined, false]);
    expect(interval.sessoes.map((s) => inReview(interval, s))).toEqual([true, false, true]);
    const none = withFields({ modo: 'nenhum' }, [true]);
    expect(none.sessoes.map((s) => inReview(none, s))).toEqual([false, false, false]);
    expect(reviewLessons(marked).map((s) => s.titulo)).toEqual(['Um', 'Três']);
    expect(reviewLessons(none)).toEqual([]);
  });

  test('Caderno de recordação: modo nenhum ou nenhuma lição marcada', () => {
    expect(isKeepsake(base())).toBe(false);
    expect(isKeepsake(withFields(undefined, [false, false]))).toBe(false);
    expect(isKeepsake(withFields(undefined, [false, false, false]))).toBe(true);
    expect(isKeepsake(withFields({ modo: 'intervalo', dias: 2 }, [false, false, false]))).toBe(
      true
    );
    expect(isKeepsake(withFields({ modo: 'nenhum' }))).toBe(true);
    expect(isKeepsake(withFields({ modo: 'intervalo', dias: 2 }))).toBe(false);
  });

  describe('próxima revisão pelo modo', () => {
    const lesson = { etapaRevisao: 2, dataRevisao: '2026-12-01' };

    test.each([true, false])('escada: igual a computeNextReview (acertou = %s)', (gotRight) => {
      expect(nextReviewByMode(base(), lesson, gotRight, '2026-12-10')).toEqual(
        computeNextReview(2, gotRight, '2026-12-10')
      );
    });

    test.each([true, false])(
      'intervalo: hoje + N dias, acerte ou erre, sem mexer na etapa (acertou = %s)',
      (gotRight) => {
        const notebook = withFields({ modo: 'intervalo', dias: 10 });
        expect(nextReviewByMode(notebook, lesson, gotRight, '2026-12-25')).toEqual({
          etapaRevisao: 2,
          dataRevisao: '2027-01-04',
        });
      }
    );

    test('intervalo de 360 dias e de 1 dia', () => {
      expect(
        nextReviewByMode(withFields({ modo: 'intervalo', dias: 360 }), lesson, true, '2026-12-10')
          .dataRevisao
      ).toBe('2027-12-05');
      expect(
        nextReviewByMode(withFields({ modo: 'intervalo', dias: 1 }), lesson, false, '2026-12-31')
          .dataRevisao
      ).toBe('2027-01-01');
    });

    test('intervalo aceita a data da revisão como Date, como a escada', () => {
      const notebook = withFields({ modo: 'intervalo', dias: 3 });
      expect(nextReviewByMode(notebook, lesson, true, new Date(2026, 11, 30, 22, 0))).toEqual({
        etapaRevisao: 2,
        dataRevisao: '2027-01-02',
      });
    });

    test('fora da revisão: sem data nova', () => {
      expect(nextReviewByMode(withFields({ modo: 'nenhum' }), lesson, true, '2026-12-10')).toBe(
        null
      );
      expect(
        nextReviewByMode(base(), { ...lesson, estudar: false }, true, '2026-12-10')
      ).toBeNull();
    });

    test('intervalo recusa os mesmos dados inválidos que a escada', () => {
      const notebook = withFields({ modo: 'intervalo', dias: 10 });
      expect(() => nextReviewByMode(notebook, lesson, 'sim', '2026-12-10')).toThrow(
        NOTEBOOK_MESSAGES.acertou
      );
      expect(() => nextReviewByMode(notebook, lesson, true, '10/12/2026')).toThrow(
        NOTEBOOK_MESSAGES.data
      );
      expect(() =>
        nextReviewByMode(notebook, { ...lesson, etapaRevisao: 9 }, true, '2026-12-10')
      ).toThrow(NOTEBOOK_MESSAGES.etapa);
    });
  });

  test('trocar o modo mantém as datas; a regra nova vale na próxima revisão (53d)', () => {
    const ladder = base();
    const interval = validateNotebook({ ...ladder, revisao: { modo: 'intervalo', dias: 4 } });
    const none = validateNotebook({ ...interval, revisao: { modo: 'nenhum' } });
    for (const notebook of [interval, none]) {
      expect(notebook.sessoes.map((s) => [s.dataRevisao, s.etapaRevisao])).toEqual(
        ladder.sessoes.map((s) => [s.dataRevisao, s.etapaRevisao])
      );
      expect(notebook.versaoConteudo).toBe(ladder.versaoConteudo);
    }
    const back = validateNotebook({ ...none, revisao: { modo: 'escada' } });
    const lesson = back.sessoes[0];
    expect(nextReviewByMode(back, lesson, true, '2026-12-10')).toEqual({
      etapaRevisao: 1,
      dataRevisao: `2026-12-${10 + REVIEW_STEPS[1]}`,
    });
  });

  test('desmarcar a lição não apaga as datas; marcada de novo, volta de onde parou', () => {
    const notebook = structuredClone(base());
    notebook.sessoes[0] = { ...notebook.sessoes[0], etapaRevisao: 3, dataRevisao: '2026-12-20' };
    const off = validateNotebook({
      ...notebook,
      sessoes: notebook.sessoes.map((s, i) => (i === 0 ? { ...s, estudar: false } : s)),
    });
    expect(off.sessoes[0]).toMatchObject({ etapaRevisao: 3, dataRevisao: '2026-12-20' });
    expect(nextReviewByMode(off, off.sessoes[0], true, '2026-12-20')).toBeNull();
    const on = validateNotebook({
      ...off,
      sessoes: off.sessoes.map((s, i) => (i === 0 ? { ...s, estudar: true } : s)),
    });
    expect(inReview(on, on.sessoes[0])).toBe(true);
    expect(nextReviewByMode(on, on.sessoes[0], true, '2026-12-20')).toEqual(
      computeNextReview(3, true, '2026-12-20')
    );
  });
});
