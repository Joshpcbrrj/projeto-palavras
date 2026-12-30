/**
 * Testes de interface: monta as telas reais no DOM (jsdom) e simula o uso.
 * Sem síntese de voz no jsdom, o áudio é ignorado e o fluxo continua.
 */
import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  exportPdfFromButton: vi.fn(),
  exportEpubFromButton: vi.fn(),
  openEpubKit: vi.fn(),
  notebookMaterial: null,
}));
vi.mock('../js/ui/exportActions.js', async (importOriginal) => ({
  ...(await importOriginal()),
  exportPdfFromButton: mocks.exportPdfFromButton,
  exportEpubFromButton: mocks.exportEpubFromButton,
  openEpubKit: mocks.openEpubKit,
}));
// Guarda o material que os botões do Caderno recebem (Prompt 13: sempre todos os itens).
vi.mock('../js/ui/notebookActions.js', async (importOriginal) => {
  const original = await importOriginal();
  return {
    ...original,
    bindNotebookButtons: (root, get) => {
      mocks.notebookMaterial = get;
      return original.bindNotebookButtons(root, get);
    },
  };
});

import { openDialog } from '../js/ui/dialog.js';
import { MenuScreen } from '../js/screens/MenuScreen.js';
import { StudyScreen } from '../js/screens/StudyScreen.js';
import { TextScreen } from '../js/screens/TextScreen.js';
import { ReviewScreen, _clearOpenMaterials } from '../js/screens/ReviewScreen.js';
import { settings } from '../js/services/settings.js';
import { createPackage } from '../js/contracts/package.js';
import { speaker } from '../js/audio/index.js';
import { setNavigator } from '../js/core/nav.js';
import { toast } from '../js/ui/toast.js';

let root;
let screen;
let navigate;

