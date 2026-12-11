/**
 * Tela de texto: editor com tradução alinhada, controles do leitor, repetição
 * A–B, marcações, shadowing, cloze e diálogos. Complementa screens.test.js.
 */
import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

import { TextScreen } from '../js/screens/TextScreen.js';
import { READER_STATES } from '../js/audio/reader.js';
import { settings } from '../js/services/settings.js';
import { createPackage } from '../js/pdf/format.js';
import { speaker, voices } from '../js/audio/index.js';
import { setNavigator } from '../js/core/nav.js';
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
  const input = $('#textoArquivo');
  const file = new File([content], name, { type: 'text/plain' });
  Object.defineProperty(input, 'files', { configurable: true, value: [file] });
  input.dispatchEvent(new Event('change'));
}

describe('Texto: editor', () => {
  test('confere a tradução alinhada linha a linha e leva os pares ao leitor', () => {
    screen = new TextScreen();
    mountScreen(screen, root);
    type('#textoConteudo', 'Good morning. See you later.');
    expect($('#textoTraducaoStatus').textContent).toContain('Opcional');

    type('#textoTraducaoAlinhada', 'Bom dia.');
    expect($('#textoTraducaoStatus').textContent).toBe(
      'Informe exatamente 2 linhas não vazias, uma por frase do texto.'
    );
    expect(screen.alignedTranslations).toEqual([]);

    type('#textoTraducaoAlinhada', 'Bom dia.\nAté mais.');
    expect($('#textoTraducaoStatus').textContent).toBe('2 traduções alinhadas ao texto.');
    expect(screen.alignedTranslations).toEqual(['Bom dia.', 'Até mais.']);

    type('#textoIdiomaDestino', 'es-ES', 'change');
    expect(settings.get('idiomaDestino')).toBe('es-ES');

    click('#btnIrOuvir');
    expect($('#leitorTexto')).not.toBeNull();
    expect(root.querySelectorAll('[data-traducao-trecho]')).toHaveLength(2);
    type('#leitorIdiomaDestino', 'fr-FR', 'change');
    expect(screen.idiomaDestino).toBe('fr-FR');
    expect($('#avisoAlteracoesTexto').hidden).toBe(false);
  });

  test('abre um texto usando o nome do arquivo como título e recusa legendas sem tempo', async () => {
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    screen = new TextScreen();
    mountScreen(screen, root);

    chooseFile('Viagem a Lisboa.txt', 'We took the tram.');
    await vi.waitFor(() => expect($('#textoConteudo').value).toBe('We took the tram.'));
    expect($('#textoTitulo').value).toBe('Viagem a Lisboa');

    chooseFile('quebrada.srt', 'sem tempo nenhum');
    await vi.waitFor(() => expect(error).toHaveBeenCalledOnce());
    expect($('#textoConteudo').value).toBe('We took the tram.');
  });
});

