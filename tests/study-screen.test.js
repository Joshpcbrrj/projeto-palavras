/**
 * Tela de estudo: configuração, controles da sessão, ditado, quiz e resultado.
 * Complementa os fluxos de screens.test.js com os caminhos que eles não percorrem.
 */
import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  exportPdfFromButton: vi.fn(),
  openKit: vi.fn(),
  openMp3Export: vi.fn(),
  downloadFile: vi.fn(),
}));
vi.mock('../js/ui/exportActions.js', async (importOriginal) => ({
  ...(await importOriginal()),
  exportPdfFromButton: mocks.exportPdfFromButton,
  openKit: mocks.openKit,
}));
vi.mock('../js/ui/mp3Dialog.js', () => ({ openMp3Export: mocks.openMp3Export }));
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: mocks.downloadFile,
}));

import { StudyScreen } from '../js/screens/StudyScreen.js';
import { settings } from '../js/services/settings.js';
import { createPackage } from '../js/contracts/package.js';
import { speaker } from '../js/audio/index.js';
import { setNavigator } from '../js/core/nav.js';
import { finishReturn, viewerDraft } from '../js/ui/fileViewerLink.js';
import { toast } from '../js/ui/toast.js';

let root;
let screen;
let navigate;

beforeEach(() => {
  settings._reset();
  Object.values(mocks).forEach((mock) => mock.mockReset());
  navigate = vi.fn();
  setNavigator(navigate);
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});

