/**
 * Gerenciar Caderno (Prompt 24, fase P8a): operações puras, histórico do "Desfazer", mapa de
 * páginas do PDF do Caderno, apagar página, regra dos parágrafos de Texto, versão nova ao
 * baixar, recálculo do status e das repetidas, ida e volta pelos arquivos e textos nos 8
 * idiomas.
 */
import * as fflate from 'fflate';
import { describe, expect, test, vi } from 'vitest';

vi.mock('../js/files/compression.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getFflate: async () => fflate,
}));

// pdf.js de mentira: devolve as propriedades do PDF, onde fica o JSON do Caderno completo.
const fakePdf = vi.hoisted(() => ({ keywords: '' }));
vi.mock('../js/pdf/libs.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getPdfJs: async () => ({
    getDocument: () => ({
      promise: Promise.resolve({
        getMetadata: async () => ({ info: { Keywords: fakePdf.keywords } }),
      }),
    }),
  }),
}));

const { jsPDF } = await import('jspdf');
const { TYPES, UI_LANGUAGES, REVIEW_STEPS } = await import('../js/config.js');
const { NotebookError, NOTEBOOK_MESSAGES, recordBrokenCopy, validateNotebook } =
  await import('../js/study/notebook.js');
const { createNotebookFromMaterial, appendLessonFromMaterial } =
  await import('../js/study/notebook-material.js');
const { notebookStatus, pendingReviews, NOTEBOOK_STATUS } =
  await import('../js/study/notebook-study.js');
const { repeatedWords } = await import('../js/study/notebook-repeated.js');
const { newNotebookVersion } = await import('../js/study/lesson-review.js');
const { notebookBaseName } = await import('../js/study/notebook-content.js');
const { lightCopy } = await import('../js/study/notebook-copy.js');
const { splitForReading, textParagraphs, passageParagraphs } =
  await import('../js/text/extract.js');
const { generateNotebookDocument, notebookPageMap } = await import('../js/pdf/notebook.js');
const { generateNotebookEpub } = await import('../js/epub/notebook.js');
const { readUploadedNotebook, uploadState } = await import('../js/services/uploaded-notebook.js');
const { fullEpubCopy, fullPdfCopy } = await import('./helpers/notebook-copy.js');
const { translate } = await import('../js/services/i18n.js');
const {
  ITEM_LEVELS,
  MANAGE_MESSAGES,
  MAX_HISTORY,
  PAST_DATE_NOTICE,
  canUndo,
  moveItem,
  moveLesson,
  pushHistory,
  removeItems,
  removeLesson,
  removePage,
  renameNotebook,
  reviewDateNotice,
  setItemLevel,
  setLessonStudy,
  setReviewDate,
  setReviewMode,
  setTextMarks,
  startHistory,
  undoHistory,
} = await import('../js/study/notebook-manage.js');

const DAY1 = new Date(2026, 11, 1, 9, 0);
const DAY2 = new Date(2026, 11, 2, 9, 0);
const DAY3 = new Date(2026, 11, 3, 9, 0);
const TODAY = new Date(2026, 11, 10, 12, 0);

const PROGRESS = { revisadoEm: '2026-12-01', revisarEm: '2026-12-08', nivel: 'fraca' };

const words = (data = {}) => ({
  tipo: TYPES.WORDS,
  titulo: 'Viagem',
  idioma: 'en-US',
  itens: ['ticket', 'train', 'lorry'],
  significados: ['bilhete', '', 'caminhão'],
  notas: ['', 'nota do trem', ''],
  contextos: ['Buy a ticket.', '', ''],
  traducao: ['bilhete', 'trem', 'caminhão'],
  progresso: [PROGRESS, null, null],
  favoritos: [true, false, false],
  incluirFavoritos: true,
  ...data,
});

const sentences = (data = {}) => ({
  tipo: TYPES.SENTENCES,
  titulo: 'Frases',
  idioma: 'en-GB',
  itens: ['Good morning.', 'See you later.'],
  significados: ['Bom dia.', ''],
  ...data,
});

const TEXT =
  'Trains\n\nI like trains. They are fast.\n\nBuses are slow. I take the bus.\n\nThe end.';
const ALIGNED = [
  'Trens',
  'Gosto de trens.',
  'Eles são rápidos.',
  'Ônibus são lentos.',
  'Pego o ônibus.',
  'Fim.',
];
const text = (data = {}) => ({
  tipo: TYPES.TEXT,
  titulo: 'Trens',
  idioma: 'en-US',
  texto: TEXT,
  traducaoAlinhada: ALIGNED,
  marcacoesTexto: [2, 4],
  ...data,
});