describe('Texto: controles do leitor', () => {
  test('marca e desmarca a frase atual para o PDF', () => {
    openReader('First one. Second one. Third one.');
    click('#btnFraseProxima');
    expect($('#leitorPosicao').textContent).toBe('Frase 2 de 3');

    click('#btnMarcarTrecho');
    expect($('[data-trecho="1"]').classList).toContain('leitor__trecho--revisar');
    expect($('#btnMarcarTrecho').textContent).toBe('Remover marcação para revisar');
    expect($('#marcacaoTrechoStatus').textContent).toBe(
      '1 frase(s) marcada(s) para destacar no PDF.'
    );

    click('#btnMarcarTrecho');
    expect($('[data-trecho="1"]').getAttribute('aria-label')).toBe('Ouvir frase 2: Second one.');
    expect($('#marcacaoTrechoStatus').textContent).toBe(
      'Marque a frase atual para destacá-la no PDF.'
    );

    click('#btnFraseAnterior');
    click('#btnInicio');
    click('#btnParar');
    expect($('#leitorEstado').textContent).toBe('Pronto para ouvir');
  });

  test('frases já marcadas aparecem destacadas ao abrir o leitor', () => {
    openReader('First one. Second one.', { marcacoesTexto: [0] });

    expect($('[data-trecho="0"]').getAttribute('aria-label')).toContain('marcada para revisar');
    expect($('#btnMarcarTrecho').textContent.trim()).toBe('Remover marcação para revisar');
    expect($('#marcacaoTrechoStatus').textContent.trim()).toBe(
      '1 frase(s) marcada(s) para destacar no PDF.'
    );
  });

  test('repetição A–B exige A antes de B e pode ser desligada pelo botão ou pelo Esc', () => {
    openReader('First one. Second one. Third one.');
    const status = () => $('#leitorLoopStatus').textContent;

    click('#btnLoopB');
    expect(status()).toContain('Marque A antes de B');
    // Sem seleção o botão fica desabilitado; um clique forçado também não ativa a repetição.
    expect($('#btnLoopSelecao').disabled).toBe(true);
    $('#btnLoopSelecao').disabled = false;
    click('#btnLoopSelecao');
    expect(status()).toContain('Selecione um trecho dentro do texto');

    click('#btnLoopA');
    expect(status()).toBe('Início A marcado na frase 1.');
    click('#btnFraseProxima');
    click('#btnLoopB');
    expect(status()).toContain('Repetindo frases 1–2');
    expect($('#btnLimparLoop').disabled).toBe(false);
    expect(screen.reader.tocar).toHaveBeenCalledWith(0);

    click('#btnLimparLoop');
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
    expect($('#leitorPosicao').textContent).toBe('Frase 2 de 3');
    key('ArrowLeft');
    expect($('#leitorPosicao').textContent).toBe('Frase 1 de 3');
    key(' ');
    expect(toggle).toHaveBeenCalledOnce();

    key('ArrowRight', $('#btnTocar'));
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true })
    );
    key('x');
    expect($('#leitorPosicao').textContent).toBe('Frase 1 de 3');

    click('#btnTocar');
    expect(toggle).toHaveBeenCalledTimes(2);
  });

  test('cada frase toca pelo clique ou pelo teclado', () => {
    openReader('First one. Second one.');
    // O espaço também chega ao atalho global de tocar/pausar; aqui só interessa a frase.
    vi.spyOn(screen.reader, 'alternar').mockImplementation(() => {});

    $('[data-trecho="1"]').click();
    expect(screen.reader.tocar).toHaveBeenLastCalledWith(1);
    key('Enter', $('[data-trecho="0"]'));
    expect(screen.reader.tocar).toHaveBeenLastCalledWith(0);
    key(' ', $('[data-trecho="1"]'));
    expect(screen.reader.tocar).toHaveBeenLastCalledWith(1);

    $('#leitorTexto').click();
    key('Enter', $('#leitorTexto'));
    expect(screen.reader.tocar).toHaveBeenCalledTimes(3);
  });

  test('guarda idioma, velocidade, pausa, repetição e velocidades válidas da escada', () => {
    openReader('First one.');

    type('#leitorIdioma', 'en-GB', 'change');
    expect(settings.get('idiomaOrigem')).toBe('en-GB');
    expect(screen.reader.idioma).toBe('en-GB');

    type('#leitorVelocidade', '1.1');
    expect(screen.velocidade).toBe(1.1);
    expect(settings.get('velocidadeFala')).toBe(1.1);

    $('input[name="leitorPausa"][value="2500"]').click();
    expect(screen.reader.pauseBetweenPassagesMs).toBe(2500);
    $('input[name="leitorPausa"][value="0"]').click();
    expect(screen.reader.pauseBetweenPassagesMs).toBe(0);

    $('#leitorRepetir').click();
    expect(screen.reader.repeatPassage).toBe(true);

    const ladder = $('[data-escada="2"]');
    ladder.value = 'rápido';
    ladder.dispatchEvent(new Event('change'));
    expect(screen.ladderSpeeds).toEqual([0.7, 1, 1.3]);
  });

  test('shadowing oculta o texto e o botão alterna entre mostrar e ocultar', () => {
    openReader('First one. Second one.');

    $('#leitorShadowing').click();
    expect($('#leitorTexto').classList).toContain('leitor__texto--oculto');
    expect($('#btnRevelarTexto').hidden).toBe(false);

    click('#btnRevelarTexto');
    expect($('#btnRevelarTexto').textContent).toBe('Ocultar texto');
    expect($('#leitorTexto').classList).not.toContain('leitor__texto--oculto');

    // Ao mudar de frase o texto volta a ficar oculto.
    screen.onReaderChange({ state: READER_STATES.PLAYING, indice: 1, total: 2 });
    expect($('#btnRevelarTexto').textContent).toBe('Mostrar texto');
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
    expect($('#leitorEstado').textContent).toBe('Escada · 0.7×');
    expect($('#btnTocar').getAttribute('aria-label')).toBe('Pausar');

    screen.reader.setLoopAB(0, 1);
    screen.onReaderChange({ state: READER_STATES.PAUSED, indice: 0, total: 2 });
    expect($('#leitorLoopStatus').textContent).toContain('Repetindo frases 1–2');

    screen.onReaderChange({ state: READER_STATES.ERROR, indice: 0, total: 2 });
    expect($('#leitorEstado').textContent).toBe('Não foi possível reproduzir o áudio');
    expect(error).toHaveBeenCalledOnce();
  });
});

