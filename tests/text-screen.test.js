/**
 * Tela de texto: editor com tradução alinhada, controles do leitor, repetição
 * A–B, marcações, shadowing, cloze e diálogos. Complementa screens.test.js.
 */
import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { TextScreen } from '../js/screens/TextScreen.js';
import { READER_STATES } from '../js/audio/reader.js';
import { settings } from '../js/services/settings.js';
import { createPackage } from '../js/contracts/package.js';
import { speaker, voices } from '../js/audio/index.js';
import { setNavigator } from '../js/core/nav.js';
import { openDialog } from '../js/ui/dialog.js';
import { finishReturn, withDraft } from '../js/ui/fileViewerLink.js';
import { toast } from '../js/ui/toast.js';

let root;
let screen;

beforeEach(() => {
  settings._reset();
  // O jsdom não implementa rolagem; o leitor rola até a frase atual.
  Element.prototype.scrollTo ??= () => {};
  setNavigator(vi.fn());
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});

afterEach(() => {
  screen?.unmount?.();
  screen = null;
  window.getSelection().removeAllRanges();
  vi.restoreAllMocks();
});

const $ = (selector) => root.querySelector(selector);
const click = (selector) => $(selector).click();
const type = (selector, value, event = 'input') => {
  const field = $(selector);
  field.value = value;
  field.dispatchEvent(new Event(event, { bubbles: true }));
};
const key = (key, target = document.body) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

function openReader(text, extras = {}) {
  const material = createPackage({
    tipo: 'texto',
    idioma: 'en-US',
    texto: text,
    revisao: null,
    ...extras,
  });
  screen = new TextScreen({ material });
  mountScreen(screen, root);
  // Sem voz no jsdom: o leitor não toca de verdade; os testes observam o que foi pedido.
  vi.spyOn(screen.reader, 'tocar').mockResolvedValue();
  return material;
}

function chooseFile(name, content) {
  const input = $('#textFileName');
  const file = new File([content], name, { type: 'text/plain' });
  Object.defineProperty(input, 'files', { configurable: true, value: [file] });
  input.dispatchEvent(new Event('change'));
}

describe('Texto: editor', () => {
  test('confere a tradução alinhada linha a linha e leva os pares ao leitor', () => {
    screen = new TextScreen();
    mountScreen(screen, root);
    type('#textContent', 'Good morning. See you later.');
    expect($('#translationStatusText').textContent).toContain('Opcional');

    type('#alignedTranslationText', 'Bom dia.');
    expect($('#translationStatusText').textContent).toBe(
      'Informe exatamente 2 linhas não vazias, uma por frase do texto.'
    );
    expect(screen.alignedTranslations).toEqual([]);

    type('#alignedTranslationText', 'Bom dia.\nAté mais.');
    expect($('#translationStatusText').textContent).toBe('2 traduções alinhadas ao texto.');
    expect(screen.alignedTranslations).toEqual(['Bom dia.', 'Até mais.']);

    type('#textTargetLanguage', 'es-ES', 'change');
    expect(settings.get('idiomaDestino')).toBe('es-ES');

    click('#btnGoListen');
    expect($('#readerText')).not.toBeNull();
    expect(root.querySelectorAll('[data-passage-translation]')).toHaveLength(2);
    type('#readerTargetLanguage', 'fr-FR', 'change');
    expect(screen.idiomaDestino).toBe('fr-FR');
    expect($('#textChangesNotice').hidden).toBe(false);
  });

  test('o arquivo abre no visualizador, e a volta traz o editor como estava', () => {
    const navigations = [];
    setNavigator((route, params) => navigations.push({ route, params }));
    screen = new TextScreen();
    mountScreen(screen, root);
    $('#textFileName').dispatchEvent(new Event('change'));
    expect(navigations).toEqual([]);
    type('#textTitle', 'Meu título');
    type('#textContent', 'Good morning.');
    type('#alignedTranslationText', 'Bom dia.');
    type('#textTargetLanguage', 'es-ES', 'change');
    screen.marcacoesTexto.add(0);
    chooseFile('Viagem.txt', 'We took the tram.');
    expect(navigations).toEqual([
      { route: 'arquivo', params: { file: expect.any(File), from: 'texto' } },
    ]);
    const { draft } = withDraft('texto', {});
    expect(draft.pending).toBe(true);
    screen.unmount();

    screen = new TextScreen({ draft });
    mountScreen(screen, root);
    expect($('#textTitle').value).toBe('Meu título');
    expect($('#textContent').value).toBe('Good morning.');
    expect($('#alignedTranslationText').value).toBe('Bom dia.');
    expect(screen.alignedTranslations).toEqual(['Bom dia.']);
    expect(screen.idiomaDestino).toBe('es-ES');
    expect([...screen.marcacoesTexto]).toEqual([0]);
    expect(screen.pendingChanges).toBe(true);
    finishReturn('', root);
  });
});