/** Caderno com Palavras (dia 1), Frases (dia 2) e Texto (dia 3). */
function notebook() {
  let c = createNotebookFromMaterial(words(), { titulo: 'Inglês', hoje: DAY1 });
  c = appendLessonFromMaterial(c, sentences(), { hoje: DAY2 });
  return appendLessonFromMaterial(c, text(), { hoje: DAY3 });
}
const id = (c, position) => c.sessoes[position].id;
const content = (c, position) => c.sessoes[position].conteudo;

function errorOf(fn) {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error('deveria ter falhado');
}
const reasonOf = (fn) => {
  const error = errorOf(fn);
  expect(error).toBeInstanceOf(NotebookError);
  return error.motivo;
};

/** Cada operação: não modifica o original, não muda a versão nem os dias de estudo. */
function expectPure(before, snapshot, after) {
  expect(before).toEqual(snapshot);
  expect(after.versaoConteudo).toBe(before.versaoConteudo);
  expect(after.dataAtualizacao).toBe(before.dataAtualizacao);
  expect(after.diasEstudo).toEqual(before.diasEstudo);
  expect(validateNotebook(after)).toEqual(after);
}

/** Todas as listas por item do mesmo tamanho de `itens`. */
function expectAligned(pkg) {
  for (const field of [
    'traducao',
    'contextos',
    'significados',
    'notas',
    'progresso',
    'favoritos',
  ]) {
    if (pkg[field]) expect(pkg[field]).toHaveLength(pkg.itens.length);
  }
}

describe('removeLesson', () => {
  test('apaga a lição e mantém as outras na ordem', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const after = removeLesson(c, id(c, 1));
    expectPure(c, snapshot, after);
    expect(after.sessoes.map((l) => l.id)).toEqual([id(c, 0), id(c, 2)]);
  });

  test('recusa a última lição e a lição que não existe', () => {
    const c = createNotebookFromMaterial(words(), { titulo: 'Inglês', hoje: DAY1 });
    const error = errorOf(() => removeLesson(c, id(c, 0)));
    expect(error.motivo).toBe('ultimaLicao');
    expect(error.message).toBe(MANAGE_MESSAGES.ultimaLicao);
    expect(reasonOf(() => removeLesson(c, 'nao-existe'))).toBe('semLicao');
  });
});

describe('removeItems em Palavras e Frases', () => {
  test('apaga itens com todos os campos alinhados', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const after = removeItems(c, id(c, 0), [0, 2]);
    expectPure(c, snapshot, after);
    const pkg = content(after, 0);
    expectAligned(pkg);
    expect(pkg).toMatchObject({ itens: ['train'], notas: ['nota do trem'], traducao: ['trem'] });
    expect(pkg.progresso).toBeUndefined();
    expect(pkg.favoritos).toBeUndefined();
    // A etapa, a data e a variante não mudam.
    expect(after.sessoes[0]).toMatchObject({
      dataRevisao: c.sessoes[0].dataRevisao,
      etapaRevisao: c.sessoes[0].etapaRevisao,
    });
    expect(content(removeItems(c, id(c, 1), [1]), 1).idioma).toBe('en-GB');
  });

  test('recusa índices fora, lista vazia e apagar todos os itens', () => {
    const c = notebook();
    expect(reasonOf(() => removeItems(c, id(c, 0), [3]))).toBe('item');
    expect(reasonOf(() => removeItems(c, id(c, 0), []))).toBe('item');
    expect(reasonOf(() => removeItems(c, id(c, 0), 'x'))).toBe('item');
    expect(reasonOf(() => removeItems(c, id(c, 0), [0, 1, 2]))).toBe('licaoVazia');
    expect(reasonOf(() => removeItems(c, 'nao-existe', [0]))).toBe('semLicao');
  });
});

