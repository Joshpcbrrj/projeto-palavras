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

let raiz;
let tela;

beforeEach(() => {
  settings._resetar();
  // O jsdom não implementa rolagem; o leitor rola até a frase atual.
  Element.prototype.scrollTo ??= () => {};
  setNavigator(vi.fn());
  document.body.innerHTML = '<main id="app"></main>';
  raiz = document.getElementById('app');
});

afterEach(() => {
  tela?.desmontar?.();
  tela = null;
  window.getSelection().removeAllRanges();
  vi.restoreAllMocks();
});

const $ = (seletor) => raiz.querySelector(seletor);
const clicar = (seletor) => $(seletor).click();
const digitar = (seletor, valor, evento = 'input') => {
  const campo = $(seletor);
  campo.value = valor;
  campo.dispatchEvent(new Event(evento, { bubbles: true }));
};
const tecla = (key, alvo = document.body) =>
  alvo.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

function abrirLeitor(texto, extras = {}) {
  const material = createPackage({
    tipo: 'texto',
    idioma: 'en-US',
    texto,
    revisao: null,
    ...extras,
  });
  tela = new TextScreen({ material });
  mountScreen(tela, raiz);
  // Sem voz no jsdom: o leitor não toca de verdade; os testes observam o que foi pedido.
  vi.spyOn(tela.leitor, 'tocar').mockResolvedValue();
  return material;
}

function escolherArquivo(nome, conteudo) {
  const input = $('#textoArquivo');
  const arquivo = new File([conteudo], nome, { type: 'text/plain' });
  Object.defineProperty(input, 'files', { configurable: true, value: [arquivo] });
  input.dispatchEvent(new Event('change'));
}

describe('Texto: editor', () => {
  test('confere a tradução alinhada linha a linha e leva os pares ao leitor', () => {
    tela = new TextScreen();
    mountScreen(tela, raiz);
    digitar('#textoConteudo', 'Good morning. See you later.');
    expect($('#textoTraducaoStatus').textContent).toContain('Opcional');

    digitar('#textoTraducaoAlinhada', 'Bom dia.');
    expect($('#textoTraducaoStatus').textContent).toBe(
      'Informe exatamente 2 linhas não vazias, uma por frase do texto.'
    );
    expect(tela.traducoesAlinhadas).toEqual([]);

    digitar('#textoTraducaoAlinhada', 'Bom dia.\nAté mais.');
    expect($('#textoTraducaoStatus').textContent).toBe('2 traduções alinhadas ao texto.');
    expect(tela.traducoesAlinhadas).toEqual(['Bom dia.', 'Até mais.']);

    digitar('#textoIdiomaDestino', 'es-ES', 'change');
    expect(settings.get('idiomaDestino')).toBe('es-ES');

    clicar('#btnIrOuvir');
    expect($('#leitorTexto')).not.toBeNull();
    expect(raiz.querySelectorAll('[data-traducao-trecho]')).toHaveLength(2);
    digitar('#leitorIdiomaDestino', 'fr-FR', 'change');
    expect(tela.idiomaDestino).toBe('fr-FR');
    expect($('#avisoAlteracoesTexto').hidden).toBe(false);
  });

  test('abre um texto usando o nome do arquivo como título e recusa legendas sem tempo', async () => {
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    tela = new TextScreen();
    mountScreen(tela, raiz);

    escolherArquivo('Viagem a Lisboa.txt', 'We took the tram.');
    await vi.waitFor(() => expect($('#textoConteudo').value).toBe('We took the tram.'));
    expect($('#textoTitulo').value).toBe('Viagem a Lisboa');

    escolherArquivo('quebrada.srt', 'sem tempo nenhum');
    await vi.waitFor(() => expect(erro).toHaveBeenCalledOnce());
    expect($('#textoConteudo').value).toBe('We took the tram.');
  });
});

