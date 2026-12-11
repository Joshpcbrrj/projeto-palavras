import { describe, expect, test } from 'vitest';
import { APP, REVIEW_STEPS, TYPES } from '../js/config.js';
import {
  NotebookError,
  NOTEBOOK_FORMAT,
  MAX_STUDY_DAYS,
  MAX_LESSONS,
  NOTEBOOK_MESSAGES,
  MAX_NOTEBOOK_SIZE,
  NOTEBOOK_VERSION,
  computeNextReview,
  createNotebook,
  appendLesson,
  recordStudyDay,
  serializeNotebook,
  validateNotebook,
} from '../js/study/notebook.js';

const TODAY = new Date(2026, 11, 3, 15, 30);
const TOMORROW = new Date(2026, 11, 4, 9, 0);

const metadata = { titulo: 'Inglês básico', idioma: 'en-US' };
const wordsSession = {
  conteudo: {
    tipo: TYPES.WORDS,
    titulo: 'Viagem',
    idioma: 'en-US',
    itens: ['ticket', 'station', 'train'],
    progresso: [{ nivel: 'forte' }, { nivel: 'fraca' }, null],
  },
};
const sentencesSession = {
  titulo: 'No hotel',
  conteudo: {
    tipo: TYPES.SENTENCES,
    idioma: 'en-US',
    itens: ['Good morning.', 'Where is my room?'],
  },
};
const textSession = {
  conteudo: {
    tipo: TYPES.TEXT,
    idioma: 'en-US',
    texto: 'The train left early. Everyone was surprised.',
  },
};

const newOne = () => createNotebook(metadata, wordsSession, { hoje: TODAY });

function expectError(fn, key) {
  let error;
  try {
    fn();
  } catch (e) {
    error = e;
  }
  expect(error).toBeInstanceOf(NotebookError);
  expect(error.message).toBe(NOTEBOOK_MESSAGES[key]);
}

function changed(change) {
  const notebook = structuredClone(newOne());
  change(notebook);
  return notebook;
}