describe('Texto: cloze', () => {
  test('orienta quando a frase não serve para lacuna e trata respostas vazias ou erradas', async () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    openReader('123 456. The apple fell from the tree.');

    screen.openSentenceCloze(9);
    expect(notice).toHaveBeenLastCalledWith('Selecione uma frase válida para treinar.');
    click('#btnClozeFrase');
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
    expect(root.querySelectorAll('[aria-hidden="true"][data-trecho]')).toHaveLength(1);

    click('#clozeVerificar');
    expect($('#clozeFeedback').textContent).toBe('Digite uma resposta antes de verificar.');
    $('#clozeResposta').value = 'pear';
    click('#clozeVerificar');
    expect($('#clozeFeedback').textContent).toBe('Ainda não. Tente de novo ou revele a resposta.');
    click('#clozeRevelar');
    expect($('#clozeFeedback').textContent).toBe(`Resposta: ${screen.clozeSession.answer}`);

    vi.spyOn(speaker, 'speak').mockResolvedValue(false);
    click('#clozeOuvir');
    await vi.waitFor(() =>
      expect(notice).toHaveBeenLastCalledWith(
        'Não foi possível reproduzir a frase neste dispositivo.'
      )
    );

    click('#clozeFechar');
    expect($('#clozePratica').hidden).toBe(true);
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
    expect($('#clozeFrase').textContent).toBe('An ＿＿＿ fell to the ground.');
    screen.openCloze(5);
    $('#vocabCapturas').click();
    expect(screen.clozeSession.answer).toBe('apple');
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
    click('#btnMarcarTrecho');
    expect(screen.marcacoesTexto.size).toBe(0);

    const button = document.createElement('button');
    button.dataset.ouvirTraducao = '0';
    $('#leitorTexto').append(button);
    button.click();
    expect(speak).not.toHaveBeenCalled();

    const ladder = $('[data-escada="0"]');
    ladder.dataset.escada = '9';
    ladder.dispatchEvent(new Event('change'));
    expect(screen.ladderSpeeds).toEqual([0.7, 1, 1.3]);

    screen.palavrasCapturadas = ['First'];
    screen.capturedContexts = ['First one.'];
    screen.openCloze(0);
    screen.closeCloze();
    expect($('#clozePratica').hidden).toBe(true);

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
  test('o título digitado não muda ao abrir um arquivo', async () => {
    screen = new TextScreen();
    mountScreen(screen, root);
    type('#textoTitulo', 'Meu título');
    chooseFile('outro.txt', 'Hello there.');
    await vi.waitFor(() => expect($('#textoConteudo').value).toBe('Hello there.'));
    expect($('#textoTitulo').value).toBe('Meu título');
  });

  test('texto só de pontuação, sem frases: o botão de marcar fica desligado', () => {
    openReader('...');
    expect(screen.reader.total).toBe(0);
    expect($('#btnMarcarTrecho').disabled).toBe(true);
  });

  test('seleção no leitor fora das frases ou só com espaços não vale como trecho', () => {
    openReader('First one. Second one.');
    const box = $('#leitorTexto');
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
    const sentence = box.querySelector('[data-trecho="0"]').firstChild;
    select(sentence, 2, sentence, 2);
    expect(screen.getReaderTextSelection()).toBeNull();
  });

  test('com o foco no botão de capturar, a seleção desfeita não o desliga', () => {
    openReader('First one. Second one.');
    const button = $('#btnCapturarPalavra');
    button.disabled = false;
    button.focus();
    window.getSelection().removeAllRanges();
    screen.updateVocabularySelection();
    expect(button.disabled).toBe(false);
  });

  test('clique no leitor fora de uma frase não toca nada', () => {
    openReader('First one. Second one.');
    $('#leitorTexto').click();
    expect(screen.reader.tocar).not.toHaveBeenCalled();
  });

  test('a frase atual visível não faz rolar; sem frase atual, o botão não muda', () => {
    openReader('First one. Second one.');
    const box = $('#leitorTexto');
    Object.defineProperty(box, 'clientHeight', { configurable: true, value: 500 });
    const scroll = vi.spyOn(box, 'scrollTo');
    screen.onReaderChange({ state: READER_STATES.PLAYING, indice: 0, total: 2 });
    expect(scroll).not.toHaveBeenCalled();
    screen.marcacoesTexto = new Set([0]);
    screen.onReaderChange({ state: READER_STATES.STOPPED, indice: -1, total: 2 });
    expect($('#btnMarcarTrecho').getAttribute('aria-pressed')).toBe('false');
  });

  test('no editor, o leitor muda sem o botão de marcar na tela', () => {
    openReader('First one. Second one.');
    screen.changeMode('editar');
    expect($('#btnMarcarTrecho')).toBeNull();
    expect(() =>
      screen.onReaderChange({ state: READER_STATES.PLAYING, indice: 1, total: 2 })
    ).not.toThrow();
  });

  test('destacar de novo não marca outra vez o que já está marcado', () => {
    openReader('First one. Second one.');
    screen.palavrasCapturadas = ['First', 'Second'];
    screen.highlightVocabulary();
    screen.highlightVocabulary();
    expect([...root.querySelectorAll('#leitorTexto mark')].map((m) => m.textContent)).toEqual([
      'First',
      'Second',
    ]);
  });

  test('estudar palavras sem texto pede o texto primeiro', () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    screen = new TextScreen();
    mountScreen(screen, root);
    click('#btnEstudarPalavras');
    expect(notice).toHaveBeenCalledWith('Digite ou cole um texto primeiro.');
  });
});