describe('removeItems em Texto: parágrafos', () => {
  test('os parágrafos são as linhas com conteúdo, e cada trecho cai num deles', () => {
    expect(textParagraphs(TEXT).map((p) => p.linha)).toEqual([0, 2, 4, 6]);
    const passages = splitForReading(TEXT, { idioma: 'en-US' });
    expect(passages).toHaveLength(6);
    expect(passageParagraphs(TEXT, passages)).toEqual([0, 1, 1, 2, 2, 3]);
    expect(textParagraphs('')).toEqual([]);
  });

  test('apagar um parágrafo reajusta as marcações e a tradução alinhada', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const after = removeItems(c, id(c, 2), [1]);
    expectPure(c, snapshot, after);
    const pkg = content(after, 2);
    expect(pkg.texto).toBe('Trains\n\nBuses are slow. I take the bus.\n\nThe end.');
    // O trecho 4 ("I take the bus.") passou a ser o 2; a marcação do trecho 2 (apagado) saiu.
    expect(pkg.marcacoesTexto).toEqual([2]);
    expect(pkg.traducaoAlinhada).toEqual(['Trens', 'Ônibus são lentos.', 'Pego o ônibus.', 'Fim.']);
    const passages = splitForReading(pkg.texto, { idioma: 'en-US' });
    expect(passages[2].texto).toBe('I take the bus.');
  });

  test('apagar o último parágrafo leva a linha em branco anterior', () => {
    const c = notebook();
    const pkg = content(removeItems(c, id(c, 2), [3]), 2);
    expect(pkg.texto).toBe(
      'Trains\n\nI like trains. They are fast.\n\nBuses are slow. I take the bus.'
    );
    expect(pkg.marcacoesTexto).toEqual([2, 4]);
    expect(pkg.traducaoAlinhada).toEqual(ALIGNED.slice(0, 5));
  });

  test('sem marcações: o parágrafo com marcação apagado leva todas', () => {
    const c = notebook();
    const pkg = content(removeItems(c, id(c, 2), [1, 2]), 2);
    expect(pkg.texto).toBe('Trains\n\nThe end.');
    expect(pkg.marcacoesTexto).toBeUndefined();
    expect(pkg.traducaoAlinhada).toEqual(['Trens', 'Fim.']);
  });

  test('tradução corrida: perde os mesmos parágrafos só quando tem o mesmo número', () => {
    const same = createNotebookFromMaterial(
      text({ traducaoAlinhada: undefined, traducao: 'Trens\n\nGosto.\n\nÔnibus.\n\nFim.' }),
      { titulo: 'T', hoje: DAY1 }
    );
    expect(content(removeItems(same, id(same, 0), [2]), 0).traducao).toBe(
      'Trens\n\nGosto.\n\nFim.'
    );
    const other = createNotebookFromMaterial(
      text({ traducaoAlinhada: undefined, traducao: 'Uma tradução só.' }),
      { titulo: 'T', hoje: DAY1 }
    );
    expect(content(removeItems(other, id(other, 0), [2]), 0).traducao).toBe('Uma tradução só.');
  });

  test('recusa apagar todos os parágrafos e índices fora', () => {
    const c = notebook();
    expect(reasonOf(() => removeItems(c, id(c, 2), [0, 1, 2, 3]))).toBe('licaoVazia');
    expect(reasonOf(() => removeItems(c, id(c, 2), [4]))).toBe('item');
  });

  test('parágrafos sem linha em branco entre eles: os trechos das outras linhas ficam', () => {
    // Os trechos dependem só da própria linha, então apagar uma linha não muda as outras.
    const c = createNotebookFromMaterial(
      text({ texto: 'A\nB\nC.', traducaoAlinhada: ['a', 'b', 'c'], marcacoesTexto: [0] }),
      { titulo: 'T', hoje: DAY1 }
    );
    const pkg = content(removeItems(c, id(c, 0), [1]), 0);
    expect(pkg).toMatchObject({
      texto: 'A\nC.',
      traducaoAlinhada: ['a', 'c'],
      marcacoesTexto: [0],
    });
  });
});

describe('moveLesson e moveItem', () => {
  test('reordena as lições', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const after = moveLesson(c, id(c, 2), 0);
    expectPure(c, snapshot, after);
    expect(after.sessoes.map((l) => l.id)).toEqual([id(c, 2), id(c, 0), id(c, 1)]);
    expect(reasonOf(() => moveLesson(c, id(c, 0), 3))).toBe('posicao');
    expect(reasonOf(() => moveLesson(c, id(c, 0), -1))).toBe('posicao');
    expect(reasonOf(() => moveLesson(c, 'nao-existe', 0))).toBe('semLicao');
  });

  test('reordena os itens com todos os campos', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const after = moveItem(c, id(c, 0), 0, 2);
    expectPure(c, snapshot, after);
    const pkg = content(after, 0);
    expectAligned(pkg);
    expect(pkg.itens).toEqual(['train', 'lorry', 'ticket']);
    expect(pkg.progresso).toEqual([null, null, PROGRESS]);
    expect(pkg.favoritos).toEqual([false, false, true]);
    expect(pkg.contextos).toEqual(['', '', 'Buy a ticket.']);
  });

  test('recusa posições fora e não reordena os parágrafos de um Texto', () => {
    const c = notebook();
    expect(reasonOf(() => moveItem(c, id(c, 0), 5, 0))).toBe('item');
    expect(reasonOf(() => moveItem(c, id(c, 0), 0, 3))).toBe('posicao');
    expect(reasonOf(() => moveItem(c, id(c, 2), 0, 1))).toBe('ordemTexto');
  });
});

