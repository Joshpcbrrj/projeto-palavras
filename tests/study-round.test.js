/**
 * "Repetir só o que faltou" na tela de estudo (Decisão 126e): a rodada treina os itens que
 * faltaram, e o resultado, os arquivos e a revisão do Caderno seguem a primeira passada.
 */
import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  openMp3Export: vi.fn(),
  finishLessonReview: vi.fn(),
  exportPdfFromButton: vi.fn(),
  bindNotebookButtons: vi.fn(),
}));
vi.mock('../js/ui/addToNotebook.js', async (importOriginal) => ({
  ...(await importOriginal()),
  bindNotebookButtons: mocks.bindNotebookButtons,
}));
vi.mock('../js/ui/exportActions.js', async (importOriginal) => ({
  ...(await importOriginal()),
  exportPdfFromButton: mocks.exportPdfFromButton,
}));
vi.mock('../js/ui/mp3Dialog.js', () => ({ openMp3Export: mocks.openMp3Export }));
vi.mock('../js/ui/lessonReview.js', async (importOriginal) => ({
  ...(await importOriginal()),
  finishLessonReview: mocks.finishLessonReview,
}));

import { StudyScreen } from '../js/screens/StudyScreen.js';
import { settings } from '../js/services/settings.js';
import { isoDate } from '../js/core/utils.js';
import { createPackage } from '../js/contracts/package.js';
import { suggestResult } from '../js/study/lesson-review.js';
import { toast } from '../js/ui/toast.js';

const WORDS = ['apple', 'bridge', 'car', 'door', 'egg'];
const MEANINGS = ['maçã', 'ponte', 'carro', 'porta', 'ovo'];
const SENTENCES = ['One.', 'Two.', 'Three.', 'Four.'];

let root;
let screen;

beforeEach(() => {
  settings._reset();
  settings.set('audioAutomatico', false);
  Object.values(mocks).forEach((mock) => mock.mockReset());
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
  vi.useFakeTimers();
});

