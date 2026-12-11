/**
 * Tela de estudo: configuração, controles da sessão, ditado, quiz e resultado.
 * Complementa os fluxos de screens.test.js com os caminhos que eles não percorrem.
 */
import { montarTela } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  exportarPdfComBotao: vi.fn(),
  abrirKit: vi.fn(),
  abrirExportacaoMp3: vi.fn(),
  baixarArquivo: vi.fn(),
}));
vi.mock('../js/ui/exportActions.js', async (importOriginal) => ({
  ...(await importOriginal()),
  exportarPdfComBotao: mocks.exportarPdfComBotao,
  abrirKit: mocks.abrirKit,
}));
vi.mock('../js/ui/mp3Dialog.js', () => ({ abrirExportacaoMp3: mocks.abrirExportacaoMp3 }));
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  baixarArquivo: mocks.baixarArquivo,
}));

import { StudyScreen } from '../js/screens/StudyScreen.js';
import { settings } from '../js/services/settings.js';
import { criarPacote } from '../js/pdf/format.js';
import { speaker } from '../js/audio/index.js';
import { definirNavegador } from '../js/core/nav.js';
import { toast } from '../js/ui/toast.js';

let raiz;
let tela;
let navegar;

beforeEach(() => {
  settings._resetar();
  Object.values(mocks).forEach((mock) => mock.mockReset());
  navegar = vi.fn();
  definirNavegador(navegar);
  document.body.innerHTML = '<main id="app"></main>';
  raiz = document.getElementById('app');
});

