/**
 * Revisão de uma lição do Caderno (Prompt 20): versão nova por download, registro da revisão
 * pelo modo do Caderno, sugestão de resultado e resumo, em `js/study/lesson-review.js`.
 */
import { describe, expect, test } from 'vitest';
import { REVIEW_STEPS, TYPES } from '../js/config.js';
import { addDays, isoDate, parseDate } from '../js/core/utils.js';
import {
  NotebookError,
  appendLesson,
  createNotebook,
  recordBrokenCopy,
  validateNotebook,
} from '../js/study/notebook.js';
import { NOTEBOOK_STATUS, reviewMarks } from '../js/study/notebook-study.js';
import {
  REVIEW_MESSAGES,
  SUGGESTION_THRESHOLD,
  lessonReviewSummary,
  newNotebookVersion,
  recordLessonReview,
  suggestResult,
} from '../js/study/lesson-review.js';
import { UI_LANGUAGES } from '../js/config.js';
import { translate } from '../js/services/i18n.js';

const TODAY = new Date(2026, 11, 10, 15, 30);
const TODAY_ISO = '2026-12-10';
const CREATED = new Date(2026, 11, 1, 9, 0);
const ITEMS = ['ticket', 'train', 'station', 'platform', 'luggage'];
const TEXT = 'One cat.\nTwo dogs.\nThree birds.\nFour fish.\nFive cows.';

const daysFrom = (date, n) => isoDate(addDays(date, n));

/** Caderno com Palavras (com significados), Frases e Texto, criado em 1/12. */
function base(changes = {}) {
  let notebook = createNotebook(
    { titulo: 'Inglês', idioma: 'en-US', criador: 'Ana' },
    {
      titulo: 'Na estação',
      conteudo: {
        tipo: TYPES.WORDS,
        idioma: 'en-GB',
        itens: ITEMS,
        significados: ['bilhete', 'trem', 'estação', 'plataforma', 'bagagem'],
      },
    },
    { hoje: CREATED }
  );
  notebook = appendLesson(
    notebook,
    { conteudo: { tipo: TYPES.SENTENCES, idioma: 'en-US', itens: ['Good morning.', 'Hi.'] } },
    { hoje: CREATED }
  );
  notebook = appendLesson(
    notebook,
    { conteudo: { tipo: TYPES.TEXT, idioma: 'en-US', texto: TEXT } },
    { hoje: CREATED }
  );
  const copy = structuredClone(notebook);
  Object.assign(copy, changes.notebook);
  (changes.lessons || []).forEach((lesson, i) => Object.assign(copy.sessoes[i], lesson));
  return validateNotebook(copy);
}

const progress = (level, date = TODAY_ISO) => ({
  revisadoEm: date,
  revisarEm: daysFrom(parseDate(date), 1),
  nivel: level,
});

/**
 * Conteúdo da lição depois do estudo, com os níveis dados, na ordem dos itens (null ou
 * ausente = item não estudado).
 */
function studiedWords(notebook, levels, index = 0) {
  const content = structuredClone(notebook.sessoes[index].conteudo);
  return {
    ...content,
    progresso: content.itens.map((_, i) => (levels[i] ? progress(levels[i]) : null)),
  };
}

const studiedText = (notebook, marks) => ({
  ...structuredClone(notebook.sessoes[2].conteudo),
  marcacoesTexto: marks,
});

function error(fn) {
  try {
    fn();
  } catch (e) {
    return e;
  }
  throw new Error('não lançou');
}

