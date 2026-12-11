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
import { createPackage } from '../js/pdf/format.js';
import { speaker } from '../js/audio/index.js';
import { setNavigator } from '../js/core/nav.js';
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
  click('#btnIniciar');
  await vi.advanceTimersByTimeAsync(0);
}

describe('Estudo: abrir arquivo de texto ou legenda', () => {
  test('lê legendas SRT, textos simples e avisa quando a legenda é inválida', async () => {
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    screen = new StudyScreen('frases');
    mountScreen(screen, root);
    const area = $('#textoEntrada');
    const input = $('#arquivoTexto');

    chooseFile(input, 'aula.srt', '1\n00:00:01,000 --> 00:00:02,000\nHello there.\n');
    await vi.waitFor(() => expect(area.value).toBe('Hello there.'));
    await vi.waitFor(() => expect($('#btnContinuar').disabled).toBe(false));

    chooseFile(input, 'notas.txt', 'Plain text. Second line.');
    await vi.waitFor(() => expect(area.value).toBe('Plain text. Second line.'));

    chooseFile(input, 'quebrada.vtt', 'sem tempo nenhum');
    await vi.waitFor(() => expect(error).toHaveBeenCalledOnce());
    expect(error.mock.calls[0][0]).toContain('SRT/VTT');
    expect(area.value).toBe('Plain text. Second line.');
  });
});

describe('Estudo: configuração', () => {
  test('frases alternam entre escuta ativa, shadowing e ditado sem acumular modos', () => {
    screen = new StudyScreen('frases', { itens: ['One.', 'Two.'] });
    mountScreen(screen, root);

    change('#cfgEscutaAtiva', true);
    expect(screen.activeListening).toBe(true);
    expect($('#cfgShadowing')).not.toBeNull();
    change('#cfgShadowing', true);
    expect(screen.shadowingListening).toBe(true);

    change('#cfgDitado', true);
    expect(screen).toMatchObject({
      dictationMode: true,
      activeListening: false,
      shadowingListening: false,
    });
    expect($('#cfgShadowing')).toBeNull();

    change('#cfgEscutaAtiva', true);
    expect(screen).toMatchObject({ activeListening: true, dictationMode: false });
    change('#cfgShadowing', true);
    change('#cfgEscutaAtiva', false);
    expect(screen).toMatchObject({ activeListening: false, shadowingListening: false });

    change('#cfgDitado', true);
    change('#cfgDitado', false);
    expect(screen.dictationMode).toBe(false);
  });

  test('guarda idioma, repetições, pausa, velocidade e tempo escolhidos', () => {
    screen = new StudyScreen('palavras', { itens: ['one', 'two', 'three'] });
    mountScreen(screen, root);

    change('#cfgIdioma', 'es-ES');
    expect(screen.config.idioma).toBe('es-ES');
    expect(settings.get('idiomaOrigem')).toBe('es-ES');

    $('input[name="cfgRepeticoes"][value="3"]').click();
    expect(screen.config.repeticoes).toBe(3);
    expect(settings.get('repeticoes')).toBe(3);

    $('input[name="cfgPausaRepeticao"][value="1000"]').click();
    expect(screen.config.repetitionPauseMs).toBe(1000);
    $('input[name="cfgPausaRepeticao"][value="0"]').click();
    expect(screen.config.repetitionPauseMs).toBe(0);

    change('#cfgVelocidade', '1.2');
    expect(screen.config.velocidade).toBe(1.2);
    expect(settings.get('velocidadeFala')).toBe(1.2);

    $('[data-tempo="5"]').click();
    expect(screen.config.tempo).toBe(5);
    expect($('#cfgTempo').value).toBe('5');
    expect($('#resumoSessao').textContent).toContain('3 palavras');
  });

  test('voltar leva ao texto colado ou de volta à revisão do arquivo', () => {
    screen = new StudyScreen('palavras', { itens: ['one'] });
    mountScreen(screen, root);
    click('#btnVoltarTexto');
    expect($('#textoEntrada')).not.toBeNull();
    screen.unmount();

    const material = createPackage({ tipo: 'palavras', itens: ['one'], revisao: null });
    screen = new StudyScreen('palavras', { itens: material.itens, material });
    mountScreen(screen, root);
    expect($('#btnVoltarTexto').textContent).toContain('Voltar');
    click('#btnVoltarTexto');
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
    click('#btnIniciar');

    expect(notice).toHaveBeenCalledWith('Nenhuma palavra selecionada tem significado para o quiz.');
    expect($('#flashcardTexto')).toBeNull();
  });
});