describe('createNotebook', () => {
  test('cria metadados e a primeira sessão com revisão em 1 dia', () => {
    const notebook = newOne();
    expect(notebook).toMatchObject({
      app: APP.id,
      formato: NOTEBOOK_FORMAT,
      versao: NOTEBOOK_VERSION,
      versaoConteudo: 1,
      titulo: 'Inglês básico',
      idioma: 'en',
      dataCriacao: '2026-12-03',
      dataAtualizacao: '2026-12-03',
      ultimaRevisao: null,
      diasEstudo: ['2026-12-03'],
    });
    expect(notebook.id).toEqual(expect.any(String));
    expect(notebook.sessoes).toHaveLength(1);
    expect(notebook.sessoes[0]).toMatchObject({
      modo: TYPES.WORDS,
      titulo: 'Viagem',
      dataCriacao: '2026-12-03',
      horaCriacao: '15:30',
      dataRevisao: '2026-12-04',
      etapaRevisao: 0,
    });
  });

  test('a hora de criação da lição é a hora local, com dois dígitos', () => {
    const early = createNotebook(metadata, wordsSession, { hoje: new Date(2026, 0, 5, 7, 4) });
    expect(early.sessoes[0].horaCriacao).toBe('07:04');
    const midnight = createNotebook(metadata, wordsSession, {
      hoje: new Date(2026, 0, 5, 0, 0),
    });
    expect(midnight.sessoes[0].horaCriacao).toBe('00:00');
  });

  test('recusa uma data de hoje inválida', () => {
    expectError(() => createNotebook(metadata, wordsSession, { hoje: new Date('x') }), 'data');
  });

  test('o conteúdo usa o pacote do PDF, com progresso por item e sem revisão própria', () => {
    const { conteudo: content } = newOne().sessoes[0];
    expect(content.app).toBe(APP.id);
    expect(content.itens).toEqual(['ticket', 'station', 'train']);
    expect(content.progresso.map((p) => p?.nivel ?? null)).toEqual(['forte', 'fraca', null]);
    expect(content.revisao).toBeNull();
  });

  test('criador e imagem de capa são opcionais', () => {
    expect(newOne()).not.toHaveProperty('criador');
    expect(newOne()).not.toHaveProperty('imagemCapa');
    const cover = 'data:image/png;base64,iVBORw0KGgo=';
    const notebook = createNotebook(
      { ...metadata, criador: '  Ana  ', imagemCapa: cover },
      wordsSession
    );
    expect(notebook.criador).toBe('Ana');
    expect(notebook.imagemCapa).toBe(cover);
  });

  test('aceita frases e texto, usando o título da sessão quando informado', () => {
    expect(createNotebook(metadata, sentencesSession).sessoes[0]).toMatchObject({
      modo: TYPES.SENTENCES,
      titulo: 'No hotel',
    });
    expect(createNotebook(metadata, textSession).sessoes[0].modo).toBe(TYPES.TEXT);
  });

  test('erros claros nos metadados e no conteúdo', () => {
    expectError(() => createNotebook(null, wordsSession), 'titulo');
    expectError(() => createNotebook({ ...metadata, titulo: '  ' }, wordsSession), 'titulo');
    expectError(() => createNotebook({ ...metadata, idioma: 'xx' }, wordsSession), 'idioma');
    expectError(() => createNotebook({ ...metadata, criador: 5 }, wordsSession), 'corrompido');
    for (const coverImage of [
      'https://exemplo.com/capa.png',
      'data:image/svg+xml;base64,AA==',
      7,
    ]) {
      expectError(
        () => createNotebook({ ...metadata, imagemCapa: coverImage }, wordsSession),
        'capa'
      );
    }
    expectError(() => createNotebook(metadata, null), 'conteudo');
    expectError(() => createNotebook(metadata, {}), 'conteudo');
    expectError(
      () => createNotebook(metadata, { conteudo: { tipo: TYPES.WORDS, itens: [] } }),
      'conteudo'
    );
  });

  test('não modifica os objetos recebidos', () => {
    const meta = structuredClone(metadata);
    const session = structuredClone(wordsSession);
    createNotebook(meta, session);
    expect(meta).toEqual(metadata);
    expect(session).toEqual(wordsSession);
  });
});

describe('appendLesson', () => {
  test('acrescenta a sessão no fim e preserva as anteriores', () => {
    const original = newOne();
    const newNotebook = appendLesson(original, sentencesSession, { hoje: TOMORROW });
    expect(newNotebook.sessoes).toHaveLength(2);
    expect(newNotebook.sessoes[0]).toEqual(original.sessoes[0]);
    expect(newNotebook.sessoes[1]).toMatchObject({
      modo: TYPES.SENTENCES,
      dataCriacao: '2026-12-04',
      horaCriacao: '09:00',
      dataRevisao: '2026-12-05',
      etapaRevisao: 0,
    });
    expect(newNotebook.id).toBe(original.id);
    expect(newNotebook.dataCriacao).toBe('2026-12-03');
  });

  test('soma 1 em versaoConteudo e atualiza dataAtualizacao', () => {
    let notebook = newOne();
    notebook = appendLesson(notebook, sentencesSession, { hoje: TOMORROW });
    notebook = appendLesson(notebook, textSession, { hoje: new Date(2027, 0, 2) });
    expect(notebook.versaoConteudo).toBe(3);
    expect(notebook.dataAtualizacao).toBe('2027-01-02');
  });

  test('registra o dia como dia de estudo, sem repetir', () => {
    let notebook = appendLesson(newOne(), sentencesSession, { hoje: TOMORROW });
    expect(notebook.diasEstudo).toEqual(['2026-12-03', '2026-12-04']);
    notebook = appendLesson(notebook, textSession, { hoje: new Date(2026, 11, 4, 22, 0) });
    expect(notebook.diasEstudo).toEqual(['2026-12-03', '2026-12-04']);
    expect(notebook.sessoes[2].horaCriacao).toBe('22:00');
    expect(notebook.ultimaRevisao).toBeNull();
  });

  test('identificadores únicos em todas as sessões', () => {
    let notebook = newOne();
    for (let i = 0; i < 20; i++) notebook = appendLesson(notebook, sentencesSession);
    expect(new Set(notebook.sessoes.map((s) => s.id)).size).toBe(21);
  });

  test('não modifica o Caderno nem a sessão recebidos', () => {
    const original = newOne();
    const copy = structuredClone(original);
    const session = structuredClone(sentencesSession);
    appendLesson(original, session);
    expect(original).toEqual(copy);
    expect(session).toEqual(sentencesSession);
  });

  test('recusa Caderno inválido, conteúdo vazio e limite de sessões', () => {
    expectError(() => appendLesson({}, sentencesSession), 'outroArquivo');
    expectError(() => appendLesson(newOne(), {}), 'conteudo');
    const full = newOne();
    full.sessoes = Array.from({ length: MAX_LESSONS }, (_, i) => ({
      ...full.sessoes[0],
      id: `s${i}`,
    }));
    expectError(() => appendLesson(full, sentencesSession), 'muitasSessoes');
  });
});