afterEach(() => {
  tela?.desmontar?.();
  tela = null;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const $ = (seletor) => raiz.querySelector(seletor);
const clicar = (seletor) => $(seletor).click();
const alterar = (seletor, valor) => {
  const campo = $(seletor);
  if (typeof valor === 'boolean') campo.checked = valor;
  else campo.value = valor;
  campo.dispatchEvent(new Event(campo.type === 'range' ? 'input' : 'change', { bubbles: true }));
};
const tecla = (key, alvo = document.body) =>
  alvo.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

function escolherArquivo(input, nome, conteudo) {
  const arquivo = new File([conteudo], nome, { type: 'text/plain' });
  Object.defineProperty(input, 'files', { configurable: true, value: [arquivo] });
  input.dispatchEvent(new Event('change'));
}

/** Monta uma sessão sem áudio automático, na ordem original, e começa o estudo. */
async function iniciarEstudo(tipo, itens, ajustes = {}) {
  vi.useFakeTimers();
  settings.set('audioAutomatico', false);
  tela = new StudyScreen(tipo, { itens, ...ajustes.parametros });
  Object.assign(tela, ajustes.tela);
  tela.config.embaralhar = false;
  tela.config.tempo = 30;
  montarTela(tela, raiz);
  clicar('#btnIniciar');
  await vi.advanceTimersByTimeAsync(0);
}

describe('Estudo: abrir arquivo de texto ou legenda', () => {
  test('lê legendas SRT, textos simples e avisa quando a legenda é inválida', async () => {
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    tela = new StudyScreen('frases');
    montarTela(tela, raiz);
    const area = $('#textoEntrada');
    const entrada = $('#arquivoTexto');

    escolherArquivo(entrada, 'aula.srt', '1\n00:00:01,000 --> 00:00:02,000\nHello there.\n');
    await vi.waitFor(() => expect(area.value).toBe('Hello there.'));
    await vi.waitFor(() => expect($('#btnContinuar').disabled).toBe(false));

    escolherArquivo(entrada, 'notas.txt', 'Plain text. Second line.');
    await vi.waitFor(() => expect(area.value).toBe('Plain text. Second line.'));

    escolherArquivo(entrada, 'quebrada.vtt', 'sem tempo nenhum');
    await vi.waitFor(() => expect(erro).toHaveBeenCalledOnce());
    expect(erro.mock.calls[0][0]).toContain('SRT/VTT');
    expect(area.value).toBe('Plain text. Second line.');
  });
});

describe('Estudo: configuração', () => {
  test('frases alternam entre escuta ativa, shadowing e ditado sem acumular modos', () => {
    tela = new StudyScreen('frases', { itens: ['One.', 'Two.'] });
    montarTela(tela, raiz);

    alterar('#cfgEscutaAtiva', true);
    expect(tela.escutaAtiva).toBe(true);
    expect($('#cfgShadowing')).not.toBeNull();
    alterar('#cfgShadowing', true);
    expect(tela.shadowingEscuta).toBe(true);

    alterar('#cfgDitado', true);
    expect(tela).toMatchObject({ modoDitado: true, escutaAtiva: false, shadowingEscuta: false });
    expect($('#cfgShadowing')).toBeNull();

    alterar('#cfgEscutaAtiva', true);
    expect(tela).toMatchObject({ escutaAtiva: true, modoDitado: false });
    alterar('#cfgShadowing', true);
    alterar('#cfgEscutaAtiva', false);
    expect(tela).toMatchObject({ escutaAtiva: false, shadowingEscuta: false });

    alterar('#cfgDitado', true);
    alterar('#cfgDitado', false);
    expect(tela.modoDitado).toBe(false);
  });

  test('guarda idioma, repetições, pausa, velocidade e tempo escolhidos', () => {
    tela = new StudyScreen('palavras', { itens: ['one', 'two', 'three'] });
    montarTela(tela, raiz);

    alterar('#cfgIdioma', 'es-ES');
    expect(tela.config.idioma).toBe('es-ES');
    expect(settings.get('idiomaOrigem')).toBe('es-ES');

    $('input[name="cfgRepeticoes"][value="3"]').click();
    expect(tela.config.repeticoes).toBe(3);
    expect(settings.get('repeticoes')).toBe(3);

    $('input[name="cfgPausaRepeticao"][value="1000"]').click();
    expect(tela.config.pausaRepeticaoMs).toBe(1000);
    $('input[name="cfgPausaRepeticao"][value="0"]').click();
    expect(tela.config.pausaRepeticaoMs).toBe(0);

    alterar('#cfgVelocidade', '1.2');
    expect(tela.config.velocidade).toBe(1.2);
    expect(settings.get('velocidadeFala')).toBe(1.2);

    $('[data-tempo="5"]').click();
    expect(tela.config.tempo).toBe(5);
    expect($('#cfgTempo').value).toBe('5');
    expect($('#resumoSessao').textContent).toContain('3 palavras');
  });

  test('voltar leva ao texto colado ou de volta à revisão do arquivo', () => {
    tela = new StudyScreen('palavras', { itens: ['one'] });
    montarTela(tela, raiz);
    clicar('#btnVoltarTexto');
    expect($('#textoEntrada')).not.toBeNull();
    tela.desmontar();

    const material = criarPacote({ tipo: 'palavras', itens: ['one'], revisao: null });
    tela = new StudyScreen('palavras', { itens: material.itens, material });
    montarTela(tela, raiz);
    expect($('#btnVoltarTexto').textContent).toContain('Voltar');
    clicar('#btnVoltarTexto');
    expect(navegar.mock.calls[0][0]).toBe('revisar');
  });

  test('o quiz só é oferecido com significados e avisa quando os itens escolhidos não têm nenhum', () => {
    const aviso = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const material = criarPacote({
      tipo: 'palavras',
      itens: ['car', 'apple', 'bridge'],
      significados: ['', 'maçã', 'ponte'],
      revisao: null,
    });
    tela = new StudyScreen('palavras', { itens: material.itens, material });
    tela.config.embaralhar = false;
    tela.config.quantidade = 1;
    montarTela(tela, raiz);

    expect($('#cfgQuiz').disabled).toBe(false);
    alterar('#cfgQuiz', true);
    expect(tela.modoQuiz).toBe(true);
    expect($('input[name="cfgDirecaoQuiz"]')).not.toBeNull();
    clicar('#btnIniciar');

    expect(aviso).toHaveBeenCalledWith('Nenhuma palavra selecionada tem significado para o quiz.');
    expect($('#flashcardTexto')).toBeNull();
  });
});

describe('Estudo: controles da sessão', () => {
  test('botões e atalhos pausam, navegam, falam e desligam o áudio automático', async () => {
    const falar = vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    const cancelar = vi.spyOn(speaker, 'cancelar');
    await iniciarEstudo('palavras', ['one', 'two', 'three']);

    expect($('#estudoContador').textContent).toBe('Palavra 1 de 3');
    clicar('#btnPausar');
    expect($('#estudoEstado').textContent).toBe('Pausado');
    expect($('#btnPausar').getAttribute('aria-label')).toBe('Continuar');

    clicar('#btnProximo');
    expect($('#flashcardTexto').textContent).toBe('TWO');
    clicar('#btnAnterior');
    expect($('#flashcardTexto').textContent).toBe('ONE');

    clicar('#btnOuvir');
    tecla('Enter');
    await vi.advanceTimersByTimeAsync(0);
    expect(falar).toHaveBeenCalledTimes(2);
    expect(falar).toHaveBeenLastCalledWith('one', expect.objectContaining({ idioma: 'en-US' }));

    alterar('#estVelocidade', '1.3');
    expect(tela.config.velocidade).toBe(1.3);
    alterar('#estAudio', true);
    expect(settings.get('audioAutomatico')).toBe(true);
    alterar('#estAudio', false);
    expect(cancelar).toHaveBeenCalled();

    // Atalhos digitados em campos e combinações com Ctrl não controlam o estudo.
    const campo = document.createElement('input');
    raiz.append(campo);
    tecla('ArrowRight', campo);
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true })
    );
    expect($('#flashcardTexto').textContent).toBe('ONE');
  });

  test('repete a pronúncia com a pausa escolhida e para quando a fala é cancelada', async () => {
    vi.useFakeTimers();
    const falar = vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    tela = new StudyScreen('palavras', { itens: ['one'] });
    tela.config.repeticoes = 2;
    tela.config.pausaRepeticaoMs = 450;

    const completo = tela.pronunciar('one');
    await vi.advanceTimersByTimeAsync(450);
    expect(await completo).toBe(true);
    expect(falar).toHaveBeenCalledTimes(2);

    const controle = new AbortController();
    const cancelado = tela.pronunciar('one', controle.signal);
    await vi.advanceTimersByTimeAsync(0);
    controle.abort();
    await vi.advanceTimersByTimeAsync(450);
    expect(await cancelado).toBe(false);
  });

  test('escuta ativa troca o botão para ouvir de novo e pausa sem perder a frase', async () => {
    vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    await iniciarEstudo('frases', ['Good morning.', 'See you.'], {
      tela: { escutaAtiva: true, shadowingEscuta: true },
    });

    clicar('#btnOuvir');
    await vi.waitFor(() => expect($('#btnOuvir').textContent).toContain('Ouvir novamente'));
    expect($('#btnRevelar').disabled).toBe(false);
    expect($('#escutaAtivaStatus').textContent).toContain('Repita em voz alta');

    tecla('ArrowRight');
    expect($('#estudoContador').textContent).toBe('Frase 1 de 2');
    tecla('Enter');
    await vi.waitFor(() => expect($('#btnOuvir').disabled).toBe(false));

    clicar('#btnRevelar');
    $('#escutaAtivaMarcacoes [data-escuta="revisar"]').click();
    await vi.advanceTimersByTimeAsync(0);
    expect($('#estudoContador').textContent).toBe('Frase 2 de 2');
    clicar('#btnPausar');
    expect($('#estudoEstado').textContent).toBe('Pausado');
  });
});