describe('Estudo: controles da sessão', () => {
  test('botões e atalhos pausam, navegam, falam e desligam o áudio automático', async () => {
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    const cancel = vi.spyOn(speaker, 'cancel');
    await startStudy('palavras', ['one', 'two', 'three']);

    expect($('#estudoContador').textContent).toBe('Palavra 1 de 3');
    click('#btnPausar');
    expect($('#estudoEstado').textContent).toBe('Pausado');
    expect($('#btnPausar').getAttribute('aria-label')).toBe('Continuar');

    click('#btnProximo');
    expect($('#flashcardTexto').textContent).toBe('TWO');
    click('#btnAnterior');
    expect($('#flashcardTexto').textContent).toBe('ONE');

    click('#btnOuvir');
    key('Enter');
    await vi.advanceTimersByTimeAsync(0);
    expect(speak).toHaveBeenCalledTimes(2);
    expect(speak).toHaveBeenLastCalledWith('one', expect.objectContaining({ idioma: 'en-US' }));

    change('#estVelocidade', '1.3');
    expect(screen.config.velocidade).toBe(1.3);
    change('#estAudio', true);
    expect(settings.get('audioAutomatico')).toBe(true);
    change('#estAudio', false);
    expect(cancel).toHaveBeenCalled();

    // Atalhos digitados em campos e combinações com Ctrl não controlam o estudo.
    const field = document.createElement('input');
    root.append(field);
    key('ArrowRight', field);
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true })
    );
    expect($('#flashcardTexto').textContent).toBe('ONE');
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

    click('#btnOuvir');
    await vi.waitFor(() => expect($('#btnOuvir').textContent).toContain('Ouvir novamente'));
    expect($('#btnRevelar').disabled).toBe(false);
    expect($('#escutaAtivaStatus').textContent).toContain('Repita em voz alta');

    key('ArrowRight');
    expect($('#estudoContador').textContent).toBe('Frase 1 de 2');
    key('Enter');
    await vi.waitFor(() => expect($('#btnOuvir').disabled).toBe(false));

    click('#btnRevelar');
    $('#escutaAtivaMarcacoes [data-escuta="revisar"]').click();
    await vi.advanceTimersByTimeAsync(0);
    expect($('#estudoContador').textContent).toBe('Frase 2 de 2');
    click('#btnPausar');
    expect($('#estudoEstado').textContent).toBe('Pausado');
  });
});

describe('Estudo: ditado e quiz', () => {
  test('o ditado pede uma resposta, revela o original e só então libera o avanço', async () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    await startStudy('frases', ['I like green tea.', 'Second one.'], {
      screen: { dictationMode: true },
    });

    click('#btnVerificarDitado');
    expect(notice).toHaveBeenCalledWith('Digite o que você ouviu antes de comparar.');
    key('ArrowRight');
    expect($('#estudoContador').textContent).toBe('Frase 1 de 2');

    click('#btnRevelarDitado');
    const feedback = $('#ditadoFeedback').textContent;
    expect(feedback).toContain('Original: I like green tea.');
    expect(feedback).toContain('Sua resposta: —');
    expect(feedback).toContain('Resposta revelada.');
    expect($('#avisoAlteracoesEstudo').hidden).toBe(false);

    $('#ditadoResposta').value = 'tentativa tardia';
    click('#btnVerificarDitado');
    click('#btnRevelarDitado');
    expect($('#ditadoFeedback').textContent).not.toContain('tentativa tardia');

    key('ArrowRight');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#estudoContador').textContent).toBe('Frase 2 de 2');
  });

  test('o ditado compara palavra por palavra e aponta as que faltaram', async () => {
    await startStudy('frases', ['Café com leite, por favor.'], { screen: { dictationMode: true } });

    $('#ditadoResposta').value = 'cafe COM leite';
    click('#btnVerificarDitado');

    expect($('#ditadoFeedback').textContent).toContain('Corretas: 3 · Ausentes: 2 · Incorretas: 0');
    expect($('#ditadoFeedback').querySelectorAll('.ditado-pratica__palavra--ausente')).toHaveLength(
      2
    );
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

    expect($('#quizPergunta').textContent).toBe('Qual é o significado de APPLE?');
    key('ArrowRight');
    expect($('#estudoContador').textContent).toBe('Palavra 1 de 3');

    const wrong = screen.quizOptions.findIndex((option) => !option.correta);
    $(`[data-quiz-opcao="${wrong}"]`).click();
    expect($(`[data-quiz-opcao="${wrong}"]`).classList).toContain('quiz-pratica__incorreta');
    expect($('#quizFeedback').textContent).toBe('Resposta correta: maçã');

    const correct = screen.quizOptions.findIndex((option) => option.correta);
    $(`[data-quiz-opcao="${correct}"]`).click();
    expect($('#quizFeedback').textContent).toBe('Resposta correta: maçã');
    screen.answerQuiz(99);
    $('#quizOpcoes').click();

    key('ArrowRight');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#estudoContador').textContent).toBe('Palavra 2 de 3');
    expect(screen.createQuizOptions('sem-significado')).toEqual([]);
  });
});