describe('Texto: controles do leitor', () => {
  test('marca e desmarca a frase atual para o PDF', () => {
    abrirLeitor('First one. Second one. Third one.');
    clicar('#btnFraseProxima');
    expect($('#leitorPosicao').textContent).toBe('Frase 2 de 3');

    clicar('#btnMarcarTrecho');
    expect($('[data-trecho="1"]').classList).toContain('leitor__trecho--revisar');
    expect($('#btnMarcarTrecho').textContent).toBe('Remover marcação para revisar');
    expect($('#marcacaoTrechoStatus').textContent).toBe(
      '1 frase(s) marcada(s) para destacar no PDF.'
    );

    clicar('#btnMarcarTrecho');
    expect($('[data-trecho="1"]').getAttribute('aria-label')).toBe('Ouvir frase 2: Second one.');
    expect($('#marcacaoTrechoStatus').textContent).toBe(
      'Marque a frase atual para destacá-la no PDF.'
    );

    clicar('#btnFraseAnterior');
    clicar('#btnInicio');
    clicar('#btnParar');
    expect($('#leitorEstado').textContent).toBe('Pronto para ouvir');
  });

  test('frases já marcadas aparecem destacadas ao abrir o leitor', () => {
    abrirLeitor('First one. Second one.', { marcacoesTexto: [0] });

    expect($('[data-trecho="0"]').getAttribute('aria-label')).toContain('marcada para revisar');
    expect($('#btnMarcarTrecho').textContent.trim()).toBe('Remover marcação para revisar');
    expect($('#marcacaoTrechoStatus').textContent.trim()).toBe(
      '1 frase(s) marcada(s) para destacar no PDF.'
    );
  });

  test('repetição A–B exige A antes de B e pode ser desligada pelo botão ou pelo Esc', () => {
    abrirLeitor('First one. Second one. Third one.');
    const status = () => $('#leitorLoopStatus').textContent;

    clicar('#btnLoopB');
    expect(status()).toContain('Marque A antes de B');
    // Sem seleção o botão fica desabilitado; um clique forçado também não ativa a repetição.
    expect($('#btnLoopSelecao').disabled).toBe(true);
    $('#btnLoopSelecao').disabled = false;
    clicar('#btnLoopSelecao');
    expect(status()).toContain('Selecione um trecho dentro do texto');

    clicar('#btnLoopA');
    expect(status()).toBe('Início A marcado na frase 1.');
    clicar('#btnFraseProxima');
    clicar('#btnLoopB');
    expect(status()).toContain('Repetindo frases 1–2');
    expect($('#btnLimparLoop').disabled).toBe(false);
    expect(tela.leitor.tocar).toHaveBeenCalledWith(0);

    clicar('#btnLimparLoop');
    expect(status()).toBe('Repetição A–B desativada.');
    expect(tela.leitor.loopAB).toBeNull();

    clicar('#btnLoopA');
    clicar('#btnLoopB');
    tecla('Escape');
    expect(status()).toBe('Repetição A–B desativada.');
    const parar = vi.spyOn(tela.leitor, 'parar');
    tecla('Escape');
    expect(parar).toHaveBeenCalled();
  });

  test('atalhos de teclado navegam, mas não quando o foco está num botão ou com Ctrl', () => {
    abrirLeitor('First one. Second one. Third one.');
    const alternar = vi.spyOn(tela.leitor, 'alternar').mockImplementation(() => {});

    tecla('ArrowRight');
    expect($('#leitorPosicao').textContent).toBe('Frase 2 de 3');
    tecla('ArrowLeft');
    expect($('#leitorPosicao').textContent).toBe('Frase 1 de 3');
    tecla(' ');
    expect(alternar).toHaveBeenCalledOnce();

    tecla('ArrowRight', $('#btnTocar'));
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true })
    );
    tecla('x');
    expect($('#leitorPosicao').textContent).toBe('Frase 1 de 3');

    clicar('#btnTocar');
    expect(alternar).toHaveBeenCalledTimes(2);
  });

  test('cada frase toca pelo clique ou pelo teclado', () => {
    abrirLeitor('First one. Second one.');
    // O espaço também chega ao atalho global de tocar/pausar; aqui só interessa a frase.
    vi.spyOn(tela.leitor, 'alternar').mockImplementation(() => {});

    $('[data-trecho="1"]').click();
    expect(tela.leitor.tocar).toHaveBeenLastCalledWith(1);
    tecla('Enter', $('[data-trecho="0"]'));
    expect(tela.leitor.tocar).toHaveBeenLastCalledWith(0);
    tecla(' ', $('[data-trecho="1"]'));
    expect(tela.leitor.tocar).toHaveBeenLastCalledWith(1);

    $('#leitorTexto').click();
    tecla('Enter', $('#leitorTexto'));
    expect(tela.leitor.tocar).toHaveBeenCalledTimes(3);
  });

  test('guarda idioma, velocidade, pausa, repetição e velocidades válidas da escada', () => {
    abrirLeitor('First one.');

    digitar('#leitorIdioma', 'en-GB', 'change');
    expect(settings.get('idiomaOrigem')).toBe('en-GB');
    expect(tela.leitor.idioma).toBe('en-GB');

    digitar('#leitorVelocidade', '1.1');
    expect(tela.velocidade).toBe(1.1);
    expect(settings.get('velocidadeFala')).toBe(1.1);

    $('input[name="leitorPausa"][value="2500"]').click();
    expect(tela.leitor.pausaEntreTrechosMs).toBe(2500);
    $('input[name="leitorPausa"][value="0"]').click();
    expect(tela.leitor.pausaEntreTrechosMs).toBe(0);

    $('#leitorRepetir').click();
    expect(tela.leitor.repetirTrecho).toBe(true);

    const escada = $('[data-escada="2"]');
    escada.value = 'rápido';
    escada.dispatchEvent(new Event('change'));
    expect(tela.velocidadesEscada).toEqual([0.7, 1, 1.3]);
  });

  test('shadowing oculta o texto e o botão alterna entre mostrar e ocultar', () => {
    abrirLeitor('First one. Second one.');

    $('#leitorShadowing').click();
    expect($('#leitorTexto').classList).toContain('leitor__texto--oculto');
    expect($('#btnRevelarTexto').hidden).toBe(false);

    clicar('#btnRevelarTexto');
    expect($('#btnRevelarTexto').textContent).toBe('Ocultar texto');
    expect($('#leitorTexto').classList).not.toContain('leitor__texto--oculto');

    // Ao mudar de frase o texto volta a ficar oculto.
    tela.aoMudarLeitor({ estado: READER_STATES.TOCANDO, indice: 1, total: 2 });
    expect($('#btnRevelarTexto').textContent).toBe('Mostrar texto');
  });

  test('mostra a velocidade da escada, a repetição ativa e avisa quando a voz falha', () => {
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    abrirLeitor('First one. Second one.');

    tela.aoMudarLeitor({
      estado: READER_STATES.TOCANDO,
      indice: 0,
      total: 2,
      velocidadeTemporaria: 0.7,
    });
    expect($('#leitorEstado').textContent).toBe('Escada · 0.7×');
    expect($('#btnTocar').getAttribute('aria-label')).toBe('Pausar');

    tela.leitor.definirLoopAB(0, 1);
    tela.aoMudarLeitor({ estado: READER_STATES.PAUSADO, indice: 0, total: 2 });
    expect($('#leitorLoopStatus').textContent).toContain('Repetindo frases 1–2');

    tela.aoMudarLeitor({ estado: READER_STATES.ERRO, indice: 0, total: 2 });
    expect($('#leitorEstado').textContent).toBe('Não foi possível reproduzir o áudio');
    expect(erro).toHaveBeenCalledOnce();
  });
});