describe('recordStudyDay', () => {
  test('acrescenta o dia sem mudar versão, atualização nem lições', () => {
    const original = newOne();
    const notebook = recordStudyDay(original, { hoje: new Date(2026, 11, 6) });
    expect(notebook.diasEstudo).toEqual(['2026-12-03', '2026-12-06']);
    expect(notebook.versaoConteudo).toBe(1);
    expect(notebook.dataAtualizacao).toBe('2026-12-03');
    expect(notebook.sessoes).toEqual(original.sessoes);
  });

  test('o mesmo dia não se repete', () => {
    const notebook = recordStudyDay(newOne(), { hoje: new Date(2026, 11, 3, 23, 59) });
    expect(notebook.diasEstudo).toEqual(['2026-12-03']);
  });

  test('um dia anterior ao último entra na ordem', () => {
    let notebook = recordStudyDay(newOne(), { hoje: new Date(2026, 11, 10) });
    notebook = recordStudyDay(notebook, { hoje: new Date(2026, 11, 5) });
    expect(notebook.diasEstudo).toEqual(['2026-12-03', '2026-12-05', '2026-12-10']);
  });

  test('virada de mês e de ano', () => {
    let notebook = recordStudyDay(newOne(), { hoje: new Date(2026, 11, 31) });
    notebook = recordStudyDay(notebook, { hoje: new Date(2027, 0, 1) });
    expect(notebook.diasEstudo).toEqual(['2026-12-03', '2026-12-31', '2027-01-01']);
  });

  test('no limite, o dia mais antigo sai', () => {
    const full = newOne();
    const start = new Date(2010, 0, 1);
    full.diasEstudo = Array.from({ length: MAX_STUDY_DAYS }, (_, i) => {
      const day = new Date(start);
      day.setDate(day.getDate() + i);
      return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    });
    const notebook = recordStudyDay(full, { hoje: new Date(2030, 0, 1) });
    expect(notebook.diasEstudo).toHaveLength(MAX_STUDY_DAYS);
    expect(notebook.diasEstudo[0]).toBe(full.diasEstudo[1]);
    expect(notebook.diasEstudo.at(-1)).toBe('2030-01-01');
  });

  test('não modifica o Caderno recebido e recusa entradas inválidas', () => {
    const original = newOne();
    const copy = structuredClone(original);
    recordStudyDay(original, { hoje: TOMORROW });
    expect(original).toEqual(copy);
    expectError(() => recordStudyDay({}, { hoje: TOMORROW }), 'outroArquivo');
    expectError(() => recordStudyDay(original, { hoje: new Date('x') }), 'data');
  });
});