describe('newNotebookVersion', () => {
  test('versão do arquivo enviado + 1 e dataAtualizacao de hoje', () => {
    const origin = base();
    const changed = { ...origin, titulo: 'Inglês 2' };
    const version = newNotebookVersion(changed, origin, { hoje: TODAY });
    expect(version.versaoConteudo).toBe(origin.versaoConteudo + 1);
    expect(version.dataAtualizacao).toBe(TODAY_ISO);
    expect(version.titulo).toBe('Inglês 2');
  });

  test('baixar de novo as mesmas mudanças não soma outra vez', () => {
    const origin = base();
    const first = newNotebookVersion(origin, origin, { hoje: TODAY });
    const again = newNotebookVersion(first, origin, { hoje: TODAY });
    expect(again.versaoConteudo).toBe(first.versaoConteudo);
    expect(again).toEqual(first);
  });

  test('várias alterações e "Desfazer" não fazem a versão pular números', () => {
    const origin = base();
    let current = recordLessonReview(origin, origin.sessoes[0].id, {
      remembered: true,
      content: studiedWords(origin, ['forte']),
      hoje: TODAY,
    });
    current = recordLessonReview(current, origin.sessoes[1].id, {
      remembered: false,
      content: origin.sessoes[1].conteudo,
      hoje: TODAY,
    });
    expect(newNotebookVersion(current, origin, { hoje: TODAY }).versaoConteudo).toBe(
      origin.versaoConteudo + 1
    );
    expect(newNotebookVersion(origin, origin, { hoje: TODAY }).versaoConteudo).toBe(
      origin.versaoConteudo + 1
    );
  });

  test('preserva os campos opcionais (E01 e Prompt 11)', () => {
    const origin = recordBrokenCopy(
      base({
        notebook: { revisao: { modo: 'intervalo', dias: 7 } },
        lessons: [{ estudar: false }],
      }),
      { hoje: CREATED }
    );
    const version = newNotebookVersion(origin, origin, { hoje: TODAY });
    expect(version.revisao).toEqual({ modo: 'intervalo', dias: 7 });
    expect(version.sessoes[0].estudar).toBe(false);
    expect(version.copiaQuebradaEm).toBe(origin.copiaQuebradaEm);
    expect(version.avisosCopiaQuebrada).toBe(origin.avisosCopiaQuebrada);
    expect({ ...version, versaoConteudo: 0, dataAtualizacao: '' }).toEqual({
      ...origin,
      versaoConteudo: 0,
      dataAtualizacao: '',
    });
  });

  test('recusa um Caderno de outro id', () => {
    const origin = base();
    const other = base();
    const e = error(() => newNotebookVersion(origin, other, { hoje: TODAY }));
    expect(e).toBeInstanceOf(NotebookError);
    expect(e.motivo).toBe('outroCaderno');
    expect(e.message).toBe(REVIEW_MESSAGES.outroCaderno);
  });

  test('não altera os objetos recebidos', () => {
    const origin = base();
    const snapshot = structuredClone(origin);
    newNotebookVersion(origin, origin, { hoje: TODAY });
    expect(origin).toEqual(snapshot);
  });

  test('usa a data do aparelho sem `hoje`', () => {
    const origin = base();
    expect(newNotebookVersion(origin, origin).dataAtualizacao).toBe(isoDate(new Date()));
  });
});

describe('recordLessonReview: escada', () => {
  const reviewAt = (step, remembered) => {
    const notebook = base({ lessons: [{ etapaRevisao: step, dataRevisao: TODAY_ISO }] });
    return recordLessonReview(notebook, notebook.sessoes[0].id, {
      remembered,
      content: studiedWords(notebook, ['forte']),
      hoje: TODAY,
    }).sessoes[0];
  };

  test.each(REVIEW_STEPS.map((_, step) => step))('"Lembrei" na etapa %i avança', (step) => {
    const next = Math.min(step + 1, REVIEW_STEPS.length - 1);
    expect(reviewAt(step, true)).toMatchObject({
      etapaRevisao: next,
      dataRevisao: daysFrom(TODAY, REVIEW_STEPS[next]),
    });
  });

  test.each(REVIEW_STEPS.map((_, step) => step))(
    '"Preciso rever" na etapa %i volta para 1 dia',
    (step) => {
      expect(reviewAt(step, false)).toMatchObject({
        etapaRevisao: 0,
        dataRevisao: daysFrom(TODAY, 1),
      });
    }
  );
});

describe('recordLessonReview: intervalo fixo', () => {
  test.each([
    [true, 2],
    [false, 2],
    [true, 0],
    [false, 5],
  ])('"%s" na etapa %i: a etapa não muda e a data é hoje + N', (remembered, step) => {
    const notebook = base({
      notebook: { revisao: { modo: 'intervalo', dias: 7 } },
      lessons: [{ etapaRevisao: step }],
    });
    const lesson = recordLessonReview(notebook, notebook.sessoes[0].id, {
      remembered,
      content: studiedWords(notebook, ['forte']),
      hoje: TODAY,
    }).sessoes[0];
    expect(lesson.etapaRevisao).toBe(step);
    expect(lesson.dataRevisao).toBe(daysFrom(TODAY, 7));
  });
});