describe('renameNotebook', () => {
  test('troca o título, e o nome-base dos arquivos acompanha', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const after = renameNotebook(c, '  Inglês para viagem  ');
    expectPure(c, snapshot, after);
    expect(after.titulo).toBe('Inglês para viagem');
    expect(notebookBaseName(after)).toContain('ingles-para-viagem');
    expect(renameNotebook(c, 'x'.repeat(200)).titulo).toHaveLength(200);
  });

  test('recusa título vazio, só espaços, longo demais ou que não é texto', () => {
    const c = notebook();
    expect(reasonOf(() => renameNotebook(c, ''))).toBe('titulo');
    expect(reasonOf(() => renameNotebook(c, '   '))).toBe('titulo');
    expect(reasonOf(() => renameNotebook(c, null))).toBe('titulo');
    expect(reasonOf(() => renameNotebook(c, 'x'.repeat(201)))).toBe('tituloLongo');
  });
});

describe('setReviewDate', () => {
  test('muda a data sem mudar a etapa; no passado, aceita com aviso', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const after = setReviewDate(c, id(c, 0), '2026-12-25');
    expectPure(c, snapshot, after);
    expect(after.sessoes[0]).toMatchObject({ dataRevisao: '2026-12-25', etapaRevisao: 0 });
    expect(reviewDateNotice('2026-12-25', { hoje: TODAY })).toBeNull();
    expect(reviewDateNotice('2026-12-10', { hoje: TODAY })).toBeNull();
    const past = setReviewDate(c, id(c, 0), '2026-12-05');
    expect(past.sessoes[0].dataRevisao).toBe('2026-12-05');
    expect(reviewDateNotice('2026-12-05', { hoje: TODAY })).toBe(PAST_DATE_NOTICE);
  });

  test('recusa data inválida', () => {
    const c = notebook();
    for (const date of ['2026-02-30', '25/12/2026', '', null, '2026-1-1']) {
      expect(reasonOf(() => setReviewDate(c, id(c, 0), date))).toBe('data');
    }
    expect(reasonOf(() => setReviewDate(c, 'nao-existe', '2026-12-25'))).toBe('semLicao');
  });
});

describe('setItemLevel: "Entendi" e "Revisar"', () => {
  test('marca um item e vários de uma vez, mantendo as datas do progresso', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const one = setItemLevel(c, id(c, 0), [0], ITEM_LEVELS.UNDERSTOOD);
    expectPure(c, snapshot, one);
    expect(content(one, 0).progresso[0]).toEqual({ ...PROGRESS, nivel: 'forte' });
    const many = setItemLevel(c, id(c, 0), [1, 2], ITEM_LEVELS.REVIEW);
    expect(content(many, 0).progresso).toEqual([
      PROGRESS,
      { revisadoEm: '', revisarEm: '', nivel: 'fraca' },
      { revisadoEm: '', revisarEm: '', nivel: 'fraca' },
    ]);
    expectAligned(content(many, 0));
    const phrases = setItemLevel(c, id(c, 1), [0], ITEM_LEVELS.UNDERSTOOD);
    expect(content(phrases, 1).progresso[0].nivel).toBe('forte');
  });

  test('recusa nível desconhecido, Texto e índices fora', () => {
    const c = notebook();
    expect(reasonOf(() => setItemLevel(c, id(c, 0), [0], 'facil'))).toBe('nivel');
    expect(reasonOf(() => setItemLevel(c, id(c, 2), [0], 'forte'))).toBe('nivelTexto');
    expect(reasonOf(() => setItemLevel(c, id(c, 0), [9], 'forte'))).toBe('item');
  });
});