describe('Texto: cloze', () => {
  test('orienta quando a frase não serve para lacuna e trata respostas vazias ou erradas', async () => {
    const aviso = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    abrirLeitor('123 456. The apple fell from the tree.');

    tela.abrirClozeFrase(9);
    expect(aviso).toHaveBeenLastCalledWith('Selecione uma frase válida para treinar.');
    clicar('#btnClozeFrase');
    expect(aviso).toHaveBeenLastCalledWith(
      'Não há uma palavra adequada nesta frase para criar a lacuna.'
    );

    tela.prepararCloze('The apple fell.', 'banana');
    expect(aviso).toHaveBeenLastCalledWith(
      'Não foi possível ocultar a palavra selecionada nesta frase.'
    );

    vi.spyOn(Math, 'random').mockReturnValue(0);
    tela.abrirClozeFrase(1);
    tela.abrirClozeFrase(1);
    expect(raiz.querySelectorAll('[aria-hidden="true"][data-trecho]')).toHaveLength(1);

    clicar('#clozeVerificar');
    expect($('#clozeFeedback').textContent).toBe('Digite uma resposta antes de verificar.');
    $('#clozeResposta').value = 'pear';
    clicar('#clozeVerificar');
    expect($('#clozeFeedback').textContent).toBe('Ainda não. Tente de novo ou revele a resposta.');
    clicar('#clozeRevelar');
    expect($('#clozeFeedback').textContent).toBe(`Resposta: ${tela.clozeSessao.resposta}`);

    vi.spyOn(speaker, 'falar').mockResolvedValue(false);
    clicar('#clozeOuvir');
    await vi.waitFor(() =>
      expect(aviso).toHaveBeenLastCalledWith(
        'Não foi possível reproduzir a frase neste dispositivo.'
      )
    );

    clicar('#clozeFechar');
    expect($('#clozePratica').hidden).toBe(true);
    await tela.ouvirCloze();
    tela.verificarCloze();
    tela.revelarCloze();
    expect($('#clozeFeedback').textContent).toContain('Resposta:');
  });

  test('palavras capturadas abrem o cloze com a própria frase de origem', () => {
    abrirLeitor('An apple fell to the ground.');
    tela.palavrasCapturadas = ['apple'];
    tela.contextosCapturados = ['An apple fell to the ground.'];
    tela.desenhar();

    $('[data-cloze="0"]').click();
    expect($('#clozeFrase').textContent).toBe('An ＿＿＿ fell to the ground.');
    tela.abrirCloze(5);
    $('#vocabCapturas').click();
    expect(tela.clozeSessao.resposta).toBe('apple');
  });
});