afterEach(() => {
  screen?.unmount?.();
  screen = null;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const $ = (selector) => root.querySelector(selector);
const click = (selector) => $(selector).click();
const change = (selector, value) => {
  const field = $(selector);
  if (typeof value === 'boolean') field.checked = value;
  else field.value = value;
  field.dispatchEvent(new Event(field.type === 'range' ? 'input' : 'change', { bubbles: true }));
};
const key = (key, target = document.body) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

function chooseFile(input, name, content) {
  const file = new File([content], name, { type: 'text/plain' });
  Object.defineProperty(input, 'files', { configurable: true, value: [file] });
  input.dispatchEvent(new Event('change'));
}

/** Monta uma sessão sem áudio automático, na ordem original, e começa o estudo. */
async function startStudy(type, items, adjustments = {}) {
  vi.useFakeTimers();
  settings.set('audioAutomatico', false);
  screen = new StudyScreen(type, { itens: items, ...adjustments.params });
  Object.assign(screen, adjustments.screen);
  screen.config.embaralhar = false;
  screen.config.tempo = 30;
  mountScreen(screen, root);
  click('#btnStart');
  await vi.advanceTimersByTimeAsync(0);
}

describe('Estudo: abrir arquivo de texto ou legenda', () => {
  test('abre no visualizador, com o texto já escrito para a volta', () => {
    const navigations = [];
    setNavigator((route, params) => navigations.push({ route, params }));
    screen = new StudyScreen('frases');
    mountScreen(screen, root);
    $('#textInput').value = 'Um texto meu.';
    chooseFile($('#textFile'), 'aula.srt', 'x');
    expect(navigations).toEqual([
      { route: 'arquivo', params: { file: expect.any(File), from: 'frases' } },
    ]);
    expect(viewerDraft()).toEqual({ texto: 'Um texto meu.', idioma: screen.config.idioma });
    finishReturn('', root);
  });

  test('desistir da escolha fica na tela; em Palavras, a volta é para Palavras', () => {
    const navigations = [];
    setNavigator((route, params) => navigations.push({ route, params }));
    screen = new StudyScreen('palavras');
    mountScreen(screen, root);
    $('#textFile').dispatchEvent(new Event('change'));
    expect(navigations).toEqual([]);
    chooseFile($('#textFile'), 'aula.txt', 'x');
    expect(navigations[0].params.from).toBe('palavras');
    finishReturn('', root);
  });

  test('na volta, o campo tem o texto do rascunho e o idioma dele', () => {
    screen = new StudyScreen('frases', { draft: { texto: 'Hello there.', idioma: 'fr-FR' } });
    mountScreen(screen, root);
    expect($('#textInput').value).toBe('Hello there.');
    expect($('#btnContinue').disabled).toBe(false);
    expect(screen.config.idioma).toBe('fr-FR');
  });
});

describe('Estudo: configuração', () => {
  test('"Testar voz" fala no idioma e na velocidade da configuração', () => {
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    screen = new StudyScreen('palavras', { itens: ['apple', 'bridge'] });
    mountScreen(screen, root);
    screen.config.idioma = 'en-US';
    screen.config.velocidade = 0.8;

    click('#cfgVoiceTest');

    expect(speak).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ idioma: 'en-US', velocidade: 0.8 })
    );
  });

  test('frases alternam entre escuta ativa, shadowing e ditado sem acumular modos', () => {
    screen = new StudyScreen('frases', { itens: ['One.', 'Two.'] });
    mountScreen(screen, root);

    change('#cfgActiveListening', true);
    expect(screen.activeListening).toBe(true);
    expect($('#cfgShadowing')).not.toBeNull();
    change('#cfgShadowing', true);
    expect(screen.shadowingListening).toBe(true);

    change('#cfgDictation', true);
    expect(screen).toMatchObject({
      dictationMode: true,
      activeListening: false,
      shadowingListening: false,
    });
    expect($('#cfgShadowing')).toBeNull();

    change('#cfgActiveListening', true);
    expect(screen).toMatchObject({ activeListening: true, dictationMode: false });
    change('#cfgShadowing', true);
    change('#cfgActiveListening', false);
    expect(screen).toMatchObject({ activeListening: false, shadowingListening: false });

    change('#cfgDictation', true);
    change('#cfgDictation', false);
    expect(screen.dictationMode).toBe(false);
  });

  test('guarda idioma, repetições, pausa, velocidade e tempo escolhidos', () => {
    screen = new StudyScreen('palavras', { itens: ['one', 'two', 'three'] });
    mountScreen(screen, root);

    change('#cfgLanguage', 'es-ES');
    expect(screen.config.idioma).toBe('es-ES');
    expect(settings.get('idiomaOrigem')).toBe('es-ES');

    $('input[name="cfgRepeticoes"][value="3"]').click();
    expect(screen.config.repeticoes).toBe(3);
    expect(settings.get('repeticoes')).toBe(3);

    $('input[name="cfgPausaRepeticao"][value="1000"]').click();
    expect(screen.config.repetitionPauseMs).toBe(1000);
    $('input[name="cfgPausaRepeticao"][value="0"]').click();
    expect(screen.config.repetitionPauseMs).toBe(0);

    change('#cfgSpeed', '1.2');
    expect(screen.config.velocidade).toBe(1.2);
    expect(settings.get('velocidadeFala')).toBe(1.2);

    $('[data-pause="5"]').click();
    expect(screen.config.tempo).toBe(5);
    expect($('#cfgPause').value).toBe('5');
    expect($('#sessionSummary').textContent).toContain('3 palavras');
  });

  test('voltar leva ao texto colado ou de volta à revisão do arquivo', () => {
    screen = new StudyScreen('palavras', { itens: ['one'] });
    mountScreen(screen, root);
    click('#btnBackText');
    expect($('#textInput')).not.toBeNull();
    screen.unmount();

    const material = createPackage({ tipo: 'palavras', itens: ['one'], revisao: null });
    screen = new StudyScreen('palavras', { itens: material.itens, material });
    mountScreen(screen, root);
    expect($('#btnBackText').textContent).toContain('Voltar');
    click('#btnBackText');
    expect(navigate.mock.calls[0][0]).toBe('revisar');
  });

  test('o quiz só é oferecido com significados e avisa quando os itens escolhidos não têm nenhum', () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const material = createPackage({
      tipo: 'palavras',
      itens: ['car', 'apple', 'bridge'],
      significados: ['', 'maçã', 'ponte'],
      revisao: null,
    });
    screen = new StudyScreen('palavras', { itens: material.itens, material });
    screen.config.embaralhar = false;
    screen.config.amount = 1;
    mountScreen(screen, root);

    expect($('#cfgQuiz').disabled).toBe(false);
    change('#cfgQuiz', true);
    expect(screen.quizMode).toBe(true);
    expect($('input[name="cfgDirecaoQuiz"]')).not.toBeNull();
    click('#btnStart');

    expect(notice).toHaveBeenCalledWith('Nenhuma palavra selecionada tem significado para o quiz.');
    expect($('#flashcardText')).toBeNull();
  });

  test('a recusa do quiz não marca alterações nem apaga as marcações da escuta', () => {
    vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const material = createPackage({
      tipo: 'palavras',
      itens: ['car', 'apple', 'bridge'],
      significados: ['', 'maçã', 'ponte'],
      revisao: null,
    });
    screen = new StudyScreen('palavras', { itens: material.itens, material });
    screen.config.embaralhar = false;
    screen.config.amount = 1;
    mountScreen(screen, root);
    screen.marcacoesEscuta.set(0, 'entendi');
    change('#cfgQuiz', true);

    click('#btnStart');

    expect(screen.pendingChanges).toBe(false);
    expect([...screen.marcacoesEscuta]).toEqual([[0, 'entendi']]);
    const leaving = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(leaving);
    expect(leaving.defaultPrevented).toBe(false);
  });
});