beforeEach(() => {
  localStorage.clear();
  settings._reset();
  _clearOpenMaterials();
  mocks.exportPdfFromButton.mockReset();
  mocks.exportEpubFromButton.mockReset();
  mocks.openEpubKit.mockReset();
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

const click = (selector) => root.querySelector(selector).click();

describe('Menu', () => {
  test('organizado pelo Caderno, sem criação por IA nem painel de progresso', () => {
    screen = new MenuScreen();
    mountScreen(screen, root);
    expect(root.querySelector('[data-content-card="idiomas"]').getAttribute('href')).toBe(
      '#/idiomas'
    );
    expect(root.textContent).toContain('Abrir Caderno');
    // O único "progresso" do menu é abrir um arquivo salvo pela pessoa; não há painel.
    expect(root.querySelector('#btnOpenProgress').textContent).toContain('Abrir marcador');
    expect(root.textContent).not.toMatch(/sessões|painel|Gemini|criar textos/i);
  });
});

describe('Estudo de palavras (fluxo completo)', () => {
  test('a entrada de frases atualiza os estados vazio, inválido, singular e plural', async () => {
    vi.useFakeTimers();
    screen = new StudyScreen('frases');
    mountScreen(screen, root);

    const area = root.querySelector('#textInput');
    const resume = root.querySelector('#btnContinue');
    expect(root.querySelector('label[for="textInput"]').textContent).toContain('frases');
    expect(resume.disabled).toBe(true);
    expect(root.querySelector('#itemCount').textContent).toBe('');

    area.value = '!!!';
    area.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(200);
    expect(root.querySelector('#itemCount').textContent).toContain('Nenhuma frase encontrada');
    expect(resume.disabled).toBe(true);
    resume.dispatchEvent(new Event('click'));
    expect(root.querySelector('#cfgAmount')).toBeNull();

    area.value = 'Hello.';
    area.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(200);
    expect(root.querySelector('#itemCount').textContent).toContain('1 frase encontrada(s)');

    area.value = 'Hello. Goodbye!';
    area.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(200);
    expect(root.querySelector('#itemCount').textContent).toContain('2 frases encontrada(s)');
    click('#btnContinue');
    expect(root.querySelector('#cfgAmount').max).toBe('2');
  });

  test('o exemplo preenche inglês e a seleção de arquivo vazia não altera o texto', () => {
    screen = new StudyScreen('palavras');
    mountScreen(screen, root);
    const area = root.querySelector('#textInput');

    root.querySelector('#textFile').dispatchEvent(new Event('change'));
    expect(area.value).toBe('');

    click('#btnExample');
    expect(area.value).toContain('apple');
    expect(screen.config.idioma).toBe('en-US');
    expect(root.querySelector('#btnContinue').disabled).toBe(false);
  });

  test('a configuração mantém quantidade válida e limita valores de pausa', () => {
    screen = new StudyScreen('palavras', { itens: ['one', 'two'] });
    screen.config.amount = 1;
    mountScreen(screen, root);

    const amount = root.querySelector('#cfgAmount');
    expect(amount.value).toBe('1');
    amount.value = '2';
    amount.dispatchEvent(new Event('input'));
    expect(screen.config.amount).toBe(2);
    expect(root.querySelector('#cfgAmountValue').textContent).toBe('2');

    const pause = root.querySelector('#cfgPause');
    const defaultPause = screen.config.tempo;
    pause.value = '';
    pause.dispatchEvent(new Event('change'));
    expect(screen.config.tempo).toBe(defaultPause);
    pause.value = 'inválido';
    pause.dispatchEvent(new Event('change'));
    expect(screen.config.tempo).toBe(defaultPause);
    Object.defineProperty(pause, 'value', {
      configurable: true,
      get: () => 'inválido',
    });
    pause.dispatchEvent(new Event('change'));
    expect(screen.config.tempo).toBe(defaultPause);
    delete pause.value;
    pause.value = '0';
    pause.dispatchEvent(new Event('change'));
    expect(screen.config.tempo).toBe(Number(pause.min));
    expect(pause.value).toBe(pause.min);

    const repetitionPause = root.querySelector('input[name="cfgPausaRepeticao"][value="1000"]');
    repetitionPause.click();
    expect(screen.config.repetitionPauseMs).toBe(1000);
    expect(Number(pause.value)).toBe(screen.config.tempo);
  });

  test('pronunciar respeita cancelamento, avisa uma vez e repete áudio com sucesso', async () => {
    vi.useFakeTimers();
    screen = new StudyScreen('palavras');
    const notify = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(false);
    const control = new AbortController();
    control.abort();

    await expect(screen.pronounce('hello', control.signal)).resolves.toBe(false);
    expect(speak).not.toHaveBeenCalled();
    await expect(screen.pronounce('hello')).resolves.toBe(false);
    await expect(screen.pronounce('again')).resolves.toBe(false);
    expect(notify).toHaveBeenCalledOnce();

    speak.mockResolvedValue(true);
    screen.config.repeticoes = 2;
    screen.config.repetitionPauseMs = 1000;
    const repetition = screen.pronounce('hello');
    await vi.advanceTimersByTimeAsync(999);
    expect(speak).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(1);
    await expect(repetition).resolves.toBe(true);
    expect(speak).toHaveBeenCalledTimes(4);
  });

  test('a sessão automática encaminha o item à voz configurada', async () => {
    vi.useFakeTimers();
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    screen = new StudyScreen('palavras', { itens: ['apple'], idioma: 'en-US' });
    screen.config.embaralhar = false;
    mountScreen(screen, root);
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);

    expect(speak).toHaveBeenCalledWith(
      'apple',
      expect.objectContaining({ idioma: 'en-US', velocidade: screen.config.velocidade })
    );
    click('#btnEnd');
  });

  test('dimensiona flashcards em todas as faixas e tolera renderizações obsoletas', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    screen = new StudyScreen('palavras', { itens: ['short'] });
    screen.config.embaralhar = false;
    mountScreen(screen, root);
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);

    const text = root.querySelector('#flashcardText');
    expect(text.dataset.size).toBe('g');
    screen.showItem('x'.repeat(15), 0, 1);
    expect(text.dataset.size).toBe('m');
    screen.showItem('x'.repeat(61), 0, 1);
    expect(text.dataset.size).toBe('p');
    screen.showItem('x'.repeat(121), 0, 1);
    expect(text.dataset.size).toBe('pp');

    screen.goTo(2);
    expect(root.querySelector('#flashcardText').textContent).toBe('SHORT');
    screen.endSession();
    root.replaceChildren();
    expect(() => screen.showItem('stale', 0, 1)).not.toThrow();
    expect(() => screen.updateState('rodando')).not.toThrow();
  });

  test('escuta ativa pode terminar sem classificação e distingue itens vistos de todos', async () => {
    vi.useFakeTimers();
    screen = new StudyScreen('frases', {
      itens: ['A primeira frase.', 'A segunda frase.'],
      activeListening: true,
    });
    screen.config.embaralhar = false;
    expect(screen.listeningMarkedItems('revisar')).toEqual([]);
    screen.markListening('revisar');
    screen.endSession();
    screen.updateReview();

    mountScreen(screen, root);
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);
    const initialIndex = screen.sessao.indice;
    screen.advanceStudy();
    root.querySelector('#btnReveal').dispatchEvent(new Event('click'));
    expect(screen.sessao.indice).toBe(initialIndex);
    expect(root.querySelector('#flashcardText').textContent).toContain('Ouça a frase');

    click('#btnEnd');
    expect(root.querySelector('.result__title').textContent).toBe('Sessão encerrada');
    expect(root.querySelector('input[name="pdfItens"][value="revisar"]').disabled).toBe(true);
    expect(root.querySelector('input[name="pdfItens"][value="entendi"]').disabled).toBe(true);
    expect(root.querySelector('input[name="pdfItens"][value="todos"]').checked).toBe(true);

    click('#btnList');
    expect(root.querySelector('#btnList').getAttribute('aria-expanded')).toBe('true');
    click('#btnList');
    expect(root.querySelector('#btnList').getAttribute('aria-expanded')).toBe('false');

    root.querySelector('input[name="pdfItens"][value="vistos"]').click();
    click('#btnExport');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1].itens).toEqual(['A primeira frase.']);
    // Criar e Incrementar Caderno usam todos os itens, mesmo com outra seleção na exportação.
    expect(mocks.notebookMaterial().itens).toEqual(['A primeira frase.', 'A segunda frase.']);
  });

  test('escuta ativa pode revelar a frase e avançar sem classificação', async () => {
    vi.useFakeTimers();
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    screen = new StudyScreen('frases', { itens: ['A sentence.'], activeListening: true });
    screen.config.embaralhar = false;
    mountScreen(screen, root);
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);
    await screen.listenActiveSentence();
    click('#btnReveal');

    expect(root.querySelector('[data-listening="pular"]')).not.toBeNull();
    click('[data-listening="pular"]');
    await vi.advanceTimersByTimeAsync(0);

    expect(screen.marcacoesEscuta.has(0)).toBe(true);
    expect(screen.marcacoesEscuta.get(0)).toBeNull();
    expect(root.querySelector('.result__title').textContent).toBe('Estudo concluído!');
    expect(screen.listeningMarkedItems('entendi')).toEqual([]);
    expect(screen.listeningMarkedItems('revisar')).toEqual([]);
  });

  test('shadowing libera repetição e revelação assim que a fala termina', async () => {
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    screen = new StudyScreen('frases', {
      itens: ['A sentence for shadowing.'],
      activeListening: true,
    });
    screen.config.embaralhar = false;
    mountScreen(screen, root);
    const shadowing = root.querySelector('#cfgShadowing');
    expect(shadowing).not.toBeNull();
    shadowing.click();
    click('#btnStart');
    await Promise.resolve();

    expect(screen.shadowingListening).toBe(true);
    expect(root.querySelector('#btnReveal').disabled).toBe(true);
    const playback = screen.listenActiveSentence();
    await vi.waitFor(() => expect(root.querySelector('#btnReveal').disabled).toBe(false));
    await playback;

    expect(root.querySelector('#btnReveal').disabled).toBe(false);
    expect(root.querySelector('#activeListeningStatus').textContent).toContain(
      'Repita em voz alta ou revele a frase'
    );
    expect(root.querySelector('#btnListen').disabled).toBe(false);
    expect(root.querySelector('#btnListen').textContent).toContain('Ouvir novamente');
  });

  test('escuta ativa informa falha de áudio e erro do navegador sem travar o botão', async () => {
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    screen = new StudyScreen('frases', { itens: ['Hello.'], activeListening: true });
    mountScreen(screen, root);
    await screen.listenActiveSentence();

    screen.sessao = { currentItem: 'Hello.' };
    const listen = document.createElement('button');
    listen.id = 'btnListen';
    root.append(listen);
    const reveal = document.createElement('button');
    reveal.id = 'btnReveal';
    root.append(reveal);
    const status = document.createElement('p');
    status.id = 'activeListeningStatus';
    root.append(status);

    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(false);
    await screen.listenActiveSentence();
    expect(status.textContent).toContain('Não foi possível reproduzir o áudio');
    expect(listen.disabled).toBe(false);

    speak.mockRejectedValue(new Error('falha de teste'));
    await screen.listenActiveSentence();
    expect(error).toHaveBeenCalledWith('Não foi possível reproduzir a frase: falha de teste');
    expect(listen.disabled).toBe(false);
    screen.sessao = null;
  });

  test('o modo palavras inclui termos comuns quando a pessoa os fornece explicitamente', () => {
    screen = new StudyScreen('palavras', { idioma: 'en-US' });
    mountScreen(screen, root);

    expect(root.querySelector('label[for="textInput"]').textContent).toContain('palavras soltas');
    expect(screen.extract('the\nto\napple')).toEqual(['the', 'to', 'apple']);
  });

  test('texto → configuração → estudo → resultado sem persistir progresso', async () => {
    vi.useFakeTimers();
    screen = new StudyScreen('palavras');
    mountScreen(screen, root);

    const area = root.querySelector('#textInput');
    area.value = 'casa carro casa sol';
    area.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(200);
    expect(root.querySelector('#itemCount').textContent).toContain('3');
    click('#btnContinue');

    expect(root.querySelector('#cfgAmount').max).toBe('3');
    root.querySelector('#cfgAudio').click(); // desliga o áudio
    const pause = root.querySelector('#cfgPause');
    pause.value = '1';
    pause.dispatchEvent(new Event('change'));
    click('#btnStart');

    await vi.advanceTimersByTimeAsync(0);
    const first = root.querySelector('#flashcardText').textContent;
    expect(['CASA', 'CARRO', 'SOL']).toContain(first);
    expect(root.querySelector('#studyCounter').textContent).toBe('Palavra 1 de 3');

    await vi.advanceTimersByTimeAsync(3000);
    expect(root.querySelector('.result__title').textContent).toBe('Estudo concluído!');
    const exportButtons = [...root.querySelectorAll('.actions--export button')];
    expect(exportButtons.map((button) => button.id)).toEqual([
      'btnKit',
      'btnExport',
      'btnKitEpub',
      'btnExportEpub',
      'btnExportMp3',
      'btnSaveProgress',
      // Caderno (Prompt 12), junto das opções PDF e EPUB.
      'btnCreateNotebook',
      'btnAppendNotebook',
    ]);
    expect(exportButtons.map((button) => button.textContent.trim())).toEqual([
      '📦 Exportar kit (PDF + MP3)',
      '📄 Exportar apenas PDF',
      '📦 Exportar kit (EPUB + MP3)',
      '📚 Exportar EPUB',
      '🎵 Exportar apenas áudio MP3',
      '🔖 Salvar marcador',
      '📓 Criar Caderno',
      '➕ Incrementar ao Caderno',
    ]);
    expect(localStorage.getItem('progresso_estudo')).toBeNull();
  });

  test('avisa que o progresso em memória pode ser perdido ao sair da página', () => {
    settings.set('audioAutomatico', false);
    screen = new StudyScreen('palavras', { itens: ['apple'] });
    screen.config.amount = 1;
    mountScreen(screen, root);
    click('#btnStart');

    expect(root.querySelector('#studyChangesNotice').hidden).toBe(false);
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  test('ditado esconde a frase até comparar a resposta digitada', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    screen = new StudyScreen('frases', { itens: ['I like tea.'] });
    screen.dictationMode = true;
    screen.config.amount = 1;
    mountScreen(screen, root);
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);

    expect(root.querySelector('#flashcardText').textContent).toContain('Ouça a frase e digite');
    expect(root.textContent).not.toContain('I like tea.');
    root.querySelector('#dictationAnswer').value = 'I like coffee.';
    click('#btnCheckDictation');

    expect(root.querySelector('#dictationFeedback').textContent).toContain('Incorretas: 1');
    const originalLine = root.querySelector(
      '#dictationFeedback .dictation-practice__line:first-child'
    );
    expect(originalLine.querySelectorAll('.dictation-practice__word--correct')).toHaveLength(2);
    expect(originalLine.querySelector('.dictation-practice__word--incorrect').textContent).toBe(
      'tea.'
    );
    expect(root.querySelector('#btnNext').disabled).toBe(false);
  });

  test('quiz usa significados do arquivo e só avança após a resposta', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    const material = createPackage({
      tipo: 'palavras',
      itens: ['apple', 'bridge', 'car'],
      significados: ['maçã', 'ponte', 'carro'],
      revisao: null,
    });
    screen = new StudyScreen('palavras', { itens: material.itens, material });
    screen.quizMode = true;
    screen.config.amount = 1;
    mountScreen(screen, root);
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);

    expect(root.querySelectorAll('[data-quiz-option]')).toHaveLength(3);
    expect(root.querySelector('#btnNext').disabled).toBe(true);
    const correct = screen.quizOptions.findIndex((option) => option.correta);
    root.querySelector(`[data-quiz-option="${correct}"]`).click();

    expect(root.querySelector('#quizFeedback').textContent).toBe('Correto!');
    expect(root.querySelector('#btnNext').disabled).toBe(false);
  });

  test('quiz também permite partir do significado e escolher a palavra', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    const material = createPackage({
      tipo: 'palavras',
      itens: ['apple', 'bridge', 'car'],
      significados: ['maçã', 'ponte', 'carro'],
      revisao: null,
    });
    screen = new StudyScreen('palavras', { itens: material.itens, material });
    screen.quizMode = true;
    screen.config.amount = 1;
    mountScreen(screen, root);
    root.querySelector('input[name="cfgDirecaoQuiz"][value="significado-palavra"]').click();
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);

    expect(root.querySelector('#quizQuestion').textContent).toContain('corresponde');
    const correct = screen.quizOptions.findIndex((option) => option.correta);
    expect(screen.quizOptions[correct].label).toBe(screen.sessao.currentItem);
    root.querySelector(`[data-quiz-option="${correct}"]`).click();
    expect(root.querySelector('#quizFeedback').textContent).toBe('Correto!');
  });

  test('itens vindos de um PDF pulam direto para a configuração', () => {
    const material = createPackage({
      tipo: 'frases',
      titulo: 'Do PDF',
      itens: ['Bom dia', 'Boa noite'],
    });
    screen = new StudyScreen('frases', { itens: material.itens, material });
    mountScreen(screen, root);
    expect(root.querySelector('#btnStart')).not.toBeNull();
    expect(root.textContent).toContain('Do PDF');
  });

  test('restaura preferências do material ao configurar um estudo de frases', () => {
    const material = createPackage({
      tipo: 'frases',
      itens: ['Good morning.'],
      preferenciasEstudo: {
        modo: 'shadowing',
        repeticoes: 3,
        repetitionPauseMs: 1000,
        velocidade: 1.15,
        audioAutomatico: false,
      },
    });
    screen = new StudyScreen('frases', { itens: material.itens, material });
    mountScreen(screen, root);

    expect(screen.activeListening).toBe(true);
    expect(screen.shadowingListening).toBe(true);
    expect(screen.config).toMatchObject({
      repeticoes: 3,
      repetitionPauseMs: 1000,
      velocidade: 1.15,
      audioAutomatico: false,
    });
    expect(root.querySelector('#cfgShadowing').checked).toBe(true);
    expect(root.querySelector('#cfgAudio').checked).toBe(false);
  });

  test('material sem revisão não mostra o selo de agenda', () => {
    const material = createPackage({
      tipo: 'frases',
      titulo: 'Sem agenda',
      itens: ['Good morning.'],
      revisao: null,
    });
    screen = new StudyScreen('frases', { itens: material.itens, material });
    mountScreen(screen, root);
    expect(root.querySelector('.card--info .badge')).toBeNull();
  });

  test('concluir revisão avança a agenda uma vez e gera o PDF com o novo prazo', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    const material = createPackage({
      tipo: 'palavras',
      titulo: 'Revisão',
      itens: ['apple'],
      revisao: {
        etapa: 0,
        intervaloDias: 1,
        revisarEm: '2026-11-23',
        historico: [],
      },
    });
    screen = new StudyScreen('palavras', { itens: material.itens, material });
    screen.config.embaralhar = false;
    mountScreen(screen, root);
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(2000);

    expect(screen.material.revisao.etapa).toBe(1);
    expect(root.textContent).toContain('Baixe um novo PDF para guardar a próxima revisão');
    screen.updateReview();
    expect(screen.material.revisao.etapa).toBe(1);

    mocks.exportPdfFromButton.mockResolvedValueOnce({
      pacote: { ...material, titulo: 'PDF atualizado' },
    });
    click('#btnExport');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1]).toMatchObject({
      id: material.id,
      revisao: { etapa: 1, intervaloDias: 3, historico: [expect.any(String)] },
    });
    await vi.waitFor(() => expect(screen.material.titulo).toBe('PDF atualizado'));
  });

  test('favoritos são separados da revisão e podem entrar em uma seção opcional do PDF', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    screen = new StudyScreen('palavras', { itens: ['apple'] });
    screen.config.embaralhar = false;
    mountScreen(screen, root);
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);
    click('#btnEnd');
    click('#btnList');

    const favorite = root.querySelector('[data-favorite="0"]');
    favorite.click();
    expect(favorite.getAttribute('aria-pressed')).toBe('true');
    expect(root.querySelector('#pdfIncludeFavorites').checked).toBe(false);

    root.querySelector('#pdfIncludeFavorites').click();
    click('#btnExport');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1]).toMatchObject({
      favoritos: [true],
      incluirFavoritos: true,
    });
  });

  test('marcação de frase difícil no leitor é incluída no pacote PDF', async () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The first sentence. The second sentence.',
    });
    screen = new TextScreen({ material });
    mountScreen(screen, root);

    click('#btnMarkPassage');
    expect(screen.marcacoesTexto).toEqual(new Set([0]));
    expect(root.querySelector('[data-passage="0"]').classList).toContain('reader__passage--review');
    expect(root.querySelector('#btnMarkPassage').getAttribute('aria-pressed')).toBe('true');

    click('#btnExportText');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1].marcacoesTexto).toEqual([0]);
  });

  test('restaura preferências de leitura do texto e inclui as alterações no PDF', async () => {
    const studyPreferences = {
      modo: 'shadowing',
      velocidade: 1.2,
      ladderSpeeds: [0.8, 1, 1.3],
      pauseBetweenSentencesMs: 2500,
      repetirFrase: true,
    };
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The first sentence.',
      preferenciasEstudo: studyPreferences,
    });
    screen = new TextScreen({ material });
    mountScreen(screen, root);

    expect(screen.shadowingMode).toBe(true);
    expect(screen.velocidade).toBe(1.2);
    expect(screen.ladderSpeeds).toEqual([0.8, 1, 1.3]);
    expect(screen.reader.pauseBetweenPassagesMs).toBe(2500);
    expect(screen.reader.repeatPassage).toBe(true);
    expect(root.querySelector('#leitorShadowing').checked).toBe(true);

    click('#btnExportText');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1].preferenciasEstudo).toEqual(studyPreferences);
  });

  test('exibe traduções alinhadas e reproduz cada par no idioma de destino', () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      idiomaDestino: 'es-ES',
      texto: 'The first sentence. The second sentence.',
      traducaoAlinhada: ['La primera frase.', 'La segunda frase.'],
    });
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    screen = new TextScreen({ material });
    mountScreen(screen, root);

    expect(root.querySelectorAll('[data-passage-translation]')).toHaveLength(2);
    expect(root.querySelectorAll('[data-passage-translation]')[0].textContent).toContain(
      'La primera frase.'
    );
    root.querySelector('[data-listen-translation="1"]').click();

    expect(speak).toHaveBeenCalledWith(
      'La segunda frase.',
      expect.objectContaining({ idioma: 'es-ES' })
    );
  });

  test('repete a seleção original mesmo quando ela atravessa traduções alinhadas', () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The first sentence. The second sentence.',
      traducaoAlinhada: ['La primera frase.', 'La segunda frase.'],
    });
    screen = new TextScreen({ material });
    mountScreen(screen, root);
    const passages = root.querySelectorAll('[data-passage]');
    const range = document.createRange();
    range.setStart(passages[0].firstChild, 4);
    range.setEnd(passages[1].firstChild, 10);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));
    vi.spyOn(screen.reader, 'tocar').mockResolvedValue();

    expect(root.querySelector('#btnLoopSelection').disabled).toBe(false);
    click('#btnLoopSelection');

    expect(screen.reader.textLoop.passages.map((passage) => passage.texto)).toEqual([
      'first sentence.',
      'The second',
    ]);
  });

  test('avisa que alterações no texto precisam ser exportadas antes de sair', () => {
    screen = new TextScreen();
    mountScreen(screen, root);

    const area = root.querySelector('#textContent');
    area.value = 'A sentence to study.';
    area.dispatchEvent(new Event('input'));

    expect(root.querySelector('#textChangesNotice').hidden).toBe(false);
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  test('escada de velocidade aceita uma velocidade independente por etapa', () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The first sentence.',
    });
    screen = new TextScreen({ material });
    mountScreen(screen, root);
    vi.spyOn(speaker, 'unlock').mockImplementation(() => {});
    const playLadder = vi.spyOn(screen.reader, 'playLadder').mockResolvedValue();

    const first = root.querySelector('[data-ladder="0"]');
    first.value = '0.8';
    first.dispatchEvent(new Event('change'));
    click('#btnLadderSpeed');

    expect(playLadder).toHaveBeenCalledWith(0, [0.8, 1, 1.3]);
    expect(screen.velocidade).not.toBe(0.8);
  });

  test('cloze escolhe uma palavra da frase atual, oculta o original e valida a resposta', () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The apple fell from the tree.',
    });
    screen = new TextScreen({ material });
    mountScreen(screen, root);
    vi.spyOn(Math, 'random').mockReturnValue(0);

    click('#btnClozeSentence');
    expect(screen.clozeSession.frase).toBe('The apple fell from the tree.');
    expect(screen.clozeSession.answer).toBeTruthy();
    expect(root.querySelector('#clozePractice').hidden).toBe(false);
    expect(root.querySelector('[data-passage="0"]').getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('#clozeSentence').textContent).toContain('＿＿＿');

    root.querySelector('#clozeAnswer').value = screen.clozeSession.answer;
    click('#clozeCheck');
    expect(root.querySelector('#clozeFeedback').textContent).toBe('Correto!');
    click('#clozeClose');
    expect(root.querySelector('[data-passage="0"]').hasAttribute('aria-hidden')).toBe(false);
  });

  test('palavras capturadas no leitor levam a frase de origem para o estudo', () => {
    const material = createPackage({
      tipo: 'texto',
      titulo: 'Texto de teste',
      idioma: 'en-US',
      texto: 'An apple fell to the ground.',
    });
    screen = new TextScreen({ material });
    mountScreen(screen, root);

    const passage = root.querySelector('.reader__passage').firstChild;
    const range = document.createRange();
    range.setStart(passage, 3);
    range.setEnd(passage, 8);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));

    expect(root.querySelector('#btnCaptureWord').disabled).toBe(false);
    click('#btnCaptureWord');
    expect(screen.palavrasCapturadas).toEqual(['apple']);
    expect(screen.capturedContexts).toEqual(['An apple fell to the ground.']);

    click('#btnStudyCaptured');
    expect(navigate).toHaveBeenCalledWith(
      'palavras',
      expect.objectContaining({
        itens: ['apple'],
        contextos: ['An apple fell to the ground.'],
        idioma: 'en-US',
      })
    );
  });

  test('expressões selecionadas também são capturadas como um único item', () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'An apple fell to the ground.',
    });
    screen = new TextScreen({ material });
    mountScreen(screen, root);

    const passage = root.querySelector('.reader__passage').firstChild;
    const range = document.createRange();
    range.setStart(passage, 3);
    range.setEnd(passage, 13);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));

    expect(root.querySelector('#btnCaptureWord').disabled).toBe(false);
    click('#btnCaptureWord');
    expect(screen.palavrasCapturadas).toEqual(['apple fell']);
    expect(screen.capturedContexts).toEqual(['An apple fell to the ground.']);
  });

  test('palavra capturada exibe o contexto durante o estudo', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    screen = new StudyScreen('palavras', {
      itens: ['apple'],
      contextos: ['An apple fell to the ground.'],
    });
    mountScreen(screen, root);
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);

    expect(root.querySelector('#flashcardContext').textContent).toBe(
      'An apple fell to the ground.'
    );
    expect(root.querySelector('#flashcardContext').hidden).toBe(false);
  });

  test('textos com HTML são exibidos como texto, nunca executados', async () => {
    vi.useFakeTimers();
    const malicious = '<img src=x onerror="window.invadido=true">';
    screen = new StudyScreen('frases', { itens: [malicious] });
    mountScreen(screen, root);
    root.querySelector('#cfgAudio').click();
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);
    expect(root.querySelector('#flashcardText').textContent).toBe(malicious);
    expect(root.querySelector('img')).toBeNull();
    click('#btnEnd');
    click('#btnList');
    expect(root.querySelector('#itemList').textContent).toContain(malicious);
    expect(root.querySelector('#itemList img')).toBeNull();
    expect(window.invaded).toBeUndefined();
  });

  test('atalhos de teclado controlam o estudo', async () => {
    vi.useFakeTimers();
    screen = new StudyScreen('palavras', { itens: ['um', 'dois', 'três'] });
    mountScreen(screen, root);
    root.querySelector('#cfgAudio').click();
    root.querySelector('#cfgShuffle').click();
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);

    const input = document.createElement('input');
    root.append(input);
    const initialItem = root.querySelector('#flashcardText').textContent;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', metaKey: true }));
    root
      .querySelector('#btnListen')
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(root.querySelector('#flashcardText').textContent).toBe(initialItem);

    const key = (key) =>
      document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    key(' ');
    expect(root.querySelector('#studyState').textContent).toBe('Pausado');
    key('ArrowRight');
    expect(root.querySelector('#flashcardText').textContent).toBe('DOIS');
    key('ArrowLeft');
    expect(root.querySelector('#flashcardText').textContent).toBe('UM');
    key('Escape');
    expect(root.querySelector('.result__title').textContent).toBe('Sessão encerrada');
  });

  test('com um diálogo aberto, os atalhos não chegam ao estudo por trás dele', async () => {
    vi.useFakeTimers();
    screen = new StudyScreen('palavras', { itens: ['um', 'dois', 'três'] });
    mountScreen(screen, root);
    root.querySelector('#cfgAudio').click();
    root.querySelector('#cfgShuffle').click();
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);
    click('#btnPause');

    const dialog = openDialog({ titulo: 'Vozes', buttons: [{ value: '', label: 'Cancelar' }] });
    const press = (key, target) => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      target.dispatchEvent(event);
      return event;
    };
    // O foco pode estar num botão, no próprio diálogo ou fora dele.
    for (const target of [dialog.dialogo.querySelector('button'), dialog.dialogo, document.body]) {
      for (const key of ['ArrowRight', 'ArrowLeft', ' ', 'Enter', 'Escape']) {
        expect(press(key, target).defaultPrevented).toBe(false);
      }
    }
    expect(root.querySelector('#flashcardText').textContent).toBe('UM');
    expect(root.querySelector('#studyState').textContent).toBe('Pausado');

    dialog.fechar();
    press('ArrowRight', document.body);
    expect(root.querySelector('#flashcardText').textContent).toBe('DOIS');
  });

  test('escuta ativa exige ouvir, revelar e classificar antes de avançar e exporta as classificações', async () => {
    vi.useFakeTimers();
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    screen = new StudyScreen('frases', {
      itens: ['A primeira frase.', 'A segunda frase.'],
      contextos: ['Um contexto para a primeira.', ''],
      activeListening: true,
    });
    mountScreen(screen, root);
    screen.config.embaralhar = false;
    click('#btnStart');
    await vi.advanceTimersByTimeAsync(0);

    expect(screen.sessao.indice).toBe(0);
    expect(root.querySelector('#flashcardText').textContent).toContain('Ouça a frase');
    expect(root.querySelector('#btnNext').disabled).toBe(true);
    click('#btnListen');
    await vi.advanceTimersByTimeAsync(0);
    expect(screen.sessao.indice).toBe(0);
    expect(root.querySelector('#btnReveal').disabled).toBe(false);
    expect(root.querySelector('#flashcardText').textContent).not.toContain('A primeira frase');

    click('#btnReveal');
    expect(root.querySelector('#flashcardText').textContent).toBe('A primeira frase.');
    click('[data-listening="revisar"]');
    await vi.advanceTimersByTimeAsync(0);
    expect(root.querySelector('#flashcardText').textContent).toContain('Ouça a frase');

    click('#btnListen');
    await vi.advanceTimersByTimeAsync(0);
    click('#btnReveal');
    click('[data-listening="entendi"]');
    await vi.advanceTimersByTimeAsync(0);

    expect(root.querySelector('.result__title').textContent).toBe('Estudo concluído!');
    expect(root.textContent).toMatch(/Para revisar:\s*1/);
    expect(root.querySelector('input[name="pdfItens"][value="revisar"]').checked).toBe(true);
    expect(screen.listeningMarkedItems('revisar')).toEqual(['A primeira frase.']);
    expect(screen.listeningMarkedItems('entendi')).toEqual(['A segunda frase.']);
    root.querySelector('#pdfTitle').value = '';
    click('#btnExport');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1]).toMatchObject({
      titulo: 'Frases estudadas',
      itens: ['A primeira frase.'],
      contextos: ['Um contexto para a primeira.'],
    });

    root.querySelector('input[name="pdfItens"][value="entendi"]').click();
    click('#btnExport');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledTimes(2));
    expect(mocks.exportPdfFromButton.mock.calls[1][1].itens).toEqual(['A segunda frase.']);

    root.querySelector('input[name="pdfItens"][value="todos"]').click();
    click('#btnExport');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledTimes(3));
    expect(mocks.exportPdfFromButton.mock.calls[2][1].itens).toEqual([
      'A primeira frase.',
      'A segunda frase.',
    ]);

    // O EPUB usa os mesmos dados de exportação do PDF.
    click('#btnExportEpub');
    await vi.waitFor(() => expect(mocks.exportEpubFromButton).toHaveBeenCalledOnce());
    const [epubButton, epubData, epubOptions] = mocks.exportEpubFromButton.mock.calls[0];
    expect(epubButton.id).toBe('btnExportEpub');
    expect(epubData).toEqual(mocks.exportPdfFromButton.mock.calls[2][1]);
    expect(epubOptions.known).toBeInstanceOf(Map);

    // O kit EPUB + MP3 também recebe os mesmos dados.
    click('#btnKitEpub');
    expect(mocks.openEpubKit).toHaveBeenCalledOnce();
    const [kitData, kitOptions] = mocks.openEpubKit.mock.calls[0];
    expect(kitData).toEqual(epubData);
    expect(kitOptions.known).toBeInstanceOf(Map);
    kitOptions.onGenerateEpub(null);
    kitOptions.onGenerateEpub({ pacote: { ...kitData, titulo: 'Novo título' } });
    expect(screen.titulo).toBe('Novo título');
  });
});

describe('Revisar arquivo', () => {
  test('a tela de revisão começa vazia', () => {
    screen = new ReviewScreen();
    mountScreen(screen, root);
    expect(root.textContent).toContain('PDFs com texto selecionável');
    expect(root.textContent).toContain(
      'PDFs digitalizados sem texto selecionável não são suportados'
    );
    expect(root.textContent).toContain('para estudar o conteúdo');
    expect(root.textContent).toContain('Nenhum arquivo aberto');
  });
});