test('a ida e a volta do visualizador mantêm o material, a fonte, o nível e as palavras', () => {
  setNavigator(() => {});
  const material = {
    id: 'm1',
    tipo: 'texto',
    titulo: 'Aula',
    texto: 'Good morning.',
    idioma: 'en-US',
    fonte: { nome: 'Site' },
    nivel: 'A2',
    traducao: ['Bom dia.'],
  };
  screen = new TextScreen({ material });
  screen.palavrasCapturadas = ['morning'];
  screen.capturedContexts = ['Good morning.'];
  screen.modo = 'editar';
  mountScreen(screen, root);
  const { savedTranslation } = screen;
  chooseFile('Viagem.txt', 'We took the tram.');
  const { draft } = withDraft('texto', {});
  screen.unmount();

  screen = new TextScreen({ draft });
  mountScreen(screen, root);
  expect($('#textContent').value).toBe('Good morning.');
  expect(screen).toMatchObject({
    material,
    fonte: material.fonte,
    nivel: 'A2',
    savedTranslation,
    palavrasCapturadas: ['morning'],
    capturedContexts: ['Good morning.'],
  });
  finishReturn('', root);
});

describe('Texto: controles do leitor', () => {
  test('"Testar voz" fala no idioma e na velocidade do leitor', () => {
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    openReader('First one. Second one.');
    screen.velocidade = 1.2;

    click('#readerVoiceTest');

    expect(speak).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ idioma: 'en-US', velocidade: 1.2 })
    );
  });

  test('marca e desmarca a frase atual para o PDF', () => {
    openReader('First one. Second one. Third one.');
    click('#btnSentenceNext');
    expect($('#readerPosition').textContent).toBe('Frase 2 de 3');

    click('#btnMarkPassage');
    expect($('[data-passage="1"]').classList).toContain('reader__passage--review');
    expect($('#btnMarkPassage').textContent).toBe('Remover marcação para revisar');
    expect($('#passageMarkStatus').textContent).toBe('1 frase(s) marcada(s) para destacar no PDF.');

    click('#btnMarkPassage');
    expect($('[data-passage="1"]').getAttribute('aria-label')).toBe('Ouvir frase 2: Second one.');
    expect($('#passageMarkStatus').textContent).toBe(
      'Marque a frase atual para destacá-la no PDF.'
    );

    click('#btnSentencePrevious');
    click('#btnHome');
    click('#btnStop');
    expect($('#readerState').textContent).toBe('Pronto para ouvir');
  });

  test('frases já marcadas aparecem destacadas ao abrir o leitor', () => {
    openReader('First one. Second one.', { marcacoesTexto: [0] });

    expect($('[data-passage="0"]').getAttribute('aria-label')).toContain('marcada para revisar');
    expect($('#btnMarkPassage').textContent.trim()).toBe('Remover marcação para revisar');
    expect($('#passageMarkStatus').textContent.trim()).toBe(
      '1 frase(s) marcada(s) para destacar no PDF.'
    );
  });

  test('repetição A–B exige A antes de B e pode ser desligada pelo botão ou pelo Esc', () => {
    openReader('First one. Second one. Third one.');
    const status = () => $('#readerLoopStatus').textContent;

    click('#btnLoopB');
    expect(status()).toContain('Marque A antes de B');
    // Sem seleção o botão fica desabilitado; um clique forçado também não ativa a repetição.
    expect($('#btnLoopSelection').disabled).toBe(true);
    $('#btnLoopSelection').disabled = false;
    click('#btnLoopSelection');
    expect(status()).toContain('Selecione um trecho dentro do texto');

    click('#btnLoopA');
    expect(status()).toBe('Início A marcado na frase 1.');
    click('#btnSentenceNext');
    click('#btnLoopB');
    expect(status()).toContain('Repetindo frases 1–2');
    expect($('#btnClearLoop').disabled).toBe(false);
    expect(screen.reader.tocar).toHaveBeenCalledWith(0);

    click('#btnClearLoop');
    expect(status()).toBe('Repetição A–B desativada.');
    expect(screen.reader.loopAB).toBeNull();

    click('#btnLoopA');
    click('#btnLoopB');
    key('Escape');
    expect(status()).toBe('Repetição A–B desativada.');
    const stop = vi.spyOn(screen.reader, 'parar');
    key('Escape');
    expect(stop).toHaveBeenCalled();
  });

  test('atalhos de teclado navegam, mas não quando o foco está num botão ou com Ctrl', () => {
    openReader('First one. Second one. Third one.');
    const toggle = vi.spyOn(screen.reader, 'alternar').mockImplementation(() => {});

    key('ArrowRight');
    expect($('#readerPosition').textContent).toBe('Frase 2 de 3');
    key('ArrowLeft');
    expect($('#readerPosition').textContent).toBe('Frase 1 de 3');
    key(' ');
    expect(toggle).toHaveBeenCalledOnce();

    key('ArrowRight', $('#btnPlay'));
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true })
    );
    key('x');
    expect($('#readerPosition').textContent).toBe('Frase 1 de 3');

    click('#btnPlay');
    expect(toggle).toHaveBeenCalledTimes(2);
  });

  test('com um diálogo aberto, os atalhos não chegam ao leitor por trás dele', () => {
    openReader('First one. Second one.');
    const toggle = vi.spyOn(screen.reader, 'alternar').mockImplementation(() => {});
    const stop = vi.spyOn(screen.reader, 'parar');
    const dialog = openDialog({ titulo: 'Vozes', buttons: [{ value: '', label: 'Cancelar' }] });

    // Clicar numa área vazia leva o foco dos botões para o próprio diálogo.
    for (const name of ['ArrowRight', ' ', 'Escape']) key(name, dialog.dialogo);
    expect($('#readerPosition').textContent).toBe('Frase 1 de 2');
    expect(toggle).not.toHaveBeenCalled();
    expect(stop).not.toHaveBeenCalled();

    dialog.fechar();
    key('ArrowRight');
    expect($('#readerPosition').textContent).toBe('Frase 2 de 2');
  });

  test('cada frase toca pelo clique ou pelo teclado', () => {
    openReader('First one. Second one.');
    // O espaço também chega ao atalho global de tocar/pausar; aqui só interessa a frase.
    vi.spyOn(screen.reader, 'alternar').mockImplementation(() => {});

    $('[data-passage="1"]').click();
    expect(screen.reader.tocar).toHaveBeenLastCalledWith(1);
    key('Enter', $('[data-passage="0"]'));
    expect(screen.reader.tocar).toHaveBeenLastCalledWith(0);
    key(' ', $('[data-passage="1"]'));
    expect(screen.reader.tocar).toHaveBeenLastCalledWith(1);

    $('#readerText').click();
    key('Enter', $('#readerText'));
    expect(screen.reader.tocar).toHaveBeenCalledTimes(3);
  });

  test('guarda idioma, velocidade, pausa, repetição e velocidades válidas da escada', () => {
    openReader('First one.');

    type('#readerLanguage', 'en-GB', 'change');
    expect(settings.get('idiomaOrigem')).toBe('en-GB');
    expect(screen.reader.idioma).toBe('en-GB');

    type('#readerSpeed', '1.1');
    expect(screen.velocidade).toBe(1.1);
    expect(settings.get('velocidadeFala')).toBe(1.1);

    $('input[name="leitorPausa"][value="2500"]').click();
    expect(screen.reader.pauseBetweenPassagesMs).toBe(2500);
    $('input[name="leitorPausa"][value="0"]').click();
    expect(screen.reader.pauseBetweenPassagesMs).toBe(0);

    $('#readerRepeat').click();
    expect(screen.reader.repeatPassage).toBe(true);

    const ladder = $('[data-ladder="2"]');
    ladder.value = 'rápido';
    ladder.dispatchEvent(new Event('change'));
    expect(screen.ladderSpeeds).toEqual([0.7, 1, 1.3]);
  });

  test('shadowing oculta o texto e o botão alterna entre mostrar e ocultar', () => {
    openReader('First one. Second one.');

    $('#leitorShadowing').click();
    expect($('#readerText').classList).toContain('reader__text--hidden');
    expect($('#btnRevealText').hidden).toBe(false);

    click('#btnRevealText');
    expect($('#btnRevealText').textContent).toBe('Ocultar texto');
    expect($('#readerText').classList).not.toContain('reader__text--hidden');

    // Ao mudar de frase o texto volta a ficar oculto.
    screen.onReaderChange({ state: READER_STATES.PLAYING, indice: 1, total: 2 });
    expect($('#btnRevealText').textContent).toBe('Mostrar texto');
  });

  test('mostra a velocidade da escada, a repetição ativa e avisa quando a voz falha', () => {
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    openReader('First one. Second one.');

    screen.onReaderChange({
      state: READER_STATES.PLAYING,
      indice: 0,
      total: 2,
      temporarySpeed: 0.7,
    });
    expect($('#readerState').textContent).toBe('Escada · 0.7×');
    expect($('#btnPlay').getAttribute('aria-label')).toBe('Pausar');

    screen.reader.setLoopAB(0, 1);
    screen.onReaderChange({ state: READER_STATES.PAUSED, indice: 0, total: 2 });
    expect($('#readerLoopStatus').textContent).toContain('Repetindo frases 1–2');

    screen.onReaderChange({ state: READER_STATES.ERROR, indice: 0, total: 2 });
    expect($('#readerState').textContent).toBe('Não foi possível reproduzir o áudio');
    expect(error).toHaveBeenCalledOnce();
  });
});