describe('Estudo: controles da sessão', () => {
  test('botões e atalhos pausam, navegam, falam e desligam o áudio automático', async () => {
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    const cancel = vi.spyOn(speaker, 'cancel');
    await startStudy('palavras', ['one', 'two', 'three']);

    expect($('#studyCounter').textContent).toBe('Palavra 1 de 3');
    click('#btnPause');
    expect($('#studyState').textContent).toBe('Pausado');
    expect($('#btnPause').getAttribute('aria-label')).toBe('Continuar');

    click('#btnNext');
    expect($('#flashcardText').textContent).toBe('TWO');
    click('#btnPrevious');
    expect($('#flashcardText').textContent).toBe('ONE');

    click('#btnListen');
    key('Enter');
    await vi.advanceTimersByTimeAsync(0);
    expect(speak).toHaveBeenCalledTimes(2);
    expect(speak).toHaveBeenLastCalledWith('one', expect.objectContaining({ idioma: 'en-US' }));

    change('#studySpeed', '1.3');
    expect(screen.config.velocidade).toBe(1.3);
    change('#studyAudio', true);
    expect(settings.get('audioAutomatico')).toBe(true);
    change('#studyAudio', false);
    expect(cancel).toHaveBeenCalled();

    // Atalhos digitados em campos e combinações com Ctrl não controlam o estudo.
    const field = document.createElement('input');
    root.append(field);
    key('ArrowRight', field);
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true })
    );
    expect($('#flashcardText').textContent).toBe('ONE');
  });

  test('repete a pronúncia com a pausa escolhida e para quando a fala é cancelada', async () => {
    vi.useFakeTimers();
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    screen = new StudyScreen('palavras', { itens: ['one'] });
    screen.config.repeticoes = 2;
    screen.config.repetitionPauseMs = 450;

    const full = screen.pronounce('one');
    await vi.advanceTimersByTimeAsync(450);
    expect(await full).toBe(true);
    expect(speak).toHaveBeenCalledTimes(2);

    const control = new AbortController();
    const canceled = screen.pronounce('one', control.signal);
    await vi.advanceTimersByTimeAsync(0);
    control.abort();
    await vi.advanceTimersByTimeAsync(450);
    expect(await canceled).toBe(false);
  });

  test('escuta ativa troca o botão para ouvir de novo e pausa sem perder a frase', async () => {
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await startStudy('frases', ['Good morning.', 'See you.'], {
      screen: { activeListening: true, shadowingListening: true },
    });

    click('#btnListen');
    await vi.waitFor(() => expect($('#btnListen').textContent).toContain('Ouvir novamente'));
    expect($('#btnReveal').disabled).toBe(false);
    expect($('#activeListeningStatus').textContent).toContain('Repita em voz alta');

    key('ArrowRight');
    expect($('#studyCounter').textContent).toBe('Frase 1 de 2');
    key('Enter');
    await vi.waitFor(() => expect($('#btnListen').disabled).toBe(false));

    click('#btnReveal');
    $('#activeListeningMarks [data-listening="revisar"]').click();
    await vi.advanceTimersByTimeAsync(0);
    expect($('#studyCounter').textContent).toBe('Frase 2 de 2');
    click('#btnPause');
    expect($('#studyState').textContent).toBe('Pausado');
  });
});