describe('Estudo: ditado e quiz', () => {
  test('o ditado pede uma resposta, revela o original e só então libera o avanço', async () => {
    const aviso = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    await iniciarEstudo('frases', ['I like green tea.', 'Second one.'], {
      tela: { modoDitado: true },
    });

    clicar('#btnVerificarDitado');
    expect(aviso).toHaveBeenCalledWith('Digite o que você ouviu antes de comparar.');
    tecla('ArrowRight');
    expect($('#estudoContador').textContent).toBe('Frase 1 de 2');

    clicar('#btnRevelarDitado');
    const feedback = $('#ditadoFeedback').textContent;
    expect(feedback).toContain('Original: I like green tea.');
    expect(feedback).toContain('Sua resposta: —');
    expect(feedback).toContain('Resposta revelada.');
    expect($('#avisoAlteracoesEstudo').hidden).toBe(false);

    $('#ditadoResposta').value = 'tentativa tardia';
    clicar('#btnVerificarDitado');
    clicar('#btnRevelarDitado');
    expect($('#ditadoFeedback').textContent).not.toContain('tentativa tardia');

    tecla('ArrowRight');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#estudoContador').textContent).toBe('Frase 2 de 2');
  });

  test('o ditado compara palavra por palavra e aponta as que faltaram', async () => {
    await iniciarEstudo('frases', ['Café com leite, por favor.'], { tela: { modoDitado: true } });

    $('#ditadoResposta').value = 'cafe COM leite';
    clicar('#btnVerificarDitado');

    expect($('#ditadoFeedback').textContent).toContain('Corretas: 3 · Ausentes: 2 · Incorretas: 0');
    expect($('#ditadoFeedback').querySelectorAll('.ditado-pratica__palavra--ausente')).toHaveLength(
      2
    );
  });

  test('o quiz mostra a resposta certa após um erro e ignora novos cliques', async () => {
    const material = criarPacote({
      tipo: 'palavras',
      itens: ['apple', 'bridge', 'car'],
      significados: ['maçã', 'ponte', 'carro'],
      revisao: null,
    });
    await iniciarEstudo('palavras', material.itens, {
      parametros: { material },
      tela: { modoQuiz: true },
    });

    expect($('#quizPergunta').textContent).toBe('Qual é o significado de APPLE?');
    tecla('ArrowRight');
    expect($('#estudoContador').textContent).toBe('Palavra 1 de 3');

    const errada = tela.quizOpcoes.findIndex((opcao) => !opcao.correta);
    $(`[data-quiz-opcao="${errada}"]`).click();
    expect($(`[data-quiz-opcao="${errada}"]`).classList).toContain('quiz-pratica__incorreta');
    expect($('#quizFeedback').textContent).toBe('Resposta correta: maçã');

    const correta = tela.quizOpcoes.findIndex((opcao) => opcao.correta);
    $(`[data-quiz-opcao="${correta}"]`).click();
    expect($('#quizFeedback').textContent).toBe('Resposta correta: maçã');
    tela.responderQuiz(99);
    $('#quizOpcoes').click();

    tecla('ArrowRight');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#estudoContador').textContent).toBe('Palavra 2 de 3');
    expect(tela.criarOpcoesQuiz('sem-significado')).toEqual([]);
  });
});