describe('recordLessonReview: registro', () => {
  test('grava o progresso, o dia de estudo e ultimaRevisao, sem mudar a versão', () => {
    const notebook = base();
    const content = studiedWords(notebook, ['forte', 'fraca', null, null, null]);
    const after = recordLessonReview(notebook, notebook.sessoes[0].id, {
      remembered: true,
      content,
      hoje: TODAY,
    });
    expect(after.sessoes[0].conteudo.progresso).toEqual(content.progresso);
    expect(after.ultimaRevisao).toBe(TODAY_ISO);
    expect(after.diasEstudo).toEqual([isoDate(CREATED), TODAY_ISO]);
    expect(after.versaoConteudo).toBe(notebook.versaoConteudo);
    expect(after.dataAtualizacao).toBe(notebook.dataAtualizacao);
    expect(after.sessoes.slice(1)).toEqual(notebook.sessoes.slice(1));
  });

  test('não muda título, variante, datas de criação, significados, revisao nem estudar', () => {
    const notebook = base({
      notebook: { revisao: { modo: 'escada' } },
      lessons: [{ estudar: true }],
    });
    const lesson = notebook.sessoes[0];
    const content = {
      ...studiedWords(notebook, ['forte']),
      titulo: 'Outro título',
      idioma: 'en-US',
      idiomaOrigem: 'en-US',
      significados: ['x', 'y', 'z', 'w', 'v'],
    };
    const after = recordLessonReview(notebook, lesson.id, {
      remembered: true,
      content,
      hoje: TODAY,
    });
    const reviewed = after.sessoes[0];
    expect(reviewed.titulo).toBe(lesson.titulo);
    expect(reviewed.dataCriacao).toBe(lesson.dataCriacao);
    expect(reviewed.horaCriacao).toBe(lesson.horaCriacao);
    expect(reviewed.estudar).toBe(true);
    expect(reviewed.conteudo).toEqual({ ...lesson.conteudo, progresso: content.progresso });
    expect(reviewed.conteudo.idioma).toBe('en-GB');
    expect(after.revisao).toEqual({ modo: 'escada' });
    expect(after.titulo).toBe(notebook.titulo);
    expect(after.dataCriacao).toBe(notebook.dataCriacao);
  });

  test('o dia de estudo não se repete na segunda revisão do dia', () => {
    const notebook = base();
    const once = recordLessonReview(notebook, notebook.sessoes[0].id, {
      remembered: true,
      content: studiedWords(notebook, ['forte']),
      hoje: TODAY,
    });
    const twice = recordLessonReview(once, once.sessoes[1].id, {
      remembered: true,
      content: once.sessoes[1].conteudo,
      hoje: TODAY,
    });
    expect(twice.diasEstudo).toEqual([isoDate(CREATED), TODAY_ISO]);
  });

  test('lição futura revisada antes da data: a próxima conta a partir de hoje', () => {
    const notebook = base({ lessons: [{ etapaRevisao: 2, dataRevisao: '2026-12-25' }] });
    const lesson = recordLessonReview(notebook, notebook.sessoes[0].id, {
      remembered: true,
      content: notebook.sessoes[0].conteudo,
      hoje: TODAY,
    }).sessoes[0];
    expect(lesson).toMatchObject({ etapaRevisao: 3, dataRevisao: daysFrom(TODAY, 14) });
  });

  test('lição de Texto: o resultado são as marcações "Revisar" dos trechos', () => {
    const notebook = base();
    const after = recordLessonReview(notebook, notebook.sessoes[2].id, {
      remembered: false,
      content: studiedText(notebook, [1, 3]),
      hoje: TODAY,
    });
    expect(after.sessoes[2].conteudo.marcacoesTexto).toEqual([1, 3]);
    expect(after.sessoes[2].conteudo).not.toHaveProperty('progresso');
    expect(after.sessoes[2]).toMatchObject({ etapaRevisao: 0, dataRevisao: daysFrom(TODAY, 1) });
    // Sem marcações, as anteriores saem.
    const cleared = recordLessonReview(after, after.sessoes[2].id, {
      remembered: true,
      content: studiedText(after, []),
      hoje: TODAY,
    });
    expect(cleared.sessoes[2].conteudo).not.toHaveProperty('marcacoesTexto');
  });

  test('não altera o Caderno nem o conteúdo recebidos', () => {
    const notebook = base();
    const content = studiedWords(notebook, ['forte']);
    const before = structuredClone(notebook);
    const contentBefore = structuredClone(content);
    recordLessonReview(notebook, notebook.sessoes[0].id, {
      remembered: true,
      content,
      hoje: TODAY,
    });
    expect(notebook).toEqual(before);
    expect(content).toEqual(contentBefore);
  });

  test('preserva os campos do Prompt 11', () => {
    const notebook = recordBrokenCopy(base(), { hoje: CREATED });
    const after = recordLessonReview(notebook, notebook.sessoes[0].id, {
      remembered: true,
      content: notebook.sessoes[0].conteudo,
      hoje: TODAY,
    });
    expect(after.copiaQuebradaEm).toBe(notebook.copiaQuebradaEm);
    expect(after.avisosCopiaQuebrada).toBe(notebook.avisosCopiaQuebrada);
  });

  test('marca "Pendente": some com a revisão concluída hoje (ultimaRevisao)', () => {
    // Uma lição nova hoje registra o dia de estudo, sem revisão: as atrasadas ficam pendentes.
    let notebook = base({
      lessons: [{ dataRevisao: '2026-12-05' }, { dataRevisao: '2026-12-05' }],
    });
    notebook = appendLesson(
      notebook,
      { conteudo: { tipo: TYPES.WORDS, idioma: 'en-US', itens: ['map'] } },
      { hoje: TODAY }
    );
    const [first, second] = notebook.sessoes;
    expect(reviewMarks(notebook, { hoje: TODAY }).get(second.id)).toEqual(['atrasada', 'pendente']);
    const after = recordLessonReview(notebook, first.id, {
      remembered: true,
      content: first.conteudo,
      hoje: TODAY,
    });
    // Revisão concluída hoje: a outra atrasada continua atrasada, sem "Pendente".
    expect(reviewMarks(after, { hoje: TODAY }).get(second.id)).toEqual(['atrasada']);
    expect(reviewMarks(after, { hoje: TODAY }).get(first.id)).toEqual([]);
  });
});