describe('computeNextReview', () => {
  test('cada acerto avança uma etapa da escada', () => {
    const expected = ['2026-12-06', '2026-12-10', '2026-12-17', '2027-01-02', '2027-02-01'];
    for (let step = 0; step < REVIEW_STEPS.length - 1; step++) {
      expect(computeNextReview(step, true, '2026-12-03')).toEqual({
        etapaRevisao: step + 1,
        dataRevisao: expected[step],
      });
    }
  });

  test('na última etapa, o acerto permanece no último intervalo', () => {
    const last = REVIEW_STEPS.length - 1;
    expect(computeNextReview(last, true, '2026-12-03')).toEqual({
      etapaRevisao: last,
      dataRevisao: '2027-02-01',
    });
  });

  test('erro em qualquer etapa volta para a etapa 0, com revisão em 1 dia', () => {
    REVIEW_STEPS.forEach((_, step) => {
      expect(computeNextReview(step, false, '2026-12-03')).toEqual({
        etapaRevisao: 0,
        dataRevisao: '2026-12-04',
      });
    });
  });

  test('a data conta a partir da revisão realizada, com mudança de mês e de ano', () => {
    expect(computeNextReview(0, false, '2026-01-31').dataRevisao).toBe('2026-02-01');
    expect(computeNextReview(1, true, '2026-02-25').dataRevisao).toBe('2026-03-04');
    expect(computeNextReview(0, false, '2026-12-31').dataRevisao).toBe('2027-01-01');
    expect(computeNextReview(3, true, '2026-12-20').dataRevisao).toBe('2027-01-19');
    expect(computeNextReview(0, true, '2028-02-27').dataRevisao).toBe('2028-03-01');
    expect(computeNextReview(0, false, '2028-02-28').dataRevisao).toBe('2028-02-29');
  });

  test('aceita Date local sem problema de fuso horário', () => {
    expect(computeNextReview(0, false, new Date(2026, 2, 7, 23, 59)).dataRevisao).toBe(
      '2026-03-08'
    );
    expect(computeNextReview(4, true, new Date(2026, 9, 1, 0, 1)).dataRevisao).toBe('2026-11-30');
  });

  test('datas inválidas', () => {
    for (const data of ['2026-02-30', '2026-13-01', '03/12/2026', '2026-1-1', '', null, 5]) {
      expectError(() => computeNextReview(0, true, data), 'data');
    }
    expectError(() => computeNextReview(0, true, new Date('x')), 'data');
  });

  test('etapas inválidas e acerto que não é booleano', () => {
    for (const step of [-1, REVIEW_STEPS.length, 1.5, '1', null]) {
      expectError(() => computeNextReview(step, true, '2026-12-03'), 'etapa');
    }
    expectError(() => computeNextReview(0, 'sim', '2026-12-03'), 'acertou');
  });
});

