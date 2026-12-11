import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { TextScreen } from '../js/screens/TextScreen.js';
import { createRouter } from '../js/core/router.js';
import { setNavigator } from '../js/core/nav.js';
import { settings } from '../js/services/settings.js';
import { createPackage } from '../js/pdf/format.js';
import { toast } from '../js/ui/toast.js';
import { READER_STATES } from '../js/audio/reader.js';
import { speaker } from '../js/audio/index.js';

let root;
beforeEach(() => {
  localStorage.clear();
  settings._reset();
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
});
afterEach(() => vi.restoreAllMocks());

describe('Ler e ouvir um texto', () => {
  test('editor mostra estatísticas e não persiste o rascunho', () => {
    const screen = new TextScreen();
    mountScreen(screen, root);
    const area = root.querySelector('#textoConteudo');
    area.value = 'Olá mundo. Tudo bem?';
    area.dispatchEvent(new Event('input'));
    expect(root.querySelector('#textoEstatisticas').textContent).toContain('4 palavras · 2 frases');
    expect(localStorage.getItem('ap_rascunho_texto')).toBeNull();

    const newOne = new TextScreen();
    mountScreen(newOne, root);
    expect(root.querySelector('#textoConteudo').value).toBe('');
    screen.unmount();
    newOne.unmount();
  });

  test('não abre o modo ouvir sem texto', () => {
    const screen = new TextScreen();
    mountScreen(screen, root);
    root.querySelector('#abaEditar').click();
    root.querySelector('#abaOuvir').click();
    expect(root.querySelector('#leitorTexto')).toBeNull();
    screen.unmount();
  });

  test('material de um PDF abre direto no modo ouvir, com uma marcação por frase', () => {
    const material = createPackage({
      tipo: 'texto',
      titulo: 'Lisboa',
      idioma: 'en-US',
      texto: 'One. Two!\nThree?',
    });
    const screen = new TextScreen({ material });
    mountScreen(screen, root);
    const passages = root.querySelectorAll('[data-trecho]');
    expect([...passages].map((t) => t.textContent)).toEqual(['One.', 'Two!', 'Three?']);
    expect(root.querySelector('#leitorTexto').textContent).toBe('One. Two!\nThree?');
    expect(root.querySelector('#leitorPosicao').textContent).toBe('Frase 1 de 3');

    root.querySelector('#btnFraseProxima').click();
    expect(root.querySelector('#leitorPosicao').textContent).toBe('Frase 2 de 3');
    root.querySelector('#abaOuvir').click();
    root.querySelector('#abaEditar').click();
    expect(root.querySelector('#textoConteudo').value).toBe('One. Two!\nThree?');
    root.querySelector('#abaEditar').click();
    root.querySelector('#abaOuvir').click();
    expect(root.querySelector('#leitorTexto')).not.toBeNull();
    screen.unmount();
  });

  test('"Estudar as palavras" leva os itens do texto (sem as muito comuns) para os flashcards', () => {
    const navigate = vi.fn();
    setNavigator(navigate);
    const screen = new TextScreen();
    mountScreen(screen, root);
    const area = root.querySelector('#textoConteudo');
    area.value = 'The cat and the dog.';
    area.dispatchEvent(new Event('input'));
    root.querySelector('#btnEstudarPalavras').click();
    expect(navigate).toHaveBeenCalledWith(
      'palavras',
      expect.objectContaining({ itens: ['cat', 'dog'] })
    );
    area.value = 'Good morning. See you soon.';
    area.dispatchEvent(new Event('input'));
    root.querySelector('#btnEstudarFrases').click();
    expect(navigate).toHaveBeenLastCalledWith(
      'frases',
      expect.objectContaining({ itens: ['Good morning', 'See you soon'] })
    );
    screen.unmount();
  });

  test('abre arquivo de texto, preenche título e limpa todo o conteúdo editável', async () => {
    const screen = new TextScreen();
    mountScreen(screen, root);
    const file = new File(['A short lesson.'], 'lesson.md', { type: 'text/markdown' });
    const input = root.querySelector('#textoArquivo');
    input.dispatchEvent(new Event('change'));
    expect(root.querySelector('#textoConteudo').value).toBe('');
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new Event('change'));

    await vi.waitFor(() =>
      expect(root.querySelector('#textoConteudo').value).toBe('A short lesson.')
    );
    expect(root.querySelector('#textoTitulo').value).toBe('lesson');
    expect(root.querySelector('#textoEstatisticas').textContent).toContain('3 palavras');

    root.querySelector('#btnLimpar').click();
    expect(root.querySelector('#textoConteudo').value).toBe('');
    expect(root.querySelector('#textoTitulo').value).toBe('');
    expect(root.querySelector('#textoEstatisticas').textContent).toBe('');
    screen.unmount();
  });

  test('importa WebVTT local e extrai apenas as falas', async () => {
    const screen = new TextScreen();
    mountScreen(screen, root);
    const file = new File(
      ['WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nA useful sentence.\n'],
      'lesson.vtt',
      { type: 'text/vtt' }
    );
    const input = root.querySelector('#textoArquivo');
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new Event('change'));

    await vi.waitFor(() =>
      expect(root.querySelector('#textoConteudo').value).toBe('A useful sentence.')
    );
    expect(root.querySelector('#textoTitulo').value).toBe('lesson');
    expect(root.querySelector('#textoEstatisticas').textContent).toContain('3 palavras');
    screen.unmount();
  });

  test('conecta controles do leitor e ignora atalhos quando o foco está em um campo', () => {
    const material = createPackage({
      tipo: 'texto',
      titulo: 'Keyboard',
      idioma: 'en-US',
      texto: 'First sentence. Second sentence.',
    });
    const screen = new TextScreen({ material });
    mountScreen(screen, root);
    const actions = ['alternar', 'reiniciar', 'anterior', 'proximo', 'parar', 'tocar'].map((name) =>
      vi.spyOn(screen.reader, name).mockImplementation(() => {})
    );

    root.querySelector('#leitorTexto').click();
    root.querySelector('#btnTocar').click();
    root.querySelector('#btnInicio').click();
    root.querySelector('#btnFraseAnterior').click();
    root.querySelector('#btnFraseProxima').click();
    root.querySelector('#btnParar').click();
    root.querySelector('[data-trecho="1"]').click();
    expect(actions.map((action) => action.mock.calls.length)).toEqual([1, 1, 1, 1, 1, 1]);

    const key = (key, target = document, options = {}) =>
      target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...options }));
    key('ArrowRight');
    key('ArrowLeft');
    key(' ');
    key('Escape');
    key('ArrowRight', root.querySelector('#leitorIdioma'));
    key('ArrowRight', root.querySelector('#btnTocar'));
    key('ArrowRight', document, { altKey: true });

    expect(actions.map((action) => action.mock.calls.length)).toEqual([2, 1, 2, 2, 2, 1]);
    screen.unmount();
  });

  test('modo shadowing oculta e revela o texto e volta a ocultar na frase seguinte', () => {
    const screen = new TextScreen();
    screen.texto = 'First sentence. Second sentence.';
    screen.modo = 'ouvir';
    mountScreen(screen, root);

    const shadowingToggle = root.querySelector('#leitorShadowing');
    const revealButton = root.querySelector('#btnRevelarTexto');
    const text = root.querySelector('#leitorTexto');
    expect(revealButton.hidden).toBe(true);

    shadowingToggle.checked = true;
    shadowingToggle.dispatchEvent(new Event('change'));
    expect(screen.reader.shadowingPause).toBe(true);
    expect(text.classList.contains('leitor__texto--oculto')).toBe(true);
    expect(revealButton.hidden).toBe(false);

    revealButton.click();
    expect(text.classList.contains('leitor__texto--oculto')).toBe(false);
    expect(revealButton.textContent).toBe('Ocultar texto');

    root.querySelector('#leitorTexto').scrollTo = vi.fn();
    screen.onReaderChange({ state: READER_STATES.PLAYING, indice: 1, total: 2 });
    expect(text.classList.contains('leitor__texto--oculto')).toBe(true);
    expect(revealButton.textContent).toBe('Mostrar texto');
    screen.unmount();
  });

  test('valida exportação vazia, material sem palavras/frases e conclusão do leitor', () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const success = vi.spyOn(toast, 'sucesso').mockImplementation(() => {});
    const navigate = vi.fn();
    setNavigator(navigate);
    const screen = new TextScreen();
    mountScreen(screen, root);

    root.querySelector('#btnExportarTexto').click();
    root.querySelector('#btnExportarMp3').click();
    root.querySelector('#btnKit').click();
    expect(notice).toHaveBeenCalledTimes(3);

    const area = root.querySelector('#textoConteudo');
    area.value = 'the and';
    area.dispatchEvent(new Event('input'));
    root.querySelector('#btnEstudarPalavras').click();
    area.value = '... !!!';
    area.dispatchEvent(new Event('input'));
    root.querySelector('#btnEstudarFrases').click();
    expect(notice).toHaveBeenCalledWith('Nenhuma palavra encontrada no texto.');
    expect(notice).toHaveBeenCalledWith('Nenhuma frase encontrada no texto.');

    screen.texto = 'A reading lesson.';
    screen.modo = 'ouvir';
    screen.material = createPackage({
      tipo: 'texto',
      titulo: 'Review',
      idioma: 'en-US',
      texto: 'A reading lesson.',
      revisao: { etapa: 0, intervaloDias: 1, revisarEm: '2026-11-23' },
    });
    screen.onReadingFinish();
    screen.onReadingFinish();
    expect(success).toHaveBeenCalledOnce();
    expect(screen.material.revisao.etapa).toBe(1);
    screen.unmount();
  });

  test('captura apenas texto dentro de uma frase e não duplica expressões', async () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'Hello! Second sentence.',
    });
    const screen = new TextScreen({ material });
    mountScreen(screen, root);
    const spans = root.querySelectorAll('.leitor__trecho');
    const selection = window.getSelection();

    vi.spyOn(window, 'getSelection').mockReturnValue(null);
    screen.updateVocabularySelection();
    screen.captureSelectedWord();
    expect(root.querySelector('#btnCapturarPalavra').disabled).toBe(true);
    window.getSelection.mockRestore();

    selection.removeAllRanges();
    document.dispatchEvent(new Event('selectionchange'));
    expect(root.querySelector('#btnCapturarPalavra').disabled).toBe(true);

    selection.removeAllRanges();
    const textOutsideReader = root.querySelector('.criar__titulo').firstChild;
    const outsideRange = document.createRange();
    outsideRange.setStart(textOutsideReader, 0);
    outsideRange.setEnd(textOutsideReader, textOutsideReader.textContent.length);
    selection.addRange(outsideRange);
    document.dispatchEvent(new Event('selectionchange'));
    expect(root.querySelector('#btnCapturarPalavra').disabled).toBe(true);

    selection.removeAllRanges();
    const punctuationRange = document.createRange();
    punctuationRange.setStart(spans[0].firstChild, spans[0].textContent.length - 1);
    punctuationRange.setEnd(spans[0].firstChild, spans[0].textContent.length);
    selection.addRange(punctuationRange);
    document.dispatchEvent(new Event('selectionchange'));
    expect(root.querySelector('#btnCapturarPalavra').disabled).toBe(true);

    selection.removeAllRanges();
    const betweenSentencesRange = document.createRange();
    betweenSentencesRange.setStart(spans[0].firstChild, 0);
    betweenSentencesRange.setEnd(spans[1].firstChild, spans[1].textContent.length);
    selection.addRange(betweenSentencesRange);
    document.dispatchEvent(new Event('selectionchange'));
    expect(root.querySelector('#btnCapturarPalavra').disabled).toBe(true);

    selection.removeAllRanges();
    const elementRange = document.createRange();
    elementRange.setStart(spans[0], 0);
    elementRange.setEnd(spans[0], 1);
    selection.addRange(elementRange);
    document.dispatchEvent(new Event('selectionchange'));
    expect(root.querySelector('#btnCapturarPalavra').disabled).toBe(false);
    root.querySelector('#btnCapturarPalavra').click();
    expect(screen.palavrasCapturadas).toEqual(['Hello!']);

    selection.removeAllRanges();
    const highlightedTerm = spans[0].querySelector('mark').firstChild;
    const repeatedRange = document.createRange();
    repeatedRange.setStart(highlightedTerm, 0);
    repeatedRange.setEnd(highlightedTerm, highlightedTerm.textContent.length);
    selection.addRange(repeatedRange);
    document.dispatchEvent(new Event('selectionchange'));
    root.querySelector('#btnCapturarPalavra').click();
    expect(screen.palavrasCapturadas).toEqual(['Hello!']);
    expect(root.querySelector('#vocabCapturaStatus').textContent).toContain('já foi capturada');

    const links = [...root.querySelectorAll('.captura-vocabulario__item a')];
    expect(links.map((link) => link.textContent.trim())).toEqual(['Dicionário', 'YouGlish']);
    expect(
      links.every((link) => link.target === '_blank' && link.rel === 'noopener noreferrer')
    ).toBe(true);

    const speak = vi.spyOn(speaker, 'speak').mockResolvedValue(true);
    root.querySelector('[data-cloze="0"]').click();
    expect(root.querySelector('#clozePratica').hidden).toBe(false);
    expect(root.querySelector('#clozeFrase').textContent).toBe('＿＿＿');
    expect(document.activeElement).toBe(root.querySelector('#clozeResposta'));
    root.querySelector('#clozeOuvir').click();
    await vi.waitFor(() => expect(speak).toHaveBeenCalledWith('Hello!', { idioma: 'en-US' }));
    root.querySelector('#clozeResposta').value = 'hello!';
    root.querySelector('#clozeVerificar').click();
    expect(root.querySelector('#clozeFeedback').textContent).toBe('Correto!');
    root.querySelector('#clozeRevelar').click();
    expect(root.querySelector('#clozeFeedback').textContent).toBe('Resposta: Hello!');

    screen.changeMode('editar');
    screen.changeMode('ouvir');
    expect(root.querySelector('#btnEstudarCapturadas').hidden).toBe(false);
    screen.unmount();
  });

  test('atualiza os estados, o progresso e os erros do leitor', () => {
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'First sentence. Second sentence.',
    });
    const screen = new TextScreen({ material });
    mountScreen(screen, root);
    root.querySelector('#leitorTexto').scrollTo = vi.fn();

    screen.onReaderChange({ state: READER_STATES.PLAYING, indice: 1, total: 2 });
    expect(root.querySelector('#btnTocar').getAttribute('aria-label')).toBe('Pausar');
    expect(root.querySelector('#leitorBarra').style.width).toBe('50%');
    expect(root.querySelector('#leitorPosicao').textContent).toBe('Frase 2 de 2');

    screen.onReaderChange({ state: READER_STATES.PAUSED, indice: 0, total: 2 });
    expect(root.querySelector('#leitorEstado').textContent).toBe('Pausado');
    screen.onReaderChange({ state: READER_STATES.FINISHED, indice: 1, total: 2 });
    expect(root.querySelector('#leitorBarra').style.width).toBe('100%');
    screen.onReaderChange({ state: READER_STATES.ERROR, indice: 0, total: 0 });
    expect(root.querySelector('#leitorBarra').style.width).toBe('0px');
    expect(error).toHaveBeenCalledOnce();
    screen.onReaderChange({ state: READER_STATES.STOPPED, indice: 0, total: 0 });
    expect(
      root.querySelector('[data-trecho="0"]').classList.contains('leitor__trecho--atual')
    ).toBe(false);
    screen.unmount();
  });

  test('mostra atribuição e guarda a tradução de um material reaberto', () => {
    const material = createPackage({
      tipo: 'texto',
      titulo: 'Artigo',
      idioma: 'en-US',
      texto: 'A short article.',
      traducao: 'Um artigo curto.',
      fonte: {
        nome: 'Fonte',
        titulo: 'Artigo original',
        url: 'https://example.com/article',
        licenca: 'CC BY-SA',
      },
    });
    const screen = new TextScreen({ material });
    mountScreen(screen, root);

    expect(root.querySelector('.cartao__nota a').href).toBe('https://example.com/article');
    expect(screen.savedTranslation).toEqual({
      texto: 'A short article.',
      traducao: 'Um artigo curto.',
    });
    screen.unmount();
  });

  test('abre as opções de MP3 e kit quando existe texto para exportar', () => {
    const screen = new TextScreen();
    mountScreen(screen, root);
    const area = root.querySelector('#textoConteudo');
    area.value = 'A sentence to read.';
    area.dispatchEvent(new Event('input'));

    root.querySelector('#btnExportarMp3').click();
    expect(document.querySelector('dialog #mp3Gerar')).not.toBeNull();
    document.querySelector('dialog').remove();

    root.querySelector('#btnKit').click();
    expect(document.querySelector('dialog #mp3Gerar').textContent).toContain('Gerar kit');
    screen.unmount();
  });
});