describe('recordLessonReview: recusas', () => {
  const expectRefused = (fn, reason) => {
    const e = error(fn);
    expect(e).toBeInstanceOf(NotebookError);
    expect(e.motivo).toBe(reason);
    expect(e.message).toBe(REVIEW_MESSAGES[reason]);
  };

  test('lição que não está no Caderno', () => {
    const notebook = base();
    expectRefused(
      () =>
        recordLessonReview(notebook, 'nao-existe', {
          remembered: true,
          content: notebook.sessoes[0].conteudo,
          hoje: TODAY,
        }),
      'semLicao'
    );
  });

  test('lição desmarcada (estudar: false)', () => {
    const notebook = base({ lessons: [{ estudar: false }] });
    expectRefused(
      () =>
        recordLessonReview(notebook, notebook.sessoes[0].id, {
          remembered: true,
          content: notebook.sessoes[0].conteudo,
          hoje: TODAY,
        }),
      'foraDaRevisao'
    );
  });

  test('modo "nenhum"', () => {
    const notebook = base({ notebook: { revisao: { modo: 'nenhum' } } });
    expectRefused(
      () =>
        recordLessonReview(notebook, notebook.sessoes[1].id, {
          remembered: true,
          content: notebook.sessoes[1].conteudo,
          hoje: TODAY,
        }),
      'foraDaRevisao'
    );
  });

  test.each([
    ['outros itens', (c) => ({ ...c, itens: [...c.itens.slice(0, 4), 'bus'] })],
    ['um item a menos', (c) => ({ ...c, itens: c.itens.slice(0, 4) })],
    ['outro modo', (c) => ({ ...c, tipo: TYPES.SENTENCES })],
    ['conteúdo inválido', (c) => ({ ...c, itens: [] })],
    ['sem conteúdo', () => undefined],
    ['conteúdo que não é objeto', () => 'texto'],
  ])('conteúdo diferente: %s', (_, change) => {
    const notebook = base();
    expectRefused(
      () =>
        recordLessonReview(notebook, notebook.sessoes[0].id, {
          remembered: true,
          content: change(structuredClone(notebook.sessoes[0].conteudo)),
          hoje: TODAY,
        }),
      'conteudoDiferente'
    );
  });

  test('Texto com outro texto', () => {
    const notebook = base();
    expectRefused(
      () =>
        recordLessonReview(notebook, notebook.sessoes[2].id, {
          remembered: true,
          content: { ...notebook.sessoes[2].conteudo, texto: `${TEXT}\nSix hens.` },
          hoje: TODAY,
        }),
      'conteudoDiferente'
    );
  });

  test('sem as opções, recusa o conteúdo ausente', () => {
    const notebook = base();
    expectRefused(() => recordLessonReview(notebook, notebook.sessoes[0].id), 'conteudoDiferente');
  });

  test('resposta que não é booleana é recusada como em computeNextReview', () => {
    const notebook = base();
    const e = error(() =>
      recordLessonReview(notebook, notebook.sessoes[0].id, {
        remembered: 'sim',
        content: notebook.sessoes[0].conteudo,
        hoje: TODAY,
      })
    );
    expect(e).toBeInstanceOf(NotebookError);
    expect(e.motivo).toBe('acertou');
  });

  test('mensagens nos 8 idiomas', () => {
    for (const message of Object.values(REVIEW_MESSAGES)) {
      for (const language of Object.keys(UI_LANGUAGES)) {
        if (language === 'pt-BR') continue;
        expect(translate(message, language), `${message} em ${language}`).not.toBe(message);
      }
    }
  });
});