describe('setTextMarks: trechos "Revisar" no Texto', () => {
  test('marca e desmarca trechos', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const marked = setTextMarks(c, id(c, 2), [0, 4], true);
    expectPure(c, snapshot, marked);
    expect(content(marked, 2).marcacoesTexto).toEqual([0, 2, 4]);
    const unmarked = setTextMarks(c, id(c, 2), [2, 4], false);
    expect(content(unmarked, 2).marcacoesTexto).toBeUndefined();
  });

  test('texto sem marcações: marcar cria a lista, e apagar parágrafos não cria nenhuma', () => {
    const c = createNotebookFromMaterial(text({ marcacoesTexto: undefined }), {
      titulo: 'T',
      hoje: DAY1,
    });
    expect(content(c, 0).marcacoesTexto).toBeUndefined();
    expect(content(setTextMarks(c, id(c, 0), [1], true), 0).marcacoesTexto).toEqual([1]);
    const removed = content(removeItems(c, id(c, 0), [0]), 0);
    expect(removed.marcacoesTexto).toBeUndefined();
    expect(removed.traducaoAlinhada).toEqual(ALIGNED.slice(1));
  });

  test('recusa listas e trechos fora do texto', () => {
    const c = notebook();
    expect(reasonOf(() => setTextMarks(c, id(c, 0), [0], true))).toBe('soTexto');
    expect(reasonOf(() => setTextMarks(c, id(c, 2), [6], true))).toBe('trecho');
    expect(reasonOf(() => setTextMarks(c, id(c, 2), [], true))).toBe('trecho');
    expect(reasonOf(() => setTextMarks(c, id(c, 2), null, true))).toBe('trecho');
  });
});

describe('setReviewMode e setLessonStudy (E01)', () => {
  test('troca o modo sem apagar datas; a escada tira o campo', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const interval = setReviewMode(c, { modo: 'intervalo', dias: 360 });
    expectPure(c, snapshot, interval);
    expect(interval.revisao).toEqual({ modo: 'intervalo', dias: 360 });
    expect(interval.sessoes).toEqual(c.sessoes);
    const none = setReviewMode(interval, { modo: 'nenhum' });
    expect(none.revisao).toEqual({ modo: 'nenhum' });
    expect(notebookStatus(none, { hoje: TODAY })).toBe(NOTEBOOK_STATUS.recordacao);
    const ladder = setReviewMode(none, { modo: 'escada' });
    expect('revisao' in ladder).toBe(false);
    expect(ladder).toEqual(c);
  });

  test('recusa modo e intervalo inválidos', () => {
    const c = notebook();
    for (const mode of [
      null,
      { modo: 'outro' },
      { modo: 'intervalo' },
      { modo: 'intervalo', dias: 0 },
      { modo: 'intervalo', dias: 361 },
      { modo: 'intervalo', dias: 1.5 },
    ]) {
      expect(reasonOf(() => setReviewMode(c, mode))).toBe('modoRevisao');
    }
  });

  test('desmarca e marca "Estudar este conteúdo" sem mexer nas datas', () => {
    const c = notebook();
    const snapshot = structuredClone(c);
    const off = setLessonStudy(c, id(c, 0), false);
    expectPure(c, snapshot, off);
    expect(off.sessoes[0].estudar).toBe(false);
    expect(off.sessoes[0].dataRevisao).toBe(c.sessoes[0].dataRevisao);
    const on = setLessonStudy(off, id(c, 0), true);
    expect('estudar' in on.sessoes[0]).toBe(false);
    expect(on).toEqual(c);
    expect(reasonOf(() => setLessonStudy(c, id(c, 0), 'sim'))).toBe('estudar');
  });
});