describe('Texto: diálogos', () => {
  test('lê só a fala e alterna duas vozes entre os personagens', () => {
    const principal = { name: 'Voz A' };
    const segunda = { name: 'Voz B' };
    vi.spyOn(voices, 'escolher').mockReturnValue(principal);
    vi.spyOn(voices, 'listar').mockReturnValue([principal, segunda]);
    abrirLeitor('Anna: Hello there.\nBen: Hi Anna.\nAnna: How are you?');

    expect(tela.dialogo).toBe(true);
    expect(tela.prepararTrecho({ texto: 'Anna: Hello there.' })).toEqual({
      texto: 'Hello there.',
      voz: principal,
    });
    expect(tela.prepararTrecho({ texto: 'Ben: Hi Anna.' })).toEqual({
      texto: 'Hi Anna.',
      voz: segunda,
    });
    expect(tela.prepararTrecho({ texto: 'sem falante' })).toEqual({ texto: 'sem falante' });

    vi.mocked(voices.listar).mockReturnValue([]);
    vi.mocked(voices.escolher).mockReturnValue(null);
    expect(tela.prepararTrecho({ texto: 'Ben: Bye.' })).toEqual({ texto: 'Bye.', voz: undefined });
  });
});

describe('Texto: entradas fora do esperado', () => {
  test('ignora marcação sem frase atual, tradução ausente e telas já desmontadas', () => {
    const falar = vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    abrirLeitor('First one.');

    tela.leitor.indice = -1;
    clicar('#btnMarcarTrecho');
    expect(tela.marcacoesTexto.size).toBe(0);

    const botao = document.createElement('button');
    botao.dataset.ouvirTraducao = '0';
    $('#leitorTexto').append(botao);
    botao.click();
    expect(falar).not.toHaveBeenCalled();

    const escada = $('[data-escada="0"]');
    escada.dataset.escada = '9';
    escada.dispatchEvent(new Event('change'));
    expect(tela.velocidadesEscada).toEqual([0.7, 1, 1.3]);

    tela.palavrasCapturadas = ['First'];
    tela.contextosCapturados = ['First one.'];
    tela.abrirCloze(0);
    tela.fecharCloze();
    expect($('#clozePratica').hidden).toBe(true);

    raiz.innerHTML = '';
    tela.atualizarVisibilidadeTexto();
    tela.definirAlteracoesPendentes(true);
    expect(tela.alteracoesPendentes).toBe(true);
  });

  test('sair sem alterações não pede confirmação', () => {
    tela = new TextScreen();
    mountScreen(tela, raiz);
    const evento = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(false);
  });
});