describe('Texto: cloze', () => {
  test('orienta quando a frase não serve para lacuna e trata respostas vazias ou erradas', async () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    openReader('123 456. The apple fell from the tree.');

    screen.openSentenceCloze(9);
    expect(notice).toHaveBeenLastCalledWith('Selecione uma frase válida para treinar.');
    click('#btnClozeSentence');
    expect(notice).toHaveBeenLastCalledWith(
      'Não há uma palavra adequada nesta frase para criar a lacuna.'
    );

    screen.prepareCloze('The apple fell.', 'banana');
    expect(notice).toHaveBeenLastCalledWith(
      'Não foi possível ocultar a palavra selecionada nesta frase.'
    );

    vi.spyOn(Math, 'random').mockReturnValue(0);
    screen.openSentenceCloze(1);
    screen.openSentenceCloze(1);
    expect(root.querySelectorAll('[aria-hidden="true"][data-passage]')).toHaveLength(1);

    click('#clozeCheck');
    expect($('#clozeFeedback').textContent).toBe('Digite uma resposta antes de verificar.');
    $('#clozeAnswer').value = 'pear';
    click('#clozeCheck');
    expect($('#clozeFeedback').textContent).toBe('Ainda não. Tente de novo ou revele a resposta.');
    click('#clozeReveal');
    expect($('#clozeFeedback').textContent).toBe(`Resposta: ${screen.clozeSession.answer}`);

    vi.spyOn(speaker, 'speak').mockResolvedValue(false);
    click('#clozeListen');
    await vi.waitFor(() =>
      expect(notice).toHaveBeenLastCalledWith(
        'Não foi possível reproduzir a frase neste dispositivo.'
      )
    );

    click('#clozeClose');
    expect($('#clozePractice').hidden).toBe(true);
    await screen.listenCloze();
    screen.checkCloze();
    screen.revealCloze();
    expect($('#clozeFeedback').textContent).toContain('Resposta:');
  });

  test('palavras capturadas abrem o cloze com a própria frase de origem', () => {
    openReader('An apple fell to the ground.');
    screen.palavrasCapturadas = ['apple'];
    screen.capturedContexts = ['An apple fell to the ground.'];
    screen.draw();

    $('[data-cloze="0"]').click();
    expect($('#clozeSentence').textContent).toBe('An ＿＿＿ fell to the ground.');
    screen.openCloze(5);
    $('#vocabCaptures').click();
    expect(screen.clozeSession.answer).toBe('apple');
  });
});