describe('Estudo: resultado e exportações', () => {
  async function finishWithList() {
    await startStudy('palavras', ['apple', 'pear']);
    click('#btnProximo');
    click('#btnEncerrar');
    click('#btnLista');
  }

  test('favoritos, significados e notas da lista entram nos dados exportados', async () => {
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await finishWithList();
    expect($('.resultado__titulo').textContent).toBe('Sessão encerrada');
    expect($('#listaItens').hidden).toBe(false);
    expect($('#btnLista').getAttribute('aria-expanded')).toBe('true');

    const favorite = $('[data-favorito="1"]');
    favorite.click();
    favorite.click();
    expect(favorite.textContent).toBe('☆');
    expect(favorite.getAttribute('aria-label')).toBe('Marcar como favorito: pear');
    $('[data-favorito="0"]').click();
    expect($('[data-favorito="0"]').title).toBe('Remover dos favoritos');

    $('[data-ouvir="1"]').click();
    expect(speak).toHaveBeenCalledWith('pear', expect.any(Object));

    const meaning = $('[data-significado="0"]');
    meaning.value = 'maçã';
    meaning.dispatchEvent(new Event('input', { bubbles: true }));
    const note = $('[data-nota="1"]');
    note.value = 'fruta verde';
    note.dispatchEvent(new Event('input', { bubbles: true }));
    $('#listaItens').dispatchEvent(new Event('input', { bubbles: true }));

    $('#pdfTitulo').value = '';
    change('#pdfRevisao', '0');
    click('#btnExportarMp3');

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

    click('#btnLista');
    expect($('#listaItens').hidden).toBe(true);
    expect($('#btnLista').textContent).toContain('Ver');
  });

  test('exporta TSV para o Anki e abre o kit com os itens escolhidos', async () => {
    await finishWithList();
    $('#pdfTitulo').value = 'Frutas da feira';
    $('input[name="pdfItens"][value="todos"]').click();

    click('#btnExportarTsv');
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
    expect($('#avisoAlteracoesEstudo').hidden).toBe(false);
  });

  test('escuta ativa exporta o modo shadowing e a direção do quiz quando ativos', async () => {
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await startStudy('frases', ['Good morning.'], {
      screen: { activeListening: true, shadowingListening: true },
    });
    click('#btnOuvir');
    await vi.waitFor(() => expect($('#btnRevelar').disabled).toBe(false));
    click('#btnRevelar');
    $('[data-escuta="entendi"]').click();
    await vi.advanceTimersByTimeAsync(0);

    expect($('input[name="pdfItens"][value="entendi"]').checked).toBe(true);
    click('#btnExportarMp3');
    const data = mocks.openMp3Export.mock.calls[0][0];
    expect(data.preferenciasEstudo.modo).toBe('shadowing');
    expect(data.progresso[0]).toMatchObject({ nivel: 'forte' });

    screen.quizMode = true;
    screen.quizDirection = 'significado-palavra';
    click('#btnExportarMp3');
    expect(mocks.openMp3Export.mock.calls[1][0].preferenciasEstudo).toMatchObject({
      modo: 'quiz',
      quizDirection: 'significado-palavra',
    });
    screen.quizMode = false;
    screen.dictationMode = true;
    click('#btnExportarMp3');
    expect(mocks.openMp3Export.mock.calls[2][0].preferenciasEstudo.modo).toBe('ditado');
    screen.dictationMode = false;
    screen.shadowingListening = false;
    click('#btnExportarMp3');
    expect(mocks.openMp3Export.mock.calls[3][0].preferenciasEstudo.modo).toBe('escuta-ativa');
  });

  test('estudar de novo reinicia a sessão e novo estudo volta ao texto vazio', async () => {
    await finishWithList();

    click('#btnDeNovo');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#estudoContador').textContent).toBe('Palavra 1 de 2');

    click('#btnEncerrar');
    click('#btnNovo');
    expect($('#textoEntrada').value).toBe('');
    expect(screen.availableItems).toEqual([]);
    expect(screen.material).toBeNull();
  });
});