describe('Estudo: resultado e exportações', () => {
  async function concluirComLista() {
    await iniciarEstudo('palavras', ['apple', 'pear']);
    clicar('#btnProximo');
    clicar('#btnEncerrar');
    clicar('#btnLista');
  }

  test('favoritos, significados e notas da lista entram nos dados exportados', async () => {
    const falar = vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    await concluirComLista();
    expect($('.resultado__titulo').textContent).toBe('Sessão encerrada');
    expect($('#listaItens').hidden).toBe(false);
    expect($('#btnLista').getAttribute('aria-expanded')).toBe('true');

    const favorito = $('[data-favorito="1"]');
    favorito.click();
    favorito.click();
    expect(favorito.textContent).toBe('☆');
    expect(favorito.getAttribute('aria-label')).toBe('Marcar como favorito: pear');
    $('[data-favorito="0"]').click();
    expect($('[data-favorito="0"]').title).toBe('Remover dos favoritos');

    $('[data-ouvir="1"]').click();
    expect(falar).toHaveBeenCalledWith('pear', expect.any(Object));

    const significado = $('[data-significado="0"]');
    significado.value = 'maçã';
    significado.dispatchEvent(new Event('input', { bubbles: true }));
    const nota = $('[data-nota="1"]');
    nota.value = 'fruta verde';
    nota.dispatchEvent(new Event('input', { bubbles: true }));
    $('#listaItens').dispatchEvent(new Event('input', { bubbles: true }));

    $('#pdfTitulo').value = '';
    alterar('#pdfRevisao', '0');
    clicar('#btnExportarMp3');

    expect(mocks.abrirExportacaoMp3).toHaveBeenCalledWith(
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
    expect(mocks.abrirExportacaoMp3.mock.calls[0][0].titulo).toBeTruthy();

    clicar('#btnLista');
    expect($('#listaItens').hidden).toBe(true);
    expect($('#btnLista').textContent).toContain('Ver');
  });

  test('exporta TSV para o Anki e abre o kit com os itens escolhidos', async () => {
    await concluirComLista();
    $('#pdfTitulo').value = 'Frutas da feira';
    $('input[name="pdfItens"][value="todos"]').click();

    clicar('#btnExportarTsv');
    expect(mocks.baixarArquivo).toHaveBeenCalledOnce();
    const [arquivo, nome] = mocks.baixarArquivo.mock.calls[0];
    expect(nome).toBe('anki_frutas-da-feira.tsv');
    expect(await arquivo.text()).toContain('apple');

    clicar('#btnKit');
    expect(mocks.abrirKit).toHaveBeenCalledWith(
      expect.objectContaining({ titulo: 'Frutas da feira', itens: ['apple', 'pear'] }),
      expect.objectContaining({ aoGerarPdf: expect.any(Function) })
    );
    const { aoGerarPdf } = mocks.abrirKit.mock.calls[0][1];
    aoGerarPdf(null);
    aoGerarPdf({ pacote: { titulo: 'Gerado', itens: ['apple'] } });
    expect(tela.titulo).toBe('Gerado');
    expect($('#avisoAlteracoesEstudo').hidden).toBe(false);
  });

  test('escuta ativa exporta o modo shadowing e a direção do quiz quando ativos', async () => {
    vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    await iniciarEstudo('frases', ['Good morning.'], {
      tela: { escutaAtiva: true, shadowingEscuta: true },
    });
    clicar('#btnOuvir');
    await vi.waitFor(() => expect($('#btnRevelar').disabled).toBe(false));
    clicar('#btnRevelar');
    $('[data-escuta="entendi"]').click();
    await vi.advanceTimersByTimeAsync(0);

    expect($('input[name="pdfItens"][value="entendi"]').checked).toBe(true);
    clicar('#btnExportarMp3');
    const dados = mocks.abrirExportacaoMp3.mock.calls[0][0];
    expect(dados.preferenciasEstudo.modo).toBe('shadowing');
    expect(dados.progresso[0]).toMatchObject({ nivel: 'forte' });

    tela.modoQuiz = true;
    tela.direcaoQuiz = 'significado-palavra';
    clicar('#btnExportarMp3');
    expect(mocks.abrirExportacaoMp3.mock.calls[1][0].preferenciasEstudo).toMatchObject({
      modo: 'quiz',
      direcaoQuiz: 'significado-palavra',
    });
    tela.modoQuiz = false;
    tela.modoDitado = true;
    clicar('#btnExportarMp3');
    expect(mocks.abrirExportacaoMp3.mock.calls[2][0].preferenciasEstudo.modo).toBe('ditado');
    tela.modoDitado = false;
    tela.shadowingEscuta = false;
    clicar('#btnExportarMp3');
    expect(mocks.abrirExportacaoMp3.mock.calls[3][0].preferenciasEstudo.modo).toBe('escuta-ativa');
  });

  test('estudar de novo reinicia a sessão e novo estudo volta ao texto vazio', async () => {
    await concluirComLista();

    clicar('#btnDeNovo');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#estudoContador').textContent).toBe('Palavra 1 de 2');

    clicar('#btnEncerrar');
    clicar('#btnNovo');
    expect($('#textoEntrada').value).toBe('');
    expect(tela.itensDisponiveis).toEqual([]);
    expect(tela.material).toBeNull();
  });
});

describe('Estudo: entradas fora do esperado', () => {
  test('ignora cliques e índices que não correspondem a nenhum item', async () => {
    await iniciarEstudo('palavras', ['apple']);
    tela.responderQuiz(0);
    tela.renderizarOpcoesQuiz();
    clicar('#btnEncerrar');

    const lista = $('#listaItens');
    const fantasma = document.createElement('button');
    fantasma.dataset.favorito = '7';
    lista.append(fantasma);
    fantasma.click();
    lista.click();
    const campo = document.createElement('input');
    campo.dataset.nota = '7';
    lista.append(campo);
    campo.dispatchEvent(new Event('input', { bubbles: true }));

    expect(tela.favoritosPorItem.size).toBe(0);
    expect(tela.notasPorItem.size).toBe(0);
    expect($('#avisoAlteracoesEstudo').hidden).toBe(false);
  });

  test('a escuta ativa exporta itens pulados sem progresso e revisões para amanhã', async () => {
    vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    await iniciarEstudo('frases', ['One.', 'Two.'], { tela: { escutaAtiva: true } });
    for (const marcacao of ['pular', 'revisar']) {
      clicar('#btnOuvir');
      await vi.waitFor(() => expect($('#btnRevelar').disabled).toBe(false));
      clicar('#btnRevelar');
      $('#escutaAtivaMarcacoes').click();
      $(`[data-escuta="${marcacao}"]`).click();
      await vi.advanceTimersByTimeAsync(0);
    }

    $('input[name="pdfItens"][value="todos"]').click();
    clicar('#btnExportarMp3');
    const { progresso } = mocks.abrirExportacaoMp3.mock.calls[0][0];
    expect(progresso[0]).toBeNull();
    expect(progresso[1]).toMatchObject({ nivel: 'fraca' });
  });
});

describe('Estudo: quiz sem resposta válida', () => {
  test('ignora opções inexistentes antes de responder e mostra o contexto vazio sem erro', async () => {
    const material = criarPacote({
      tipo: 'palavras',
      itens: ['apple', 'bridge'],
      significados: ['maçã', 'ponte'],
      contextos: ['An apple a day.', ''],
      revisao: null,
    });
    await iniciarEstudo('palavras', material.itens, {
      parametros: { material, contextos: material.contextos },
      tela: { modoQuiz: true },
    });

    tela.responderQuiz(42);
    expect($('#quizFeedback').textContent).toBe('');
    expect($('#btnProximo').disabled).toBe(true);
    expect($('#flashcardContexto').textContent).toBe('An apple a day.');

    $('[data-quiz-opcao]').click();
    tecla('ArrowRight');
    await vi.advanceTimersByTimeAsync(0);
    expect($('#flashcardContexto').hidden).toBe(true);
  });
});

describe('Estudo: casos-limite', () => {
  test('idioma fora da lista: botões e resultado sem bandeira e sem nome, sem erro', async () => {
    vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    await iniciarEstudo('frases', ['Hi.'], {
      parametros: { idioma: 'xx' },
      tela: { escutaAtiva: true },
    });
    expect($('#btnOuvir').textContent.trim()).toBe('🔊 Ouvir');
    clicar('#btnOuvir');
    await vi.waitFor(() => expect($('#btnOuvir').textContent.trim()).toBe('🔁 Ouvir novamente'));
    clicar('#btnEncerrar');
    expect($('.estatisticas').textContent).toContain('🌐');
  });

  test('ouvir de novo antes do fim cancela o anterior sem avisos; a tela que saiu não muda', async () => {
    const falas = [];
    vi.spyOn(speaker, 'falar').mockImplementation(
      () => new Promise((resolve, reject) => falas.push({ resolve, reject }))
    );
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    await iniciarEstudo('frases', ['One.', 'Two.'], { tela: { escutaAtiva: true } });
    const primeira = tela.ouvirFraseAtiva();
    const segunda = tela.ouvirFraseAtiva();
    const terceira = tela.ouvirFraseAtiva();
    falas[0].resolve(true);
    falas[1].reject(new Error('cancelada'));
    await Promise.all([primeira, segunda]);
    expect(tela.controleEscuta).not.toBeNull();
    expect(tela.escutaProntaParaRevelar).toBe(false);

    const botao = $('#btnOuvir');
    clicar('#btnEncerrar');
    falas[2].resolve(true);
    await terceira;
    expect(botao.isConnected).toBe(false);
    expect(erro).not.toHaveBeenCalled();
  });

  test('pausar duas vezes retoma a sessão', async () => {
    await iniciarEstudo('palavras', ['apple', 'bridge']);
    clicar('#btnPausar');
    expect($('#estudoEstado').textContent).toBe('Pausado');
    clicar('#btnPausar');
    expect($('#estudoEstado').textContent).not.toBe('Pausado');
  });

  test('sair da página sem alterações não pede confirmação', () => {
    tela = new StudyScreen('palavras', { itens: ['apple'] });
    montarTela(tela, raiz);
    const evento = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(false);
  });

  test('favoritos do material aparecem marcados na lista do resultado', async () => {
    const material = criarPacote({
      tipo: 'palavras',
      itens: ['apple', 'bridge'],
      favoritos: [true, false],
      revisao: null,
    });
    await iniciarEstudo('palavras', material.itens, { parametros: { material } });
    clicar('#btnEncerrar');
    const favorito = $('[data-favorito="0"]');
    expect(favorito.textContent.trim()).toBe('★');
    expect(favorito.getAttribute('aria-pressed')).toBe('true');
    expect(favorito.title).toBe('Remover dos favoritos');
  });

  test('falha ao salvar o progresso mantém o aviso de alterações', async () => {
    vi.spyOn(toast, 'erro').mockImplementation(() => {});
    mocks.baixarArquivo.mockImplementation(() => {
      throw new Error('disco cheio');
    });
    await iniciarEstudo('palavras', ['apple']);
    clicar('#btnEncerrar');
    clicar('#btnSalvarProgresso');
    expect(toast.erro).toHaveBeenCalledWith(expect.stringContaining('disco cheio'));
    expect($('#avisoAlteracoesEstudo').hidden).toBe(false);
  });
});