describe('Estudo: ditado e quiz', () => {
  test('o ditado pede uma resposta, revela o original e só então libera o avanço', async () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    await startStudy('frases', ['I like green tea.', 'Second one.'], {
      screen: { dictationMode: true },
    });

    click('#btnCheckDictation');
    expect(notice).toHaveBeenCalledWith('Digite o que você ouviu antes de comparar.');
    key('ArrowRight');
    expect($('#studyCounter').textContent).toBe('Frase 1 de 2');

    click('#btnRevealDictation');
    const feedback = $('#dictationFeedback').textContent;
    expect(feedback).toContain('Original: I like green tea.');
    expect(feedback).toContain('Sua resposta: —');
    expect(feedback).toContain('Resposta revelada.');
    expect($('#studyChangesNotice').hidden).toBe(false);

    $('#dictationAnswer').value = 'tentativa tardia';
    click('#btnCheckDictation');
    click('#btnRevealDictation');
    expect($('#dictationFeedback').textContent).not.toContain('tentativa tardia');

    key('ArrowRight');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#studyCounter').textContent).toBe('Frase 2 de 2');
  });

  test('o ditado compara palavra por palavra e aponta as que faltaram', async () => {
    await startStudy('frases', ['Café com leite, por favor.'], { screen: { dictationMode: true } });

    $('#dictationAnswer').value = 'cafe COM leite';
    click('#btnCheckDictation');

    expect($('#dictationFeedback').textContent).toContain(
      'Corretas: 3 · Ausentes: 2 · Incorretas: 0'
    );
    expect(
      $('#dictationFeedback').querySelectorAll('.dictation-practice__word--missing')
    ).toHaveLength(2);
  });

  test('o quiz mostra a resposta certa após um erro e ignora novos cliques', async () => {
    const material = createPackage({
      tipo: 'palavras',
      itens: ['apple', 'bridge', 'car'],
      significados: ['maçã', 'ponte', 'carro'],
      revisao: null,
    });
    await startStudy('palavras', material.itens, {
      params: { material },
      screen: { quizMode: true },
    });

    expect($('#quizQuestion').textContent).toBe('Qual é o significado de APPLE?');
    key('ArrowRight');
    expect($('#studyCounter').textContent).toBe('Palavra 1 de 3');

    const wrong = screen.quizOptions.findIndex((option) => !option.correta);
    $(`[data-quiz-option="${wrong}"]`).click();
    expect($(`[data-quiz-option="${wrong}"]`).classList).toContain('quiz-practice__incorrect');
    expect($('#quizFeedback').textContent).toBe('Resposta correta: maçã');

    const correct = screen.quizOptions.findIndex((option) => option.correta);
    $(`[data-quiz-option="${correct}"]`).click();
    expect($('#quizFeedback').textContent).toBe('Resposta correta: maçã');
    screen.answerQuiz(99);
    $('#quizOptions').click();

    key('ArrowRight');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#studyCounter').textContent).toBe('Palavra 2 de 3');
    expect(screen.createQuizOptions('sem-significado')).toEqual([]);
  });
});