describe('suggestResult', () => {
  const notebook = base();
  const before = notebook.sessoes[0].conteudo;

  test('o limite é 80%', () => {
    expect(SUGGESTION_THRESHOLD).toBe(0.8);
  });

  test('Palavras: 80% de "Entendi" sugere "Lembrei" (no limite)', () => {
    const after = studiedWords(notebook, ['forte', 'forte', 'forte', 'forte', 'fraca']);
    expect(suggestResult(before, after)).toEqual({ remembered: true, ratio: 0.8, studied: 5 });
  });

  test('Palavras: abaixo de 80% sugere "Preciso rever"', () => {
    const after = studiedWords(notebook, ['forte', 'forte', 'forte', 'fraca', 'fraca']);
    expect(suggestResult(before, after)).toEqual({ remembered: false, ratio: 0.6, studied: 5 });
  });

  test('conta só os itens estudados nesta revisão (progresso que mudou)', () => {
    const old = studiedWords(notebook, ['fraca', 'fraca', 'fraca', null, null]);
    old.progresso = old.progresso.map((p) => p && { ...p, revisadoEm: '2026-12-02' });
    const after = { ...old, progresso: [...old.progresso.slice(0, 3), progress('forte'), null] };
    expect(suggestResult(old, after)).toEqual({ remembered: true, ratio: 1, studied: 1 });
  });

  test('sem item estudado, não há sugestão', () => {
    expect(suggestResult(before, before)).toBeNull();
    const old = studiedWords(notebook, ['forte', null, null, null, null]);
    expect(suggestResult(old, structuredClone(old))).toBeNull();
  });

  test('Frases seguem a mesma regra', () => {
    const sentences = notebook.sessoes[1].conteudo;
    const after = { ...sentences, progresso: [progress('fraca'), progress('forte')] };
    expect(suggestResult(sentences, after)).toEqual({
      remembered: false,
      ratio: 0.5,
      studied: 2,
    });
  });

  test('Texto: proporção de trechos sem "Revisar"', () => {
    const text = notebook.sessoes[2].conteudo;
    expect(suggestResult(text, studiedText(notebook, [2]))).toEqual({
      remembered: true,
      ratio: 0.8,
      studied: 5,
    });
    expect(suggestResult(text, studiedText(notebook, [0, 2]))).toEqual({
      remembered: false,
      ratio: 0.6,
      studied: 5,
    });
    // Nenhum trecho marcado: 100%.
    expect(suggestResult(text, text)).toEqual({ remembered: true, ratio: 1, studied: 5 });
  });
});