describe('validateNotebook', () => {
  test('ida e volta pelo JSON preserva o Caderno', () => {
    const notebook = appendLesson(newOne(), textSession);
    expect(validateNotebook(serializeNotebook(notebook))).toEqual(notebook);
  });

  test('aceita a última revisão como data e o histórico de estudo válido', () => {
    const notebook = changed((c) => {
      c.ultimaRevisao = '2026-12-05';
      c.diasEstudo = ['2026-12-03', '2026-12-05'];
      c.sessoes[0].horaCriacao = '23:59';
    });
    expect(validateNotebook(serializeNotebook(notebook))).toEqual(notebook);
  });

  test('devolve uma cópia e não modifica a entrada', () => {
    const notebook = newOne();
    const copy = structuredClone(notebook);
    const validated = validateNotebook(notebook);
    validated.sessoes[0].titulo = 'Outro';
    expect(notebook).toEqual(copy);
  });

  test('JSON inválido e arquivo grande', () => {
    expectError(() => validateNotebook('{ não é json'), 'json');
    expectError(() => validateNotebook(' '.repeat(MAX_NOTEBOOK_SIZE + 1)), 'grande');
  });

  test('arquivo de outro app ou de outro formato', () => {
    expectError(() => validateNotebook(null), 'outroArquivo');
    expectError(() => validateNotebook([]), 'outroArquivo');
    expectError(() => validateNotebook(changed((c) => (c.app = 'outro'))), 'outroArquivo');
    expectError(() => validateNotebook(changed((c) => (c.formato = 'progresso'))), 'outroArquivo');
  });

  test('versão de formato diferente é recusada, sem migração', () => {
    for (const version of [0, NOTEBOOK_VERSION + 1, '1', undefined]) {
      expectError(() => validateNotebook(changed((c) => (c.versao = version))), 'versao');
    }
    expectError(
      () => validateNotebook(changed((c) => (c.sessoes[0].conteudo.versao = 2))),
      'versao'
    );
  });

  test('metadados e datas inválidos', () => {
    const cases = [
      [(c) => (c.versaoConteudo = 0), 'corrompido'],
      [(c) => (c.versaoConteudo = '2'), 'corrompido'],
      [(c) => delete c.id, 'corrompido'],
      [(c) => (c.titulo = ''), 'titulo'],
      [(c) => (c.idioma = 'xx'), 'idioma'],
      [(c) => (c.imagemCapa = 'javascript:alert(1)'), 'capa'],
      [(c) => (c.dataCriacao = '2026-12-32'), 'data'],
      [(c) => (c.dataAtualizacao = '03/12/2026'), 'data'],
      [(c) => delete c.ultimaRevisao, 'data'],
      [(c) => (c.ultimaRevisao = '2026-12-32'), 'data'],
      [(c) => (c.ultimaRevisao = 20261203), 'data'],
      [(c) => delete c.diasEstudo, 'diasEstudo'],
      [(c) => (c.diasEstudo = '2026-12-03'), 'diasEstudo'],
      [(c) => (c.diasEstudo = []), 'diasEstudo'],
      [(c) => (c.diasEstudo = ['2026-12-3']), 'diasEstudo'],
      [(c) => (c.diasEstudo = ['2026-02-30']), 'diasEstudo'],
      [(c) => (c.diasEstudo = ['2026-12-03', '2026-12-03']), 'diasEstudo'],
      [(c) => (c.diasEstudo = ['2026-12-04', '2026-12-03']), 'diasEstudo'],
      [(c) => (c.diasEstudo = Array(MAX_STUDY_DAYS + 1).fill('2026-12-03')), 'diasEstudo'],
      [(c) => (c.sessoes = {}), 'corrompido'],
      [(c) => (c.sessoes = []), 'semSessoes'],
    ];
    for (const [change, key] of cases) expectError(() => validateNotebook(changed(change)), key);
  });

  test('sessões inválidas', () => {
    const cases = [
      [(c) => (c.sessoes[0] = 'x'), 'sessao'],
      [(c) => delete c.sessoes[0].id, 'sessao'],
      [(c) => c.sessoes.push(structuredClone(c.sessoes[0])), 'sessao'],
      [(c) => (c.sessoes[0].modo = 'caderno'), 'sessao'],
      [(c) => (c.sessoes[0].titulo = ' '), 'sessao'],
      [(c) => (c.sessoes[0].dataRevisao = '2026-02-29'), 'data'],
      [(c) => (c.sessoes[0].dataCriacao = null), 'data'],
      [(c) => delete c.sessoes[0].horaCriacao, 'hora'],
      [(c) => (c.sessoes[0].horaCriacao = '24:00'), 'hora'],
      [(c) => (c.sessoes[0].horaCriacao = '9:30'), 'hora'],
      [(c) => (c.sessoes[0].horaCriacao = '09:60'), 'hora'],
      [(c) => (c.sessoes[0].horaCriacao = 930), 'hora'],
      [(c) => (c.sessoes[0].etapaRevisao = REVIEW_STEPS.length), 'etapa'],
      [(c) => (c.sessoes[0].etapaRevisao = -1), 'etapa'],
      [(c) => (c.sessoes[0].modo = TYPES.SENTENCES), 'conteudo'],
      [(c) => (c.sessoes[0].conteudo = null), 'conteudo'],
      [(c) => (c.sessoes[0].conteudo.app = 'outro'), 'conteudo'],
      [(c) => (c.sessoes[0].conteudo.itens = []), 'conteudo'],
    ];
    for (const [change, key] of cases) expectError(() => validateNotebook(changed(change)), key);
  });

  test('a ordem das sessões é a ordem do array', () => {
    const notebook = appendLesson(newOne(), sentencesSession);
    const reversed = { ...notebook, sessoes: [...notebook.sessoes].reverse() };
    expect(validateNotebook(reversed).sessoes.map((s) => s.modo)).toEqual([
      TYPES.SENTENCES,
      TYPES.WORDS,
    ]);
  });
});