describe('Texto: fala interrompida', () => {
  const NOTICE = 'Não foi possível reproduzir a frase neste dispositivo.';
  const original = { synth: speaker.synth, Utterance: speaker.Utterance, vozes: speaker.vozes };
  let current;
  let spoken;
  let notice;

  /** Como no navegador: a fala só termina com `cancel()`, que dispara `onerror`. */
  beforeEach(() => {
    current = null;
    spoken = [];
    notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    speaker.synth = {
      get speaking() {
        return Boolean(current);
      },
      cancel() {
        const interrupted = current;
        current = null;
        interrupted?.onerror();
      },
      speak(utterance) {
        if (utterance.volume === 0) return;
        spoken.push(utterance.text);
        current = utterance;
      },
    };
    speaker.Utterance = class {
      constructor(text) {
        this.text = text;
      }
    };
    speaker.vozes = null;
    openReader('First one. Second one.', { traducaoAlinhada: ['Primeira.', 'Segunda.'] });
  });

  afterEach(() => {
    speaker.cancel();
    Object.assign(speaker, original);
  });

  test.each([
    ['a tradução', '[data-listen-translation="0"]'],
    ['o teste de voz', '#readerVoiceTest'],
  ])('ir para Editar silencia %s', async (_, button) => {
    click(button);
    await vi.waitFor(() => expect(current).not.toBeNull());
    click('#tabEdit');
    expect(current).toBeNull();
  });

  test.each([
    ['ir para Editar', () => click('#tabEdit')],
    ['sair da tela', () => screen.unmount()],
  ])('%s silencia a lacuna sem avisar falha', async (_, leave) => {
    click('#btnClozeSentence');
    const listening = screen.listenCloze();
    await vi.waitFor(() => expect(spoken).toEqual(['First one.']));
    leave();
    await listening;
    expect(current).toBeNull();
    expect(notice).not.toHaveBeenCalled();
  });

  test('outra fala no lugar da lacuna não é falha', async () => {
    click('#btnClozeSentence');
    const listening = screen.listenCloze();
    await vi.waitFor(() => expect(spoken).toHaveLength(1));
    click('#readerVoiceTest');
    await listening;
    expect(notice).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(spoken).toHaveLength(2));
  });

  test('uma falha real, com o exercício aberto, continua avisando', async () => {
    click('#btnClozeSentence');
    const listening = screen.listenCloze();
    await vi.waitFor(() => expect(spoken).toHaveLength(1));
    current.onerror();
    await listening;
    expect(notice).toHaveBeenCalledExactlyOnceWith(NOTICE);
  });
});