describe('Estudo: resultado e exportações', () => {
  async function finishWithList() {
    await startStudy('palavras', ['apple', 'pear']);
    click('#btnNext');
    click('#btnEnd');
    click('#btnList');
  }

  test('favoritos, significados e notas da lista entram nos dados exportados', async () => {
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await finishWithList();
    expect($('.result__title').textContent).toBe('Sessão encerrada');
    expect($('#itemList').hidden).toBe(false);
    expect($('#btnList').getAttribute('aria-expanded')).toBe('true');

    const favorite = $('[data-favorite="1"]');
    favorite.click();
    favorite.click();
    expect(favorite.textContent).toBe('☆');
    expect(favorite.getAttribute('aria-label')).toBe('Marcar como favorito: pear');
    $('[data-favorite="0"]').click();
    expect($('[data-favorite="0"]').title).toBe('Remover dos favoritos');

    $('[data-listen="1"]').click();
    expect(speak).toHaveBeenCalledWith('pear', expect.any(Object));

    const meaning = $('[data-meaning="0"]');
    meaning.value = 'maçã';
    meaning.dispatchEvent(new Event('input', { bubbles: true }));
    const note = $('[data-note="1"]');
    note.value = 'fruta verde';
    note.dispatchEvent(new Event('input', { bubbles: true }));
    $('#itemList').dispatchEvent(new Event('input', { bubbles: true }));

    $('#pdfTitle').value = '';
    change('#pdfReview', '0');
    click('#btnExportMp3');

    expect(mocks.openMp3Export).toHaveBeenCalledWith(
      expect.objectContaining({
        tipo: 'palavras',
        itens: ['apple', 'pear'],
        significados: ['maçã', ''],
        notas: ['', 'fruta verde'],
        favoritos: [true, false],
        revisao: null,
        preferenciasEstudo: expect.objectContaining({ modo: 'flashcards' }),
      })
    );
    expect(mocks.openMp3Export.mock.calls[0][0].titulo).toBeTruthy();

    click('#btnList');
    expect($('#itemList').hidden).toBe(true);
    expect($('#btnList').textContent).toContain('Ver');
  });

  test('exporta TSV para o Anki e abre o kit com os itens escolhidos', async () => {
    await finishWithList();
    $('#pdfTitle').value = 'Frutas da feira';
    $('input[name="pdfItens"][value="todos"]').click();

    click('#btnExportTsv');
    expect(mocks.downloadFile).toHaveBeenCalledOnce();
    const [file, name] = mocks.downloadFile.mock.calls[0];
    expect(name).toBe('anki_frutas-da-feira.tsv');
    expect(await file.text()).toContain('apple');

    click('#btnKit');
    expect(mocks.openKit).toHaveBeenCalledWith(
      expect.objectContaining({ titulo: 'Frutas da feira', itens: ['apple', 'pear'] }),
      expect.objectContaining({ onGeneratePdf: expect.any(Function) })
    );
    const { onGeneratePdf } = mocks.openKit.mock.calls[0][1];
    onGeneratePdf(null);
    onGeneratePdf({ pacote: { titulo: 'Gerado', itens: ['apple'] } });
    expect(screen.titulo).toBe('Gerado');
    expect($('#studyChangesNotice').hidden).toBe(false);
  });

  test('escuta ativa exporta o modo shadowing e a direção do quiz quando ativos', async () => {
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await startStudy('frases', ['Good morning.'], {
      screen: { activeListening: true, shadowingListening: true },
    });
    click('#btnListen');
    await vi.waitFor(() => expect($('#btnReveal').disabled).toBe(false));
    click('#btnReveal');
    $('[data-listening="entendi"]').click();
    await vi.advanceTimersByTimeAsync(0);

    expect($('input[name="pdfItens"][value="entendi"]').checked).toBe(true);
    click('#btnExportMp3');
    const data = mocks.openMp3Export.mock.calls[0][0];
    expect(data.preferenciasEstudo.modo).toBe('shadowing');
    expect(data.progresso[0]).toMatchObject({ nivel: 'forte' });

    screen.quizMode = true;
    screen.quizDirection = 'significado-palavra';
    click('#btnExportMp3');
    expect(mocks.openMp3Export.mock.calls[1][0].preferenciasEstudo).toMatchObject({
      modo: 'quiz',
      quizDirection: 'significado-palavra',
    });
    screen.quizMode = false;
    screen.dictationMode = true;
    click('#btnExportMp3');
    expect(mocks.openMp3Export.mock.calls[2][0].preferenciasEstudo.modo).toBe('ditado');
    screen.dictationMode = false;
    screen.shadowingListening = false;
    click('#btnExportMp3');
    expect(mocks.openMp3Export.mock.calls[3][0].preferenciasEstudo.modo).toBe('escuta-ativa');
  });

  test('novo estudo descarta o retorno do kit do resultado anterior', async () => {
    await finishWithList();
    click('#btnKit');
    const { onGeneratePdf } = mocks.openKit.mock.calls[0][1];
    click('#btnNew');
    onGeneratePdf({ pacote: { titulo: 'A', itens: ['apple'] } });
    expect(screen.material).toBeNull();
    expect(screen.titulo).toBe('');
  });

  test('exportação de A não altera material, título ou pendências de B', async () => {
    await finishWithList();
    const late = Promise.withResolvers();
    mocks.exportPdfFromButton.mockReturnValueOnce(late.promise);
    click('#btnExport');
    const previous = screen.sessao;
    click('#btnAgain');
    expect(screen.sessao).not.toBe(previous);
    const { material, titulo } = screen;
    expect(screen.pendingChanges).toBe(true);
    late.resolve({ pacote: { titulo: 'A', itens: ['apple', 'pear'] } });
    await vi.advanceTimersByTimeAsync(0);
    expect.soft(screen.material).toBe(material);
    expect.soft(screen.titulo).toBe(titulo);
    expect(screen.pendingChanges).toBe(true);
  });

  test('estudar de novo reinicia a sessão e novo estudo volta ao texto vazio', async () => {
    await finishWithList();

    click('#btnAgain');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#studyCounter').textContent).toBe('Palavra 1 de 2');

    click('#btnEnd');
    click('#btnNew');
    expect($('#textInput').value).toBe('');
    expect(screen.availableItems).toEqual([]);
    expect(screen.material).toBeNull();
  });
});