afterEach(() => {
  screen?.unmount?.();
  screen = null;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const $ = (selector) => root.querySelector(selector);
const text = (selector) => $(selector).textContent.replace(/\s+/g, ' ').trim();
const settle = () => vi.advanceTimersByTimeAsync(0);
const click = async (selector) => {
  $(selector).click();
  await settle();
};

async function start(type, params, mode = {}) {
  screen = new StudyScreen(type, params);
  Object.assign(screen, mode);
  screen.config.embaralhar = false;
  mountScreen(screen, root);
  await click('#btnStart');
}

const quizMaterial = (extra = {}) =>
  createPackage({
    tipo: 'palavras',
    itens: WORDS,
    significados: MEANINGS,
    revisao: null,
    ...extra,
  });
const startQuiz = (material = quizMaterial()) =>
  start('palavras', { material, itens: material.itens }, { quizMode: true });
const startListening = (params = {}) =>
  start('frases', { itens: SENTENCES, ...params }, { activeListening: true });

/** Responde o quiz até o fim: erra as palavras da lista e acerta as outras. */
async function answerQuiz(wrong = []) {
  const { total } = screen.sessao;
  for (let i = 0; i < total; i++) {
    const correct = !wrong.includes(screen.sessao.currentItem);
    const option = screen.quizOptions.findIndex(({ correta }) => correta === correct);
    await click(`[data-quiz-option="${option}"]`);
    await click('#btnNext');
  }
}

/** Marca as frases até o fim: `marks` por frase, e "Entendi" nas outras. */
async function markAll(marks = {}) {
  const { total } = screen.sessao;
  for (let i = 0; i < total; i++) {
    screen.listeningRevealed = true;
    await click(`[data-listening="${marks[screen.sessao.currentItem] ?? 'entendi'}"]`);
  }
}

async function exported(selection = 'todos') {
  await click(`input[name="pdfItens"][value="${selection}"]`);
  await click('#btnExportMp3');
  return mocks.openMp3Export.mock.calls.at(-1)[0];
}

describe('Quiz de Palavras', () => {
  test('repete só as erradas até não faltar nada, e o arquivo sai com todas', async () => {
    await startQuiz();
    await answerQuiz(['bridge', 'egg']);
    const before = await exported();
    expect(text('#btnRepeatMissed')).toBe('🎯 Repetir só o que faltou (2)');
    expect(text('.result__note')).toContain('É só um treino');

    await click('#btnRepeatMissed');
    expect([...screen.sessao.itens].sort()).toEqual(['bridge', 'egg']);
    expect(text('#studyCounter')).toBe('Palavra 1 de 2');
    expect(text('[data-round-notice]')).toContain('Repetindo só o que faltou.');
    expect($('#studyChangesNotice')).toBeNull();

    await answerQuiz(['egg']);
    expect(text('.result__message')).toBe('Você acertou 1 de 2. Ainda falta 1.');
    expect(document.activeElement).toBe($('#roundTitle'));

    await click('#btnRepeatLeft');
    expect(screen.sessao.itens).toEqual(['egg']);
    await answerQuiz();
    expect(text('.result__message')).toBe('Você acertou tudo nesta rodada.');
    expect($('#btnRepeatLeft')).toBeNull();

    await click('#btnBackToResult');
    expect(text('.stat__value')).toBe('5');
    expect(text('#btnRepeatMissed')).toBe('🎯 Repetir só o que faltou (2)');
    expect(document.activeElement).toBe($('#btnRepeatMissed'));
    const after = await exported();
    expect(after).toEqual(before);
    expect(after.itens).toEqual(WORDS);
  });

  test('tudo certo ou estudo sem perguntas: o botão não aparece', async () => {
    await startQuiz();
    await answerQuiz();
    expect($('#btnRepeatMissed')).toBeNull();
    expect($('.result__note')).toBeNull();
    screen.unmount();

    await start('palavras', { itens: WORDS });
    await click('#btnEnd');
    expect($('#btnRepeatMissed')).toBeNull();
  });

  test('voltar e acertar não apaga o erro: vale a primeira resposta', async () => {
    await startQuiz();
    const wrong = screen.quizOptions.findIndex(({ correta }) => !correta);
    await click(`[data-quiz-option="${wrong}"]`);
    await click('#btnNext');
    await click('#btnPrevious');
    await click(`[data-quiz-option="${screen.quizOptions.findIndex(({ correta }) => correta)}"]`);
    await click('#btnEnd');
    expect(text('#btnRepeatMissed')).toContain('(1)');
  });

  test('encerrar no meio: o que não foi respondido ainda falta', async () => {
    await startQuiz();
    await answerQuiz(['apple', 'car', 'egg']);
    await click('#btnRepeatMissed');
    await click('#btnEnd');
    expect(text('.result__message')).toBe('Você acertou 0 de 3. Ainda faltam 3.');
    await click('#btnBackToResult');
    expect(text('h2')).toBe('Estudo concluído!');
  });

  test('significado apagado no resultado: avisa e não sai dele', async () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    await startQuiz();
    await answerQuiz(['car']);
    screen.meaningsByItem.set('car', ' ');
    await click('#btnRepeatMissed');
    expect(notice).toHaveBeenCalledOnce();
    expect(screen.round).toBeNull();
    expect($('#btnRepeatMissed')).not.toBeNull();
  });

  test('o título e as escolhas do resultado continuam depois da rodada', async () => {
    await startQuiz();
    await answerQuiz(['car']);
    $('#pdfTitle').value = 'Minha lista';
    $('#pdfReview').value = '7';
    $('#pdfIncludeFavorites').checked = true;
    await click('#btnRepeatMissed');
    await click('#btnEnd');
    await click('#btnBackToResult');
    expect($('#pdfTitle').value).toBe('Minha lista');
    expect($('#pdfReview').value).toBe('7');
    expect($('#pdfIncludeFavorites').checked).toBe(true);
  });

  test('a rodada não agenda revisão nem reabre o aviso do que já foi guardado', async () => {
    const revisao = { etapa: 1, intervaloDias: 3, criadoEm: '2027-01-01', revisarEm: '2027-01-04' };
    await startQuiz(quizMaterial({ revisao }));
    const wrong = screen.quizOptions.findIndex(({ correta }) => !correta);
    await click(`[data-quiz-option="${wrong}"]`);
    await click('#btnEnd');
    const { material } = screen;
    screen.setPendingChanges(false);

    await click('#btnRepeatMissed');
    await answerQuiz();
    await click('#btnBackToResult');
    expect(screen.material).toBe(material);
    expect(screen.advancedReview).toBeFalsy();
    expect(screen.pendingChanges).toBe(false);
    expect($('#studyChangesNotice').hidden).toBe(true);
  });

  test.each([
    ['durante a rodada', false],
    ['depois de voltar ao resultado', true],
  ])('o PDF que termina %s conta como guardado', async (_, back) => {
    let finish;
    mocks.exportPdfFromButton.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    await startQuiz();
    await answerQuiz(['car']);
    await click('#btnExport');
    await click('#btnRepeatMissed');
    await click('#btnEnd');
    if (back) await click('#btnBackToResult');
    const pacote = { ...quizMaterial(), titulo: 'Guardado' };
    finish({ pacote });
    await settle();
    if (!back) await click('#btnBackToResult');
    expect(screen.material).toBe(pacote);
    expect(screen.pendingChanges).toBe(false);
    expect($('#studyChangesNotice').hidden).toBe(true);
  });

  test('o Caderno guardado durante a rodada vale; o de uma sessão já trocada, não', async () => {
    await startQuiz();
    await answerQuiz(['car']);
    const { onKept } = mocks.bindNotebookButtons.mock.calls.at(-1)[2];
    await click('#btnRepeatMissed');
    onKept();
    expect(screen.pendingChanges).toBe(false);

    await click('#btnEnd');
    await click('#btnBackToResult');
    await click('#btnAgain');
    onKept();
    expect(screen.pendingChanges).toBe(true);
  });

  test('o PDF que termina depois de sair da tela não muda nada', async () => {
    let finish;
    mocks.exportPdfFromButton.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    await startQuiz();
    await answerQuiz(['car']);
    await click('#btnExport');
    const { material } = screen;
    screen.unmount();
    finish({ pacote: { ...quizMaterial(), titulo: 'Guardado' } });
    await settle();
    expect(screen.material).toBe(material);
    expect(screen.pendingChanges).toBe(true);
  });

  test('"Estudar de novo" depois da rodada leva todos os itens e zera as respostas', async () => {
    await startQuiz();
    await answerQuiz(['car']);
    await click('#btnRepeatMissed');
    await click('#btnEnd');
    await click('#btnBackToResult');
    await click('#btnAgain');
    expect(screen.sessao.total).toBe(5);
    expect($('#studyChangesNotice')).not.toBeNull();
    await answerQuiz();
    expect($('#btnRepeatMissed')).toBeNull();
  });
});

describe('Frases', () => {
  test('no ditado, entram a frase com erro e a revelada; a certa, não', async () => {
    await start('frases', { itens: SENTENCES.slice(0, 3) }, { dictationMode: true });
    $('#dictationAnswer').value = 'one';
    await click('#btnCheckDictation');
    await click('#btnNext');
    $('#dictationAnswer').value = 'too';
    await click('#btnCheckDictation');
    await click('#btnNext');
    await click('#btnRevealDictation');
    await click('#btnNext');

    await click('#btnRepeatMissed');
    expect([...screen.sessao.itens].sort()).toEqual(['Three.', 'Two.']);
  });

  test('"Entendi" na rodada não muda a marca: volta amanhã', async () => {
    await startListening();
    await markAll({ 'Two.': 'revisar', 'Four.': 'pular' });
    expect(text('.result__message')).toBe('Entendi: 2 · Para revisar: 1');
    expect($('.stats').textContent).not.toContain('Entendi');

    await click('#btnRepeatMissed');
    expect(screen.sessao.itens).toEqual(['Two.']);
    await markAll();
    expect(text('.result__message')).toBe('Você entendeu tudo nesta rodada.');
    await click('#btnBackToResult');

    expect(text('.result__message')).toBe('Entendi: 2 · Para revisar: 1');
    const { itens, progresso } = await exported();
    expect(itens).toEqual(SENTENCES);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    expect(progresso[1]).toMatchObject({ nivel: 'fraca', revisarEm: isoDate(tomorrow) });
    expect(progresso[3]).toBeNull();
  });

  test('"Continuar sem classificar" na rodada mantém a frase entre as que faltam', async () => {
    await startListening();
    await markAll({ 'One.': 'revisar', 'Two.': 'revisar' });
    await click('#btnRepeatMissed');
    await markAll({ 'One.': 'pular' });
    expect(text('.result__message')).toBe('Você entendeu 1 de 2. Ainda falta 1.');
  });
});

describe('Marcador da escuta ativa aberto em outro modo', () => {
  test('sem como responder a rodada, o botão não aparece', async () => {
    await start('frases', { itens: SENTENCES });
    screen.marcacoesEscuta.set(0, 'revisar');
    await click('#btnEnd');
    expect($('#btnRepeatMissed')).toBeNull();
  });
});

describe('Revisão do Caderno', () => {
  const content = { tipo: 'frases', idioma: 'en-US', itens: SENTENCES };
  const lessonReview = {
    notebookId: 'n',
    notebookTitle: 'Viagem',
    lessonId: 'l',
    number: 1,
    itemDays: 3,
    content,
  };

  test('durante e depois da rodada, a sugestão é a da primeira passada', async () => {
    mocks.finishLessonReview.mockResolvedValue(false);
    await startListening({ lessonReview });
    await markAll({ 'One.': 'revisar', 'Two.': 'revisar' });
    const suggestion = async () => {
      await click('[data-finish-review]');
      return suggestResult(content, mocks.finishLessonReview.mock.calls.at(-1)[1]);
    };
    const first = await suggestion();
    expect(first).toEqual({ remembered: false, ratio: 0.5, studied: 4 });

    await click('#btnRepeatMissed');
    expect(await suggestion()).toEqual(first);
    await markAll();
    expect(await suggestion()).toEqual(first);
    await click('#btnBackToResult');
    expect(await suggestion()).toEqual(first);
  });
});