describe('campos opcionais e recálculos', () => {
  test('as operações mantêm a cópia quebrada e a recuperação (Prompt 11)', () => {
    const c = { ...recordBrokenCopy(notebook(), { hoje: DAY3 }), recuperadoEm: '2026-12-03' };
    const operations = [
      (n) => removeLesson(n, id(n, 1)),
      (n) => removeItems(n, id(n, 0), [0]),
      (n) => moveLesson(n, id(n, 0), 2),
      (n) => moveItem(n, id(n, 0), 0, 1),
      (n) => renameNotebook(n, 'Novo'),
      (n) => setReviewDate(n, id(n, 0), '2026-12-20'),
      (n) => setItemLevel(n, id(n, 0), [0], 'forte'),
      (n) => setTextMarks(n, id(n, 2), [0], true),
      (n) => setReviewMode(n, { modo: 'nenhum' }),
      (n) => setLessonStudy(n, id(n, 0), false),
    ];
    for (const operation of operations) {
      expect(operation(c)).toMatchObject({
        copiaQuebradaEm: c.copiaQuebradaEm,
        avisosCopiaQuebrada: c.avisosCopiaQuebrada,
        recuperadoEm: '2026-12-03',
        idioma: 'en',
      });
    }
  });

  test('o status e a situação das revisões acompanham as operações', () => {
    const c = notebook();
    // As três lições têm revisão marcada para antes de hoje: atrasadas.
    expect(pendingReviews(c, { hoje: TODAY })).toBe(3);
    let after = setReviewDate(c, id(c, 0), '2026-12-30');
    after = removeLesson(after, id(c, 1));
    expect(pendingReviews(after, { hoje: TODAY })).toBe(1);
    after = setLessonStudy(after, id(c, 2), false);
    expect(notebookStatus(after, { hoje: TODAY })).toBe(NOTEBOOK_STATUS.semEstudoSemPendentes);
  });

  test('apagar a lição de origem passa o link das repetidas para a próxima mais antiga', () => {
    let c = createNotebookFromMaterial(words(), { titulo: 'Inglês', hoje: DAY1 });
    c = appendLessonFromMaterial(c, words({ titulo: 'B' }), { hoje: DAY2 });
    c = appendLessonFromMaterial(c, words({ titulo: 'C' }), { hoje: DAY3 });
    expect(repeatedWords(c).get(id(c, 2))[0].origem).toEqual({ id: id(c, 0), numero: 1 });
    const after = removeLesson(c, id(c, 0));
    expect(repeatedWords(after).get(id(c, 2))[0].origem).toEqual({ id: id(c, 1), numero: 1 });
    expect(repeatedWords(after).get(id(c, 1))).toEqual([]);
  });
});

describe('versão nova e "Desfazer"', () => {
  test('várias operações e um "Desfazer" somam a versão uma vez só, ao baixar', () => {
    const origin = notebook();
    let history = startHistory(origin);
    expect(canUndo(history)).toBe(false);
    expect(undoHistory(history)).toBe(history);
    history = pushHistory(history, removeItems(history.current, id(origin, 0), [0]));
    history = pushHistory(history, renameNotebook(history.current, 'Novo'));
    history = pushHistory(history, moveLesson(history.current, id(origin, 2), 0));
    expect(history.current.versaoConteudo).toBe(origin.versaoConteudo);
    history = undoHistory(history);
    expect(history.current.titulo).toBe('Novo');
    expect(history.current.sessoes[0].id).toBe(id(origin, 0));
    const downloaded = newNotebookVersion(history.current, origin, { hoje: TODAY });
    expect(downloaded.versaoConteudo).toBe(origin.versaoConteudo + 1);
    expect(downloaded.dataAtualizacao).toBe('2026-12-10');
    // Desfazer tudo volta ao Caderno enviado.
    history = undoHistory(undoHistory(history));
    expect(history.current).toBe(origin);
    expect(canUndo(history)).toBe(false);
  });

  test('o histórico guarda até MAX_HISTORY passos e é imutável', () => {
    const origin = notebook();
    let history = startHistory(origin);
    for (let i = 0; i < MAX_HISTORY + 5; i++) {
      history = pushHistory(history, renameNotebook(origin, `Título ${i}`));
    }
    expect(history.past).toHaveLength(MAX_HISTORY);
    expect(Object.isFrozen(history)).toBe(true);
    expect(Object.isFrozen(history.past)).toBe(true);
  });
});

/** Gera o mapa sem rasterizador (o texto não latino não entra nestes testes). */
const pageMap = (c, uiLanguage = 'pt-BR') =>
  notebookPageMap(c, { jsPDF, rasterize: null, idiomaInterface: uiLanguage });

const manyWords = (n, data = {}) =>
  words({
    itens: Array.from({ length: n }, (_, i) => `word${i}`),
    significados: Array.from({ length: n }, (_, i) => `significado ${i}`),
    notas: undefined,
    contextos: undefined,
    traducao: Array.from({ length: n }, (_, i) => `palavra${i}`),
    progresso: Array.from({ length: n }, () => PROGRESS),
    favoritos: undefined,
    ...data,
  });

/** Todos os itens aparecem nas páginas de itens, em ordem e sem faltar nenhum. */
function itemsOf(lesson) {
  return lesson.paginas.filter((p) => p.secao === 'itens').flatMap((p) => p.itens);
}