describe('lessonReviewSummary', () => {
  test('lições revisadas, respostas, pendentes, próxima revisão, sequência e status', () => {
    const before = base({
      lessons: [
        { dataRevisao: '2026-12-05', etapaRevisao: 1 },
        { dataRevisao: TODAY_ISO, etapaRevisao: 0 },
        { dataRevisao: '2026-12-08', etapaRevisao: 0 },
      ],
    });
    let after = recordLessonReview(before, before.sessoes[0].id, {
      remembered: true,
      content: before.sessoes[0].conteudo,
      hoje: TODAY,
    });
    after = recordLessonReview(after, before.sessoes[1].id, {
      remembered: false,
      content: before.sessoes[1].conteudo,
      hoje: TODAY,
    });
    const reviewed = new Map([
      [before.sessoes[0].id, true],
      [before.sessoes[1].id, false],
    ]);
    const summary = lessonReviewSummary(before, after, reviewed, { hoje: TODAY });
    expect(summary.lessons).toEqual([
      {
        id: before.sessoes[0].id,
        titulo: 'Na estação',
        remembered: true,
        dataAnterior: '2026-12-05',
        dataRevisao: daysFrom(TODAY, 7),
        etapaRevisao: 2,
      },
      {
        id: before.sessoes[1].id,
        titulo: before.sessoes[1].titulo,
        remembered: false,
        dataAnterior: TODAY_ISO,
        dataRevisao: daysFrom(TODAY, 1),
        etapaRevisao: 0,
      },
    ]);
    expect(summary.remembered).toBe(1);
    expect(summary.needsReview).toBe(1);
    expect(summary.pending).toBe(1);
    expect(summary.nextReview).toBe('2026-12-08');
    expect(summary.streak).toBe(1);
    expect(summary.longest).toBe(1);
    expect(summary.status).toBe(NOTEBOOK_STATUS.estudouComAtrasadas);
  });

  test('só contam as lições na revisão e as que existem', () => {
    const before = base({ lessons: [{ estudar: false }] });
    const after = recordLessonReview(before, before.sessoes[1].id, {
      remembered: true,
      content: before.sessoes[1].conteudo,
      hoje: TODAY,
    });
    const reviewed = new Map([
      [before.sessoes[0].id, true],
      [before.sessoes[1].id, true],
      ['nao-existe', true],
    ]);
    const summary = lessonReviewSummary(before, after, reviewed, { hoje: TODAY });
    expect(summary.lessons.map((l) => l.id)).toEqual([before.sessoes[1].id]);
    expect(summary.remembered).toBe(1);
    expect(summary.needsReview).toBe(0);
  });

  test('lição que não estava no Caderno de antes: sem data anterior', () => {
    const after = base();
    const before = { ...after, sessoes: after.sessoes.slice(1) };
    const summary = lessonReviewSummary(before, after, new Map([[after.sessoes[0].id, false]]), {
      hoje: TODAY,
    });
    expect(summary.lessons[0].dataAnterior).toBeNull();
  });

  test('Caderno de recordação: nada a resumir', () => {
    const notebook = base({ notebook: { revisao: { modo: 'nenhum' } } });
    expect(lessonReviewSummary(notebook, notebook, new Map(), { hoje: TODAY })).toBeNull();
    const unmarked = base({
      lessons: [{ estudar: false }, { estudar: false }, { estudar: false }],
    });
    expect(lessonReviewSummary(unmarked, unmarked, new Map())).toBeNull();
  });

  test('sem pendentes: status sem cobrança de revisão', () => {
    const before = base({
      lessons: [
        { dataRevisao: TODAY_ISO },
        { dataRevisao: '2026-12-20' },
        { dataRevisao: '2026-12-20' },
      ],
    });
    const after = recordLessonReview(before, before.sessoes[0].id, {
      remembered: true,
      content: before.sessoes[0].conteudo,
      hoje: TODAY,
    });
    const summary = lessonReviewSummary(before, after, new Map([[before.sessoes[0].id, true]]), {
      hoje: TODAY,
    });
    expect(summary.pending).toBe(0);
    expect(summary.nextReview).toBe(daysFrom(TODAY, 3));
    expect(summary.status).toBe(NOTEBOOK_STATUS.estudouSemPendentes);
  });
});