describe('roteador', () => {
  test('monta a rota e passa parâmetros sem solicitar confirmação para sair', async () => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {}); // não implementado no jsdom
    location.hash = '';
    const built = [];
    const createScreen = (name) => (params) => ({
      build: (r) => {
        built.push([name, params]);
        r.textContent = name;
      },
    });
    const router = createRouter({
      root,
      routes: { '': createScreen('menu'), texto: createScreen('texto') },
    });
    await router.iniciar();
    expect(root.textContent).toBe('menu');

    router.navigate('texto', { x: 1 });
    await vi.waitFor(() => expect(root.textContent).toBe('texto'));
    expect(built.at(-1)).toEqual(['texto', { x: 1 }]);

    router.navigate('');
    await vi.waitFor(() => expect(root.textContent).toBe('menu'));
    expect(router.currentRoute).toBe('');
  });

  test('usa a rota inicial para hashes desconhecidos e desmonta ao navegar para a mesma rota', async () => {
    location.hash = '#/unknown?param=1';
    const unmount = vi.fn();
    const built = [];
    root.scrollIntoView = vi.fn();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const router = createRouter({
      root,
      routes: {
        '': () => ({
          build: () => built.push('menu'),
          unmount,
        }),
      },
    });

    await router.iniciar();
    expect(router.currentRoute).toBe('');
    expect(built).toEqual(['menu']);
    expect(root.scrollIntoView).toHaveBeenCalledOnce();

    location.hash = '#/';
    router.navigate('');
    expect(unmount).toHaveBeenCalledOnce();
    expect(built).toEqual(['menu', 'menu']);
  });

  test.each(['constructor', 'toString', '__proto__', 'hasOwnProperty'])(
    'endereço #/%s (nome do protótipo) abre a rota inicial, sem quebrar',
    async (name) => {
      location.hash = `#/${name}`;
      const built = [];
      root.scrollIntoView = vi.fn();
      vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
      const router = createRouter({
        root,
        routes: { '': () => ({ build: () => built.push('menu') }) },
      });
      await router.iniciar();
      expect(router.currentRoute).toBe('');
      expect(built).toEqual(['menu']);
    }
  );
});