describe('mapa de páginas', () => {
  test('lição curta: uma página com todos os itens; a tradução em página própria', () => {
    const c = notebook();
    const map = pageMap(c);
    expect(map.map((l) => [l.id, l.numero])).toEqual([
      [id(c, 0), 1],
      [id(c, 1), 2],
      [id(c, 2), 3],
    ]);
    expect(map[0].paginas).toEqual([
      { pagina: 1, secao: 'itens', itens: [0, 1, 2] },
      { pagina: 2, secao: 'favoritos', itens: [] },
      { pagina: 3, secao: 'traducao', itens: [] },
    ]);
    expect(map[1].paginas).toEqual([{ pagina: 1, secao: 'itens', itens: [0, 1] }]);
    // Texto com tradução alinhada: os parágrafos, pelos trechos.
    expect(map[2].paginas).toEqual([{ pagina: 1, secao: 'itens', itens: [0, 1, 2, 3] }]);
  });

  test('lição longa: os itens se dividem pelas páginas, contadas do início da lição', () => {
    let c = createNotebookFromMaterial(sentences(), { titulo: 'Inglês', hoje: DAY1 });
    c = appendLessonFromMaterial(c, manyWords(80), { hoje: DAY2 });
    const [, lesson] = pageMap(c);
    const items = lesson.paginas.filter((p) => p.secao === 'itens');
    expect(items.length).toBeGreaterThan(2);
    expect(items[0].pagina).toBe(1);
    expect(itemsOf(lesson)).toEqual(Array.from({ length: 80 }, (_, i) => i));
    expect(lesson.paginas.at(-1).secao).toBe('traducao');
    expect(lesson.paginas.map((p) => p.pagina)).toEqual(lesson.paginas.map((_, i) => i + 1));
  });

  test('lista sem detalhes (em colunas) e Texto longo também entram no mapa', () => {
    const plain = words({
      itens: Array.from({ length: 300 }, (_, i) => `w${i}`),
      significados: undefined,
      notas: undefined,
      contextos: undefined,
      traducao: undefined,
      progresso: undefined,
      favoritos: undefined,
    });
    const paragraph = 'This is a long sentence about trains and buses. '.repeat(140).trim();
    const longText = [
      'Title',
      ...Array.from({ length: 30 }, (_, i) => `Paragraph ${i}.`),
      paragraph,
    ].join('\n\n');
    let c = createNotebookFromMaterial(plain, { titulo: 'Inglês', hoje: DAY1 });
    c = appendLessonFromMaterial(
      c,
      text({ texto: longText, traducaoAlinhada: undefined, marcacoesTexto: undefined }),
      { hoje: DAY2 }
    );
    c = appendLessonFromMaterial(
      c,
      text({ texto: longText, traducaoAlinhada: undefined, marcacoesTexto: [0, 31] }),
      { hoje: DAY3 }
    );
    const [list, plainText, markedText] = pageMap(c);
    expect(list.paginas.length).toBeGreaterThan(1);
    expect(itemsOf(list)).toEqual(Array.from({ length: 300 }, (_, i) => i));
    for (const lesson of [plainText, markedText]) {
      const all = itemsOf(lesson);
      expect([...new Set(all)]).toEqual(Array.from({ length: 32 }, (_, i) => i));
      // O parágrafo longo (o último) aparece em mais de uma página.
      expect(all.filter((index) => index === 31).length).toBeGreaterThan(1);
    }
  });

  test('igual com os mesmos parâmetros e diferente com outro idioma da interface', () => {
    // Com este tamanho, "Significado: …" quebra a linha em português e "Meaning: …" não.
    const meaning = `mmmmm ${'abcd '.repeat(17)}`.slice(0, 88);
    const material = manyWords(40, {
      significados: Array.from({ length: 40 }, () => meaning),
      traducao: undefined,
      progresso: undefined,
    });
    let c = createNotebookFromMaterial(material, { titulo: 'Inglês', hoje: DAY1 });
    c = appendLessonFromMaterial(c, text(), { hoje: DAY2 });
    expect(pageMap(c)).toEqual(pageMap(c));
    expect(pageMap(c, 'en-US')).not.toEqual(pageMap(c, 'pt-BR'));
  });

  test('igual no Caderno leve e no completo, mesmo com o início das lições em outra página', async () => {
    let c = createNotebookFromMaterial(manyWords(60), { titulo: 'Inglês', hoje: DAY1 });
    c = appendLessonFromMaterial(c, text(), { hoje: DAY2 });
    const options = { jsPDF, rasterize: null, idiomaInterface: 'pt-BR', hoje: TODAY };
    const light = generateNotebookDocument(c, { ...options, copia: lightCopy(c, { hoje: TODAY }) });
    const full = generateNotebookDocument(c, { ...options, copia: await fullPdfCopy(c, TODAY) });
    const map = (pages) => pages.map(({ id: lessonId, paginas }) => ({ lessonId, paginas }));
    expect(map(full.pages)).toEqual(map(light.pages));
    expect(map(light.pages)).toEqual(
      pageMap(c).map(({ id: lessonId, paginas }) => ({ lessonId, paginas }))
    );
  });

  test('apagar página pelo mapa', () => {
    let c = createNotebookFromMaterial(sentences(), { titulo: 'Inglês', hoje: DAY1 });
    c = appendLessonFromMaterial(c, manyWords(80), { hoje: DAY2 });
    const map = pageMap(c);
    const page2 = map[1].paginas[1].itens;
    const after = removePage(c, map, id(c, 1), 2);
    const pkg = content(after, 1);
    expectAligned(pkg);
    expect(pkg.itens).toHaveLength(80 - page2.length);
    expect(pkg.itens).not.toContain(`word${page2[0]}`);
    expect(after.versaoConteudo).toBe(c.versaoConteudo);
    const last = map[1].paginas.at(-1).pagina;
    expect(reasonOf(() => removePage(c, map, id(c, 1), last))).toBe('paginaSemItens');
    expect(reasonOf(() => removePage(c, map, id(c, 1), 99))).toBe('pagina');
    expect(reasonOf(() => removePage(c, map, 'nao-existe', 1))).toBe('semLicao');
    // Apagar a página única de uma lição apaga todos os itens: recusado.
    expect(reasonOf(() => removePage(c, map, id(c, 0), 1))).toBe('licaoVazia');
  });
});