describe('Estudo: entradas fora do esperado', () => {
  test('ignora cliques e índices que não correspondem a nenhum item', async () => {
    await startStudy('palavras', ['apple']);
    screen.answerQuiz(0);
    screen.renderQuizOptions();
    click('#btnEnd');

    const list = $('#itemList');
    const ghost = document.createElement('button');
    ghost.dataset.favorite = '7';
    list.append(ghost);
    ghost.click();
    list.click();
    const field = document.createElement('input');
    field.dataset.note = '7';
    list.append(field);
    field.dispatchEvent(new Event('input', { bubbles: true }));

    expect(screen.favoritesByItem.size).toBe(0);
    expect(screen.notesByItem.size).toBe(0);
    expect($('#studyChangesNotice').hidden).toBe(false);
  });

  test('a escuta ativa exporta itens pulados sem progresso e revisões para amanhã', async () => {
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await startStudy('frases', ['One.', 'Two.'], { screen: { activeListening: true } });
    for (const mark of ['pular', 'revisar']) {
      click('#btnListen');
      await vi.waitFor(() => expect($('#btnReveal').disabled).toBe(false));
      click('#btnReveal');
      $('#activeListeningMarks').click();
      $(`[data-listening="${mark}"]`).click();
      await vi.advanceTimersByTimeAsync(0);
    }

    $('input[name="pdfItens"][value="todos"]').click();
    click('#btnExportMp3');
    const { progresso: progress } = mocks.openMp3Export.mock.calls[0][0];
    expect(progress[0]).toBeNull();
    expect(progress[1]).toMatchObject({ nivel: 'fraca' });
  });
});

describe('Estudo: quiz sem resposta válida', () => {
  test('ignora opções inexistentes antes de responder e mostra o contexto vazio sem erro', async () => {
    const material = createPackage({
      tipo: 'palavras',
      itens: ['apple', 'bridge'],
      significados: ['maçã', 'ponte'],
      contextos: ['An apple a day.', ''],
      revisao: null,
    });
    await startStudy('palavras', material.itens, {
      params: { material, contextos: material.contextos },
      screen: { quizMode: true },
    });

    screen.answerQuiz(42);
    expect($('#quizFeedback').textContent).toBe('');
    expect($('#btnNext').disabled).toBe(true);
    expect($('#flashcardContext').textContent).toBe('An apple a day.');

    $('[data-quiz-option]').click();
    key('ArrowRight');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#flashcardContext').hidden).toBe(true);
  });
});