describe('Estudo: entradas fora do esperado', () => {
  test('ignora cliques e índices que não correspondem a nenhum item', async () => {
    await startStudy('palavras', ['apple']);
    screen.answerQuiz(0);
    screen.renderQuizOptions();
    click('#btnEncerrar');

    const list = $('#listaItens');
    const ghost = document.createElement('button');
    ghost.dataset.favorito = '7';
    list.append(ghost);
    ghost.click();
    list.click();
    const field = document.createElement('input');
    field.dataset.nota = '7';
    list.append(field);
    field.dispatchEvent(new Event('input', { bubbles: true }));

    expect(screen.favoritesByItem.size).toBe(0);
    expect(screen.notesByItem.size).toBe(0);
    expect($('#avisoAlteracoesEstudo').hidden).toBe(false);
  });

  test('a escuta ativa exporta itens pulados sem progresso e revisões para amanhã', async () => {
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await startStudy('frases', ['One.', 'Two.'], { screen: { activeListening: true } });
    for (const mark of ['pular', 'revisar']) {
      click('#btnOuvir');
      await vi.waitFor(() => expect($('#btnRevelar').disabled).toBe(false));
      click('#btnRevelar');
      $('#escutaAtivaMarcacoes').click();
      $(`[data-escuta="${mark}"]`).click();
      await vi.advanceTimersByTimeAsync(0);
    }

    $('input[name="pdfItens"][value="todos"]').click();
    click('#btnExportarMp3');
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
    expect($('#btnProximo').disabled).toBe(true);
    expect($('#flashcardContexto').textContent).toBe('An apple a day.');

    $('[data-quiz-opcao]').click();
    key('ArrowRight');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#flashcardContexto').hidden).toBe(true);
  });
});

describe('Estudo: casos-limite', () => {
  test('idioma fora da lista: botões e resultado sem bandeira e sem nome, sem erro', async () => {
    vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    await startStudy('frases', ['Hi.'], {
      params: { idioma: 'xx' },
      screen: { activeListening: true },
    });
    expect($('#btnOuvir').textContent.trim()).toBe('🔊 Ouvir');
    click('#btnOuvir');
    await vi.waitFor(() => expect($('#btnOuvir').textContent.trim()).toBe('🔁 Ouvir novamente'));
    click('#btnEncerrar');
    expect($('.estatisticas').textContent).toContain('🌐');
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

    const button = $('#btnOuvir');
    click('#btnEncerrar');
    speechParts[2].resolve(true);
    await third;
    expect(button.isConnected).toBe(false);
    expect(error).not.toHaveBeenCalled();
  });

  test('pausar duas vezes retoma a sessão', async () => {
    await startStudy('palavras', ['apple', 'bridge']);
    click('#btnPausar');
    expect($('#estudoEstado').textContent).toBe('Pausado');
    click('#btnPausar');
    expect($('#estudoEstado').textContent).not.toBe('Pausado');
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
    click('#btnEncerrar');
    const favorite = $('[data-favorito="0"]');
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
    click('#btnEncerrar');
    click('#btnSalvarProgresso');
    expect(toast.erro).toHaveBeenCalledWith(expect.stringContaining('disco cheio'));
    expect($('#avisoAlteracoesEstudo').hidden).toBe(false);
  });
});