describe('ida e volta pelos arquivos depois de cada operação', () => {
  const reopened = async (file) =>
    uploadState((await readUploadedNotebook([file])).state).openEntry.caderno;
  const jsonFile = (data) =>
    new File([JSON.stringify(data)], 'c.json', { type: 'application/json' });
  const pdfFile = () => new File([new Uint8Array(8)], 'c.pdf', { type: 'application/pdf' });
  const epubFile = (bytes) => new File([bytes], 'c.epub', { type: 'application/epub+zip' });

  const operations = {
    removeLesson: (n) => removeLesson(n, id(n, 1)),
    removeItems: (n) => removeItems(n, id(n, 2), [1]),
    moveLesson: (n) => moveLesson(n, id(n, 2), 0),
    moveItem: (n) => moveItem(n, id(n, 0), 2, 0),
    renameNotebook: (n) => renameNotebook(n, 'Novo título'),
    setReviewDate: (n) => setReviewDate(n, id(n, 0), '2026-12-05'),
    setItemLevel: (n) => setItemLevel(n, id(n, 0), [0, 1], 'forte'),
    setTextMarks: (n) => setTextMarks(n, id(n, 2), [0], true),
    setReviewMode: (n) => setReviewMode(n, { modo: 'intervalo', dias: 10 }),
    setLessonStudy: (n) => setLessonStudy(n, id(n, 1), false),
  };

  test.each(Object.keys(operations))('%s: JSON, PDF e EPUB reabertos iguais', async (name) => {
    const origin = notebook();
    const c = newNotebookVersion(operations[name](origin), origin, { hoje: TODAY });
    expect(await reopened(jsonFile(c))).toEqual(c);

    const pdfCopy = await fullPdfCopy(c, TODAY);
    // O PDF é gerado de verdade; o pdf.js de mentira devolve o marcador dele.
    generateNotebookDocument(c, { jsPDF, rasterize: null, hoje: TODAY, copia: pdfCopy });
    fakePdf.keywords = pdfCopy.marcador;
    expect(await reopened(pdfFile())).toEqual(c);

    const epubCopy = await fullEpubCopy(c, TODAY);
    const { bytes } = generateNotebookEpub(c, {
      zipSync: fflate.zipSync,
      copia: epubCopy,
      hoje: TODAY,
    });
    expect(await reopened(epubFile(bytes))).toEqual(c);
  });
});

describe('textos nos 8 idiomas', () => {
  const texts = [...Object.values(MANAGE_MESSAGES), PAST_DATE_NOTICE];
  const languages = Object.keys(UI_LANGUAGES).filter((language) => language !== 'pt-BR');

  test.each(languages)('%s: todos os textos traduzidos', (language) => {
    expect(texts.filter((t) => translate(t, language) === t)).toEqual([]);
  });

  test('as mensagens repetidas são as mesmas do Caderno e do "Editar"', () => {
    expect(MANAGE_MESSAGES.titulo).toBe(NOTEBOOK_MESSAGES.titulo);
    expect(MANAGE_MESSAGES.data).toBe(NOTEBOOK_MESSAGES.data);
    expect(REVIEW_STEPS).toHaveLength(6);
  });
});