describe('Estudo: casos-limite', () => {
  test('idioma fora da lista: botões e resultado sem bandeira e sem nome, sem erro', async () => {
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await startStudy('frases', ['Hi.'], {
      params: { idioma: 'xx' },
      screen: { activeListening: true },
    });
    expect($('#btnListen').textContent.trim()).toBe('🔊 Ouvir');
    click('#btnListen');
    await vi.waitFor(() => expect($('#btnListen').textContent.trim()).toBe('🔁 Ouvir novamente'));
    click('#btnEnd');
    expect($('.stats').textContent).toContain('🌐');
  });

  test('ouvir de novo antes do fim cancela o anterior sem avisos; a tela que saiu não muda', async () => {
    const speechParts = [];
    vi.spyOn(speaker, 'speak').mockImplementation(
      () => new Promise((resolve, reject) => speechParts.push({ resolve, reject }))
    );
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    await startStudy('frases', ['One.', 'Two.'], { screen: { activeListening: true } });
    const first = screen.listenActiveSentence();
    const second = screen.listenActiveSentence();
    const third = screen.listenActiveSentence();
    speechParts[0].resolve(true);
    speechParts[1].reject(new Error('cancelada'));
    await Promise.all([first, second]);
    expect(screen.listeningControl).not.toBeNull();
    expect(screen.listeningReadyToReveal).toBe(false);

    const button = $('#btnListen');
    click('#btnEnd');
    speechParts[2].resolve(true);
    await third;
    expect(button.isConnected).toBe(false);
    expect(error).not.toHaveBeenCalled();
  });

  test('Espaço pausa e interrompe a escuta ativa, como o botão Pausar', async () => {
    vi.spyOn(speaker, 'speak').mockImplementation(() => new Promise(() => {}));
    await startStudy('frases', ['One.', 'Two.'], { screen: { activeListening: true } });
    click('#btnListen');
    const listening = screen.listeningControl;
    expect(listening.signal.aborted).toBe(false);

    key(' ');

    expect($('#studyState').textContent).toBe('Pausado');
    expect(listening.signal.aborted).toBe(true);
  });

  test('Enter destrava o áudio antes de pronunciar, como o botão Ouvir', async () => {
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await startStudy('palavras', ['apple']);
    // O botão Começar já destrava o áudio; o espião conta só o que o Enter faz.
    const unlock = vi.spyOn(speaker, 'unlock').mockImplementation(() => {});

    key('Enter');
    await vi.advanceTimersByTimeAsync(0);

    expect(unlock).toHaveBeenCalledOnce();
    expect(unlock.mock.invocationCallOrder[0]).toBeLessThan(speak.mock.invocationCallOrder[0]);
  });

  test('pausar duas vezes retoma a sessão', async () => {
    await startStudy('palavras', ['apple', 'bridge']);
    click('#btnPause');
    expect($('#studyState').textContent).toBe('Pausado');
    click('#btnPause');
    expect($('#studyState').textContent).not.toBe('Pausado');
  });

  test('sair da página sem alterações não pede confirmação', () => {
    screen = new StudyScreen('palavras', { itens: ['apple'] });
    mountScreen(screen, root);
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });

  test('favoritos do material aparecem marcados na lista do resultado', async () => {
    const material = createPackage({
      tipo: 'palavras',
      itens: ['apple', 'bridge'],
      favoritos: [true, false],
      revisao: null,
    });
    await startStudy('palavras', material.itens, { params: { material } });
    click('#btnEnd');
    const favorite = $('[data-favorite="0"]');
    expect(favorite.textContent.trim()).toBe('★');
    expect(favorite.getAttribute('aria-pressed')).toBe('true');
    expect(favorite.title).toBe('Remover dos favoritos');
  });

  test('falha ao salvar o progresso mantém o aviso de alterações', async () => {
    vi.spyOn(toast, 'erro').mockImplementation(() => {});
    mocks.downloadFile.mockImplementation(() => {
      throw new Error('disco cheio');
    });
    await startStudy('palavras', ['apple']);
    click('#btnEnd');
    click('#btnSaveProgress');
    expect(toast.erro).toHaveBeenCalledWith(expect.stringContaining('disco cheio'));
    expect($('#studyChangesNotice').hidden).toBe(false);
  });
});