describe('Texto: diálogos', () => {
  test('lê só a fala e alterna duas vozes entre os personagens', () => {
    const main = { name: 'Voz A' };
    const second = { name: 'Voz B' };
    vi.spyOn(voices, 'choose').mockReturnValue(main);
    vi.spyOn(voices, 'list').mockReturnValue([main, second]);
    openReader('Anna: Hello there.\nBen: Hi Anna.\nAnna: How are you?');

    expect(screen.dialogo).toBe(true);
    expect(screen.prepareSegment({ texto: 'Anna: Hello there.' })).toEqual({
      texto: 'Hello there.',
      voice: main,
    });
    expect(screen.prepareSegment({ texto: 'Ben: Hi Anna.' })).toEqual({
      texto: 'Hi Anna.',
      voice: second,
    });
    expect(screen.prepareSegment({ texto: 'sem falante' })).toEqual({ texto: 'sem falante' });

    vi.mocked(voices.list).mockReturnValue([]);
    vi.mocked(voices.choose).mockReturnValue(null);
    expect(screen.prepareSegment({ texto: 'Ben: Bye.' })).toEqual({
      texto: 'Bye.',
      voice: undefined,
    });
  });
});

describe('Texto: entradas fora do esperado', () => {
  test('ignora marcação sem frase atual, tradução ausente e telas já desmontadas', () => {
    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    openReader('First one.');

    screen.reader.indice = -1;
    click('#btnMarkPassage');
    expect(screen.marcacoesTexto.size).toBe(0);

    const button = document.createElement('button');
    button.dataset.listenTranslation = '0';
    $('#readerText').append(button);
    button.click();
    expect(speak).not.toHaveBeenCalled();

    const ladder = $('[data-ladder="0"]');
    ladder.dataset.ladder = '9';
    ladder.dispatchEvent(new Event('change'));
    expect(screen.ladderSpeeds).toEqual([0.7, 1, 1.3]);

    screen.palavrasCapturadas = ['First'];
    screen.capturedContexts = ['First one.'];
    screen.openCloze(0);
    screen.closeCloze();
    expect($('#clozePractice').hidden).toBe(true);

    root.innerHTML = '';
    screen.updateTextVisibility();
    screen.setPendingChanges(true);
    expect(screen.pendingChanges).toBe(true);
  });

  test('sair sem alterações não pede confirmação', () => {
    screen = new TextScreen();
    mountScreen(screen, root);
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  });
});