describe('Texto: casos-limite', () => {
  test('o título digitado não muda ao abrir um arquivo', async () => {
    tela = new TextScreen();
    mountScreen(tela, raiz);
    digitar('#textoTitulo', 'Meu título');
    escolherArquivo('outro.txt', 'Hello there.');
    await vi.waitFor(() => expect($('#textoConteudo').value).toBe('Hello there.'));
    expect($('#textoTitulo').value).toBe('Meu título');
  });

  test('texto só de pontuação, sem frases: o botão de marcar fica desligado', () => {
    abrirLeitor('...');
    expect(tela.leitor.total).toBe(0);
    expect($('#btnMarcarTrecho').disabled).toBe(true);
  });

  test('seleção no leitor fora das frases ou só com espaços não vale como trecho', () => {
    abrirLeitor('First one. Second one.');
    const caixa = $('#leitorTexto');
    const selecao = window.getSelection();
    const selecionar = (inicio, deslocInicio, fim, deslocFim) => {
      const range = document.createRange();
      range.setStart(inicio, deslocInicio);
      range.setEnd(fim, deslocFim);
      selecao.removeAllRanges();
      selecao.addRange(range);
    };
    selecionar(caixa, 0, caixa, caixa.childNodes.length);
    expect(tela.obterSelecaoTextoLeitor()).toBeNull();
    const frase = caixa.querySelector('[data-trecho="0"]').firstChild;
    selecionar(frase, 2, frase, 2);
    expect(tela.obterSelecaoTextoLeitor()).toBeNull();
  });

  test('com o foco no botão de capturar, a seleção desfeita não o desliga', () => {
    abrirLeitor('First one. Second one.');
    const botao = $('#btnCapturarPalavra');
    botao.disabled = false;
    botao.focus();
    window.getSelection().removeAllRanges();
    tela.atualizarSelecaoVocabulario();
    expect(botao.disabled).toBe(false);
  });

  test('clique no leitor fora de uma frase não toca nada', () => {
    abrirLeitor('First one. Second one.');
    $('#leitorTexto').click();
    expect(tela.leitor.tocar).not.toHaveBeenCalled();
  });

  test('a frase atual visível não faz rolar; sem frase atual, o botão não muda', () => {
    abrirLeitor('First one. Second one.');
    const caixa = $('#leitorTexto');
    Object.defineProperty(caixa, 'clientHeight', { configurable: true, value: 500 });
    const rolar = vi.spyOn(caixa, 'scrollTo');
    tela.aoMudarLeitor({ estado: READER_STATES.TOCANDO, indice: 0, total: 2 });
    expect(rolar).not.toHaveBeenCalled();
    tela.marcacoesTexto = new Set([0]);
    tela.aoMudarLeitor({ estado: READER_STATES.PARADO, indice: -1, total: 2 });
    expect($('#btnMarcarTrecho').getAttribute('aria-pressed')).toBe('false');
  });

  test('no editor, o leitor muda sem o botão de marcar na tela', () => {
    abrirLeitor('First one. Second one.');
    tela.trocarModo('editar');
    expect($('#btnMarcarTrecho')).toBeNull();
    expect(() =>
      tela.aoMudarLeitor({ estado: READER_STATES.TOCANDO, indice: 1, total: 2 })
    ).not.toThrow();
  });

  test('destacar de novo não marca outra vez o que já está marcado', () => {
    abrirLeitor('First one. Second one.');
    tela.palavrasCapturadas = ['First', 'Second'];
    tela.destacarVocabulário();
    tela.destacarVocabulário();
    expect([...raiz.querySelectorAll('#leitorTexto mark')].map((m) => m.textContent)).toEqual([
      'First',
      'Second',
    ]);
  });

  test('estudar palavras sem texto pede o texto primeiro', () => {
    const aviso = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    tela = new TextScreen();
    mountScreen(tela, raiz);
    clicar('#btnEstudarPalavras');
    expect(aviso).toHaveBeenCalledWith('Digite ou cole um texto primeiro.');
  });
});