describe('Texto: casos-limite', () => {
  test('texto só de pontuação, sem frases: o botão de marcar fica desligado', () => {
    openReader('...');
    expect(screen.reader.total).toBe(0);
    expect($('#btnMarkPassage').disabled).toBe(true);
  });

  test('seleção no leitor fora das frases ou só com espaços não vale como trecho', () => {
    openReader('First one. Second one.');
    const box = $('#readerText');
    const selection = window.getSelection();
    const select = (start, startOffsetValue, end, endOffsetValue) => {
      const range = document.createRange();
      range.setStart(start, startOffsetValue);
      range.setEnd(end, endOffsetValue);
      selection.removeAllRanges();
      selection.addRange(range);
    };
    select(box, 0, box, box.childNodes.length);
    expect(screen.getReaderTextSelection()).toBeNull();
    const sentence = box.querySelector('[data-passage="0"]').firstChild;
    select(sentence, 2, sentence, 2);
    expect(screen.getReaderTextSelection()).toBeNull();
  });

  test('com o foco no botão de capturar, a seleção desfeita não o desliga', () => {
    openReader('First one. Second one.');
    const button = $('#btnCaptureWord');
    button.disabled = false;
    button.focus();
    window.getSelection().removeAllRanges();
    screen.updateVocabularySelection();
    expect(button.disabled).toBe(false);
  });

  test('clique no leitor fora de uma frase não toca nada', () => {
    openReader('First one. Second one.');
    $('#readerText').click();
    expect(screen.reader.tocar).not.toHaveBeenCalled();
  });

  test('a frase atual visível não faz rolar; sem frase atual, o botão não muda', () => {
    openReader('First one. Second one.');
    const box = $('#readerText');
    Object.defineProperty(box, 'clientHeight', { configurable: true, value: 500 });
    const scroll = vi.spyOn(box, 'scrollTo');
    screen.onReaderChange({ state: READER_STATES.PLAYING, indice: 0, total: 2 });
    expect(scroll).not.toHaveBeenCalled();
    screen.marcacoesTexto = new Set([0]);
    screen.onReaderChange({ state: READER_STATES.STOPPED, indice: -1, total: 2 });
    expect($('#btnMarkPassage').getAttribute('aria-pressed')).toBe('false');
  });

  test('no editor, o leitor muda sem o botão de marcar na tela', () => {
    openReader('First one. Second one.');
    screen.changeMode('editar');
    expect($('#btnMarkPassage')).toBeNull();
    expect(() =>
      screen.onReaderChange({ state: READER_STATES.PLAYING, indice: 1, total: 2 })
    ).not.toThrow();
  });

  test('destacar de novo não marca outra vez o que já está marcado', () => {
    openReader('First one. Second one.');
    screen.palavrasCapturadas = ['First', 'Second'];
    screen.highlightVocabulary();
    screen.highlightVocabulary();
    expect([...root.querySelectorAll('#readerText mark')].map((m) => m.textContent)).toEqual([
      'First',
      'Second',
    ]);
  });

  test('estudar palavras sem texto pede o texto primeiro', () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    screen = new TextScreen();
    mountScreen(screen, root);
    click('#btnStudyWords');
    expect(notice).toHaveBeenCalledWith('Digite ou cole um texto primeiro.');
  });
});
