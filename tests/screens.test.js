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
  materialCaderno: null,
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
    bindNotebookButtons: (raiz, obter) => {
      mocks.materialCaderno = obter;
      return original.bindNotebookButtons(raiz, obter);
    },
  };
});

import { MenuScreen } from '../js/screens/MenuScreen.js';
import { StudyScreen } from '../js/screens/StudyScreen.js';
import { TextScreen } from '../js/screens/TextScreen.js';
import { ReviewScreen, _clearOpenMaterials } from '../js/screens/ReviewScreen.js';
import { settings } from '../js/services/settings.js';
import { createPackage } from '../js/pdf/format.js';
import { speaker } from '../js/audio/index.js';
import { setNavigator } from '../js/core/nav.js';
import { toast } from '../js/ui/toast.js';

let raiz;
let tela;
let navegar;

beforeEach(() => {
  localStorage.clear();
  settings._resetar();
  _clearOpenMaterials();
  mocks.exportPdfFromButton.mockReset();
  mocks.exportEpubFromButton.mockReset();
  mocks.openEpubKit.mockReset();
  navegar = vi.fn();
  setNavigator(navegar);
  document.body.innerHTML = '<main id="app"></main>';
  raiz = document.getElementById('app');
});

afterEach(() => {
  tela?.desmontar?.();
  tela = null;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const clicar = (seletor) => raiz.querySelector(seletor).click();

describe('Menu', () => {
  test('oferece os três tipos de estudo e revisão sem criação por IA ou painel de progresso', () => {
    tela = new MenuScreen();
    mountScreen(tela, raiz);
    expect(raiz.querySelectorAll('.modo')).toHaveLength(3);
    expect(raiz.querySelector('a[href="#/texto"]')).not.toBeNull();
    expect(raiz.querySelector('a[href="#/frases"]')).not.toBeNull();
    expect(raiz.querySelector('a[href="#/palavras"]')).not.toBeNull();
    expect(raiz.textContent).toContain('Abrir PDF ou arquivo para estudar/revisar');
    // O único "progresso" do menu é abrir um arquivo salvo pela pessoa; não há painel.
    expect(raiz.querySelector('#btnAbrirProgresso').textContent).toContain(
      'Abrir progresso salvo (JSON)'
    );
    expect(raiz.textContent).not.toMatch(/sessões|painel|Gemini|criar textos/i);
  });
});

describe('Estudo de palavras (fluxo completo)', () => {
  test('a entrada de frases atualiza os estados vazio, inválido, singular e plural', async () => {
    vi.useFakeTimers();
    tela = new StudyScreen('frases');
    mountScreen(tela, raiz);

    const area = raiz.querySelector('#textoEntrada');
    const continuar = raiz.querySelector('#btnContinuar');
    expect(raiz.querySelector('label[for="textoEntrada"]').textContent).toContain('frases');
    expect(continuar.disabled).toBe(true);
    expect(raiz.querySelector('#contagemItens').textContent).toBe('');

    area.value = '!!!';
    area.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(200);
    expect(raiz.querySelector('#contagemItens').textContent).toContain('Nenhuma frase encontrada');
    expect(continuar.disabled).toBe(true);
    continuar.dispatchEvent(new Event('click'));
    expect(raiz.querySelector('#cfgQuantidade')).toBeNull();

    area.value = 'Hello.';
    area.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(200);
    expect(raiz.querySelector('#contagemItens').textContent).toContain('1 frase encontrada(s)');

    area.value = 'Hello. Goodbye!';
    area.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(200);
    expect(raiz.querySelector('#contagemItens').textContent).toContain('2 frases encontrada(s)');
    clicar('#btnContinuar');
    expect(raiz.querySelector('#cfgQuantidade').max).toBe('2');
  });

  test('o exemplo preenche inglês e a seleção de arquivo vazia não altera o texto', () => {
    tela = new StudyScreen('palavras');
    mountScreen(tela, raiz);
    const area = raiz.querySelector('#textoEntrada');

    raiz.querySelector('#arquivoTexto').dispatchEvent(new Event('change'));
    expect(area.value).toBe('');

    clicar('#btnExemplo');
    expect(area.value).toContain('apple');
    expect(tela.config.idioma).toBe('en-US');
    expect(raiz.querySelector('#btnContinuar').disabled).toBe(false);
  });

  test('a configuração mantém quantidade válida e limita valores de pausa', () => {
    tela = new StudyScreen('palavras', { itens: ['one', 'two'] });
    tela.config.quantidade = 1;
    mountScreen(tela, raiz);

    const quantidade = raiz.querySelector('#cfgQuantidade');
    expect(quantidade.value).toBe('1');
    quantidade.value = '2';
    quantidade.dispatchEvent(new Event('input'));
    expect(tela.config.quantidade).toBe(2);
    expect(raiz.querySelector('#cfgQuantidadeValor').textContent).toBe('2');

    const tempo = raiz.querySelector('#cfgTempo');
    const tempoPadrao = tela.config.tempo;
    tempo.value = '';
    tempo.dispatchEvent(new Event('change'));
    expect(tela.config.tempo).toBe(tempoPadrao);
    tempo.value = 'inválido';
    tempo.dispatchEvent(new Event('change'));
    expect(tela.config.tempo).toBe(tempoPadrao);
    Object.defineProperty(tempo, 'value', {
      configurable: true,
      get: () => 'inválido',
    });
    tempo.dispatchEvent(new Event('change'));
    expect(tela.config.tempo).toBe(tempoPadrao);
    delete tempo.value;
    tempo.value = '0';
    tempo.dispatchEvent(new Event('change'));
    expect(tela.config.tempo).toBe(Number(tempo.min));
    expect(tempo.value).toBe(tempo.min);

    const pausaRepeticao = raiz.querySelector('input[name="cfgPausaRepeticao"][value="1000"]');
    pausaRepeticao.click();
    expect(tela.config.pausaRepeticaoMs).toBe(1000);
    expect(Number(tempo.value)).toBe(tela.config.tempo);
  });

  test('pronunciar respeita cancelamento, avisa uma vez e repete áudio com sucesso', async () => {
    vi.useFakeTimers();
    tela = new StudyScreen('palavras');
    const avisar = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const falar = vi.spyOn(speaker, 'falar').mockResolvedValue(false);
    const controle = new AbortController();
    controle.abort();

    await expect(tela.pronunciar('hello', controle.signal)).resolves.toBe(false);
    expect(falar).not.toHaveBeenCalled();
    await expect(tela.pronunciar('hello')).resolves.toBe(false);
    await expect(tela.pronunciar('again')).resolves.toBe(false);
    expect(avisar).toHaveBeenCalledOnce();

    falar.mockResolvedValue(true);
    tela.config.repeticoes = 2;
    tela.config.pausaRepeticaoMs = 1000;
    const repeticao = tela.pronunciar('hello');
    await vi.advanceTimersByTimeAsync(999);
    expect(falar).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(1);
    await expect(repeticao).resolves.toBe(true);
    expect(falar).toHaveBeenCalledTimes(4);
  });

  test('a sessão automática encaminha o item à voz configurada', async () => {
    vi.useFakeTimers();
    const falar = vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    tela = new StudyScreen('palavras', { itens: ['apple'], idioma: 'en-US' });
    tela.config.embaralhar = false;
    mountScreen(tela, raiz);
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);

    expect(falar).toHaveBeenCalledWith(
      'apple',
      expect.objectContaining({ idioma: 'en-US', velocidade: tela.config.velocidade })
    );
    clicar('#btnEncerrar');
  });

  test('dimensiona flashcards em todas as faixas e tolera renderizações obsoletas', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    tela = new StudyScreen('palavras', { itens: ['short'] });
    tela.config.embaralhar = false;
    mountScreen(tela, raiz);
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);

    const texto = raiz.querySelector('#flashcardTexto');
    expect(texto.dataset.tamanho).toBe('g');
    tela.mostrarItem('x'.repeat(15), 0, 1);
    expect(texto.dataset.tamanho).toBe('m');
    tela.mostrarItem('x'.repeat(61), 0, 1);
    expect(texto.dataset.tamanho).toBe('p');
    tela.mostrarItem('x'.repeat(121), 0, 1);
    expect(texto.dataset.tamanho).toBe('pp');

    tela.irPara(2);
    expect(raiz.querySelector('#flashcardTexto').textContent).toBe('SHORT');
    tela.encerrarSessao();
    raiz.replaceChildren();
    expect(() => tela.mostrarItem('stale', 0, 1)).not.toThrow();
    expect(() => tela.atualizarEstado('rodando')).not.toThrow();
  });

  test('escuta ativa pode terminar sem classificação e distingue itens vistos de todos', async () => {
    vi.useFakeTimers();
    tela = new StudyScreen('frases', {
      itens: ['A primeira frase.', 'A segunda frase.'],
      escutaAtiva: true,
    });
    tela.config.embaralhar = false;
    expect(tela.itensMarcadosEscuta('revisar')).toEqual([]);
    tela.marcarEscuta('revisar');
    tela.encerrarSessao();
    tela.atualizarRevisao();

    mountScreen(tela, raiz);
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);
    const indiceInicial = tela.sessao.indice;
    tela.avancarEstudo();
    raiz.querySelector('#btnRevelar').dispatchEvent(new Event('click'));
    expect(tela.sessao.indice).toBe(indiceInicial);
    expect(raiz.querySelector('#flashcardTexto').textContent).toContain('Ouça a frase');

    clicar('#btnEncerrar');
    expect(raiz.querySelector('.resultado__titulo').textContent).toBe('Sessão encerrada');
    expect(raiz.querySelector('input[name="pdfItens"][value="revisar"]').disabled).toBe(true);
    expect(raiz.querySelector('input[name="pdfItens"][value="entendi"]').disabled).toBe(true);
    expect(raiz.querySelector('input[name="pdfItens"][value="todos"]').checked).toBe(true);

    clicar('#btnLista');
    expect(raiz.querySelector('#btnLista').getAttribute('aria-expanded')).toBe('true');
    clicar('#btnLista');
    expect(raiz.querySelector('#btnLista').getAttribute('aria-expanded')).toBe('false');

    raiz.querySelector('input[name="pdfItens"][value="vistos"]').click();
    clicar('#btnExportar');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1].itens).toEqual(['A primeira frase.']);
    // Criar e Incrementar Caderno usam todos os itens, mesmo com outra seleção na exportação.
    expect(mocks.materialCaderno().itens).toEqual(['A primeira frase.', 'A segunda frase.']);
  });

  test('escuta ativa pode revelar a frase e avançar sem classificação', async () => {
    vi.useFakeTimers();
    vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    tela = new StudyScreen('frases', { itens: ['A sentence.'], escutaAtiva: true });
    tela.config.embaralhar = false;
    mountScreen(tela, raiz);
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);
    await tela.ouvirFraseAtiva();
    clicar('#btnRevelar');

    expect(raiz.querySelector('[data-escuta="pular"]')).not.toBeNull();
    clicar('[data-escuta="pular"]');
    await vi.advanceTimersByTimeAsync(0);

    expect(tela.marcacoesEscuta.has(0)).toBe(true);
    expect(tela.marcacoesEscuta.get(0)).toBeNull();
    expect(raiz.querySelector('.resultado__titulo').textContent).toBe('Estudo concluído!');
    expect(tela.itensMarcadosEscuta('entendi')).toEqual([]);
    expect(tela.itensMarcadosEscuta('revisar')).toEqual([]);
  });

  test('shadowing libera repetição e revelação assim que a fala termina', async () => {
    vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    tela = new StudyScreen('frases', {
      itens: ['A sentence for shadowing.'],
      escutaAtiva: true,
    });
    tela.config.embaralhar = false;
    mountScreen(tela, raiz);
    const shadowing = raiz.querySelector('#cfgShadowing');
    expect(shadowing).not.toBeNull();
    shadowing.click();
    clicar('#btnIniciar');
    await Promise.resolve();

    expect(tela.shadowingEscuta).toBe(true);
    expect(raiz.querySelector('#btnRevelar').disabled).toBe(true);
    const reproducao = tela.ouvirFraseAtiva();
    await vi.waitFor(() => expect(raiz.querySelector('#btnRevelar').disabled).toBe(false));
    await reproducao;

    expect(raiz.querySelector('#btnRevelar').disabled).toBe(false);
    expect(raiz.querySelector('#escutaAtivaStatus').textContent).toContain(
      'Repita em voz alta ou revele a frase'
    );
    expect(raiz.querySelector('#btnOuvir').disabled).toBe(false);
    expect(raiz.querySelector('#btnOuvir').textContent).toContain('Ouvir novamente');
  });

  test('escuta ativa informa falha de áudio e erro do navegador sem travar o botão', async () => {
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    tela = new StudyScreen('frases', { itens: ['Hello.'], escutaAtiva: true });
    mountScreen(tela, raiz);
    await tela.ouvirFraseAtiva();

    tela.sessao = { itemAtual: 'Hello.' };
    const ouvir = document.createElement('button');
    ouvir.id = 'btnOuvir';
    raiz.append(ouvir);
    const revelar = document.createElement('button');
    revelar.id = 'btnRevelar';
    raiz.append(revelar);
    const status = document.createElement('p');
    status.id = 'escutaAtivaStatus';
    raiz.append(status);

    const falar = vi.spyOn(speaker, 'falar').mockResolvedValue(false);
    await tela.ouvirFraseAtiva();
    expect(status.textContent).toContain('Não foi possível reproduzir o áudio');
    expect(ouvir.disabled).toBe(false);

    falar.mockRejectedValue(new Error('falha de teste'));
    await tela.ouvirFraseAtiva();
    expect(erro).toHaveBeenCalledWith('Não foi possível reproduzir a frase: falha de teste');
    expect(ouvir.disabled).toBe(false);
    tela.sessao = null;
  });

  test('o modo palavras inclui termos comuns quando a pessoa os fornece explicitamente', () => {
    tela = new StudyScreen('palavras', { idioma: 'en-US' });
    mountScreen(tela, raiz);

    expect(raiz.querySelector('label[for="textoEntrada"]').textContent).toContain(
      'palavras soltas'
    );
    expect(tela.extrair('the\nto\napple')).toEqual(['the', 'to', 'apple']);
  });

  test('texto → configuração → estudo → resultado sem persistir progresso', async () => {
    vi.useFakeTimers();
    tela = new StudyScreen('palavras');
    mountScreen(tela, raiz);

    const area = raiz.querySelector('#textoEntrada');
    area.value = 'casa carro casa sol';
    area.dispatchEvent(new Event('input'));
    await vi.advanceTimersByTimeAsync(200);
    expect(raiz.querySelector('#contagemItens').textContent).toContain('3');
    clicar('#btnContinuar');

    expect(raiz.querySelector('#cfgQuantidade').max).toBe('3');
    raiz.querySelector('#cfgAudio').click(); // desliga o áudio
    const tempo = raiz.querySelector('#cfgTempo');
    tempo.value = '1';
    tempo.dispatchEvent(new Event('change'));
    clicar('#btnIniciar');

    await vi.advanceTimersByTimeAsync(0);
    const primeiro = raiz.querySelector('#flashcardTexto').textContent;
    expect(['CASA', 'CARRO', 'SOL']).toContain(primeiro);
    expect(raiz.querySelector('#estudoContador').textContent).toBe('Palavra 1 de 3');

    await vi.advanceTimersByTimeAsync(3000);
    expect(raiz.querySelector('.resultado__titulo').textContent).toBe('Estudo concluído!');
    const botoesExportacao = [...raiz.querySelectorAll('.acoes--exportacao button')];
    expect(botoesExportacao.map((botao) => botao.id)).toEqual([
      'btnKit',
      'btnExportar',
      'btnKitEpub',
      'btnExportarEpub',
      'btnExportarMp3',
      'btnSalvarProgresso',
      // Caderno (Prompt 12), junto das opções PDF e EPUB.
      'btnCriarCaderno',
      'btnIncrementarCaderno',
    ]);
    expect(botoesExportacao.map((botao) => botao.textContent.trim())).toEqual([
      '📦 Exportar kit (PDF + MP3)',
      '📄 Exportar apenas PDF',
      '📦 Exportar kit (EPUB + MP3)',
      '📚 Exportar EPUB',
      '🎵 Exportar apenas áudio MP3',
      '💾 Salvar progresso (JSON)',
      '📓 Criar Caderno',
      '➕ Incrementar ao Caderno',
    ]);
    expect(localStorage.getItem('progresso_estudo')).toBeNull();
  });

  test('avisa que o progresso em memória pode ser perdido ao sair da página', () => {
    settings.set('audioAutomatico', false);
    tela = new StudyScreen('palavras', { itens: ['apple'] });
    tela.config.quantidade = 1;
    mountScreen(tela, raiz);
    clicar('#btnIniciar');

    expect(raiz.querySelector('#avisoAlteracoesEstudo').hidden).toBe(false);
    const evento = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(true);
  });

  test('ditado esconde a frase até comparar a resposta digitada', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    tela = new StudyScreen('frases', { itens: ['I like tea.'] });
    tela.modoDitado = true;
    tela.config.quantidade = 1;
    mountScreen(tela, raiz);
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);

    expect(raiz.querySelector('#flashcardTexto').textContent).toContain('Ouça a frase e digite');
    expect(raiz.textContent).not.toContain('I like tea.');
    raiz.querySelector('#ditadoResposta').value = 'I like coffee.';
    clicar('#btnVerificarDitado');

    expect(raiz.querySelector('#ditadoFeedback').textContent).toContain('Incorretas: 1');
    const linhaOriginal = raiz.querySelector('#ditadoFeedback .ditado-pratica__linha:first-child');
    expect(linhaOriginal.querySelectorAll('.ditado-pratica__palavra--correta')).toHaveLength(2);
    expect(linhaOriginal.querySelector('.ditado-pratica__palavra--incorreta').textContent).toBe(
      'tea.'
    );
    expect(raiz.querySelector('#btnProximo').disabled).toBe(false);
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
    tela = new StudyScreen('palavras', { itens: material.itens, material });
    tela.modoQuiz = true;
    tela.config.quantidade = 1;
    mountScreen(tela, raiz);
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);

    expect(raiz.querySelectorAll('[data-quiz-opcao]')).toHaveLength(3);
    expect(raiz.querySelector('#btnProximo').disabled).toBe(true);
    const correta = tela.quizOpcoes.findIndex((opcao) => opcao.correta);
    raiz.querySelector(`[data-quiz-opcao="${correta}"]`).click();

    expect(raiz.querySelector('#quizFeedback').textContent).toBe('Correto!');
    expect(raiz.querySelector('#btnProximo').disabled).toBe(false);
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
    tela = new StudyScreen('palavras', { itens: material.itens, material });
    tela.modoQuiz = true;
    tela.config.quantidade = 1;
    mountScreen(tela, raiz);
    raiz.querySelector('input[name="cfgDirecaoQuiz"][value="significado-palavra"]').click();
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);

    expect(raiz.querySelector('#quizPergunta').textContent).toContain('corresponde');
    const correta = tela.quizOpcoes.findIndex((opcao) => opcao.correta);
    expect(tela.quizOpcoes[correta].rotulo).toBe(tela.sessao.itemAtual);
    raiz.querySelector(`[data-quiz-opcao="${correta}"]`).click();
    expect(raiz.querySelector('#quizFeedback').textContent).toBe('Correto!');
  });

  test('itens vindos de um PDF pulam direto para a configuração', () => {
    const material = createPackage({
      tipo: 'frases',
      titulo: 'Do PDF',
      itens: ['Bom dia', 'Boa noite'],
    });
    tela = new StudyScreen('frases', { itens: material.itens, material });
    mountScreen(tela, raiz);
    expect(raiz.querySelector('#btnIniciar')).not.toBeNull();
    expect(raiz.textContent).toContain('Do PDF');
  });

  test('restaura preferências do material ao configurar um estudo de frases', () => {
    const material = createPackage({
      tipo: 'frases',
      itens: ['Good morning.'],
      preferenciasEstudo: {
        modo: 'shadowing',
        repeticoes: 3,
        pausaRepeticaoMs: 1000,
        velocidade: 1.15,
        audioAutomatico: false,
      },
    });
    tela = new StudyScreen('frases', { itens: material.itens, material });
    mountScreen(tela, raiz);

    expect(tela.escutaAtiva).toBe(true);
    expect(tela.shadowingEscuta).toBe(true);
    expect(tela.config).toMatchObject({
      repeticoes: 3,
      pausaRepeticaoMs: 1000,
      velocidade: 1.15,
      audioAutomatico: false,
    });
    expect(raiz.querySelector('#cfgShadowing').checked).toBe(true);
    expect(raiz.querySelector('#cfgAudio').checked).toBe(false);
  });

  test('material sem revisão não mostra o selo de agenda', () => {
    const material = createPackage({
      tipo: 'frases',
      titulo: 'Sem agenda',
      itens: ['Good morning.'],
      revisao: null,
    });
    tela = new StudyScreen('frases', { itens: material.itens, material });
    mountScreen(tela, raiz);
    expect(raiz.querySelector('.cartao--info .selo')).toBeNull();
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
    tela = new StudyScreen('palavras', { itens: material.itens, material });
    tela.config.embaralhar = false;
    mountScreen(tela, raiz);
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(2000);

    expect(tela.material.revisao.etapa).toBe(1);
    expect(raiz.textContent).toContain('Baixe um novo PDF para guardar a próxima revisão');
    tela.atualizarRevisao();
    expect(tela.material.revisao.etapa).toBe(1);

    mocks.exportPdfFromButton.mockResolvedValueOnce({
      pacote: { ...material, titulo: 'PDF atualizado' },
    });
    clicar('#btnExportar');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1]).toMatchObject({
      id: material.id,
      revisao: { etapa: 1, intervaloDias: 3, historico: [expect.any(String)] },
    });
    await vi.waitFor(() => expect(tela.material.titulo).toBe('PDF atualizado'));
  });

  test('favoritos são separados da revisão e podem entrar em uma seção opcional do PDF', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    tela = new StudyScreen('palavras', { itens: ['apple'] });
    tela.config.embaralhar = false;
    mountScreen(tela, raiz);
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);
    clicar('#btnEncerrar');
    clicar('#btnLista');

    const favorito = raiz.querySelector('[data-favorito="0"]');
    favorito.click();
    expect(favorito.getAttribute('aria-pressed')).toBe('true');
    expect(raiz.querySelector('#pdfIncluirFavoritos').checked).toBe(false);

    raiz.querySelector('#pdfIncluirFavoritos').click();
    clicar('#btnExportar');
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
    tela = new TextScreen({ material });
    mountScreen(tela, raiz);

    clicar('#btnMarcarTrecho');
    expect(tela.marcacoesTexto).toEqual(new Set([0]));
    expect(raiz.querySelector('[data-trecho="0"]').classList).toContain('leitor__trecho--revisar');
    expect(raiz.querySelector('#btnMarcarTrecho').getAttribute('aria-pressed')).toBe('true');

    clicar('#btnExportarTexto');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1].marcacoesTexto).toEqual([0]);
  });

  test('restaura preferências de leitura do texto e inclui as alterações no PDF', async () => {
    const preferenciasEstudo = {
      modo: 'shadowing',
      velocidade: 1.2,
      velocidadesEscada: [0.8, 1, 1.3],
      pausaEntreFrasesMs: 2500,
      repetirFrase: true,
    };
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The first sentence.',
      preferenciasEstudo,
    });
    tela = new TextScreen({ material });
    mountScreen(tela, raiz);

    expect(tela.modoShadowing).toBe(true);
    expect(tela.velocidade).toBe(1.2);
    expect(tela.velocidadesEscada).toEqual([0.8, 1, 1.3]);
    expect(tela.leitor.pausaEntreTrechosMs).toBe(2500);
    expect(tela.leitor.repetirTrecho).toBe(true);
    expect(raiz.querySelector('#leitorShadowing').checked).toBe(true);

    clicar('#btnExportarTexto');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1].preferenciasEstudo).toEqual(
      preferenciasEstudo
    );
  });

  test('exibe traduções alinhadas e reproduz cada par no idioma de destino', () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      idiomaDestino: 'es-ES',
      texto: 'The first sentence. The second sentence.',
      traducaoAlinhada: ['La primera frase.', 'La segunda frase.'],
    });
    const falar = vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    tela = new TextScreen({ material });
    mountScreen(tela, raiz);

    expect(raiz.querySelectorAll('[data-traducao-trecho]')).toHaveLength(2);
    expect(raiz.querySelectorAll('[data-traducao-trecho]')[0].textContent).toContain(
      'La primera frase.'
    );
    raiz.querySelector('[data-ouvir-traducao="1"]').click();

    expect(falar).toHaveBeenCalledWith(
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
    tela = new TextScreen({ material });
    mountScreen(tela, raiz);
    const trechos = raiz.querySelectorAll('[data-trecho]');
    const range = document.createRange();
    range.setStart(trechos[0].firstChild, 4);
    range.setEnd(trechos[1].firstChild, 10);
    const selecao = window.getSelection();
    selecao.removeAllRanges();
    selecao.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));
    vi.spyOn(tela.leitor, 'tocar').mockResolvedValue();

    expect(raiz.querySelector('#btnLoopSelecao').disabled).toBe(false);
    clicar('#btnLoopSelecao');

    expect(tela.leitor.loopTexto.trechos.map((trecho) => trecho.texto)).toEqual([
      'first sentence.',
      'The second',
    ]);
  });

  test('avisa que alterações no texto precisam ser exportadas antes de sair', () => {
    tela = new TextScreen();
    mountScreen(tela, raiz);

    const area = raiz.querySelector('#textoConteudo');
    area.value = 'A sentence to study.';
    area.dispatchEvent(new Event('input'));

    expect(raiz.querySelector('#avisoAlteracoesTexto').hidden).toBe(false);
    const evento = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(true);
  });

  test('escada de velocidade aceita uma velocidade independente por etapa', () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The first sentence.',
    });
    tela = new TextScreen({ material });
    mountScreen(tela, raiz);
    vi.spyOn(speaker, 'desbloquear').mockImplementation(() => {});
    const tocarEscada = vi.spyOn(tela.leitor, 'tocarEscada').mockResolvedValue();

    const primeira = raiz.querySelector('[data-escada="0"]');
    primeira.value = '0.8';
    primeira.dispatchEvent(new Event('change'));
    clicar('#btnEscadaVelocidade');

    expect(tocarEscada).toHaveBeenCalledWith(0, [0.8, 1, 1.3]);
    expect(tela.velocidade).not.toBe(0.8);
  });

  test('cloze escolhe uma palavra da frase atual, oculta o original e valida a resposta', () => {
    const material = createPackage({
      tipo: 'texto',
      idioma: 'en-US',
      texto: 'The apple fell from the tree.',
    });
    tela = new TextScreen({ material });
    mountScreen(tela, raiz);
    vi.spyOn(Math, 'random').mockReturnValue(0);

    clicar('#btnClozeFrase');
    expect(tela.clozeSessao.frase).toBe('The apple fell from the tree.');
    expect(tela.clozeSessao.resposta).toBeTruthy();
    expect(raiz.querySelector('#clozePratica').hidden).toBe(false);
    expect(raiz.querySelector('[data-trecho="0"]').getAttribute('aria-hidden')).toBe('true');
    expect(raiz.querySelector('#clozeFrase').textContent).toContain('＿＿＿');

    raiz.querySelector('#clozeResposta').value = tela.clozeSessao.resposta;
    clicar('#clozeVerificar');
    expect(raiz.querySelector('#clozeFeedback').textContent).toBe('Correto!');
    clicar('#clozeFechar');
    expect(raiz.querySelector('[data-trecho="0"]').hasAttribute('aria-hidden')).toBe(false);
  });

  test('palavras capturadas no leitor levam a frase de origem para o estudo', () => {
    const material = createPackage({
      tipo: 'texto',
      titulo: 'Texto de teste',
      idioma: 'en-US',
      texto: 'An apple fell to the ground.',
    });
    tela = new TextScreen({ material });
    mountScreen(tela, raiz);

    const trecho = raiz.querySelector('.leitor__trecho').firstChild;
    const range = document.createRange();
    range.setStart(trecho, 3);
    range.setEnd(trecho, 8);
    const selecao = window.getSelection();
    selecao.removeAllRanges();
    selecao.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));

    expect(raiz.querySelector('#btnCapturarPalavra').disabled).toBe(false);
    clicar('#btnCapturarPalavra');
    expect(tela.palavrasCapturadas).toEqual(['apple']);
    expect(tela.contextosCapturados).toEqual(['An apple fell to the ground.']);

    clicar('#btnEstudarCapturadas');
    expect(navegar).toHaveBeenCalledWith(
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
    tela = new TextScreen({ material });
    mountScreen(tela, raiz);

    const trecho = raiz.querySelector('.leitor__trecho').firstChild;
    const range = document.createRange();
    range.setStart(trecho, 3);
    range.setEnd(trecho, 13);
    const selecao = window.getSelection();
    selecao.removeAllRanges();
    selecao.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));

    expect(raiz.querySelector('#btnCapturarPalavra').disabled).toBe(false);
    clicar('#btnCapturarPalavra');
    expect(tela.palavrasCapturadas).toEqual(['apple fell']);
    expect(tela.contextosCapturados).toEqual(['An apple fell to the ground.']);
  });

  test('palavra capturada exibe o contexto durante o estudo', async () => {
    vi.useFakeTimers();
    settings.set('audioAutomatico', false);
    tela = new StudyScreen('palavras', {
      itens: ['apple'],
      contextos: ['An apple fell to the ground.'],
    });
    mountScreen(tela, raiz);
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);

    expect(raiz.querySelector('#flashcardContexto').textContent).toBe(
      'An apple fell to the ground.'
    );
    expect(raiz.querySelector('#flashcardContexto').hidden).toBe(false);
  });

  test('textos com HTML são exibidos como texto, nunca executados', async () => {
    vi.useFakeTimers();
    const malicioso = '<img src=x onerror="window.invadido=true">';
    tela = new StudyScreen('frases', { itens: [malicioso] });
    mountScreen(tela, raiz);
    raiz.querySelector('#cfgAudio').click();
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);
    expect(raiz.querySelector('#flashcardTexto').textContent).toBe(malicioso);
    expect(raiz.querySelector('img')).toBeNull();
    clicar('#btnEncerrar');
    clicar('#btnLista');
    expect(raiz.querySelector('#listaItens').textContent).toContain(malicioso);
    expect(raiz.querySelector('#listaItens img')).toBeNull();
    expect(window.invadido).toBeUndefined();
  });

  test('atalhos de teclado controlam o estudo', async () => {
    vi.useFakeTimers();
    tela = new StudyScreen('palavras', { itens: ['um', 'dois', 'três'] });
    mountScreen(tela, raiz);
    raiz.querySelector('#cfgAudio').click();
    raiz.querySelector('#cfgEmbaralhar').click();
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);

    const input = document.createElement('input');
    raiz.append(input);
    const itemInicial = raiz.querySelector('#flashcardTexto').textContent;
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', metaKey: true }));
    raiz
      .querySelector('#btnOuvir')
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(raiz.querySelector('#flashcardTexto').textContent).toBe(itemInicial);

    const tecla = (key) =>
      document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    tecla(' ');
    expect(raiz.querySelector('#estudoEstado').textContent).toBe('Pausado');
    tecla('ArrowRight');
    expect(raiz.querySelector('#flashcardTexto').textContent).toBe('DOIS');
    tecla('ArrowLeft');
    expect(raiz.querySelector('#flashcardTexto').textContent).toBe('UM');
    tecla('Escape');
    expect(raiz.querySelector('.resultado__titulo').textContent).toBe('Sessão encerrada');
  });

  test('escuta ativa exige ouvir, revelar e classificar antes de avançar e exporta as classificações', async () => {
    vi.useFakeTimers();
    vi.spyOn(speaker, 'falar').mockResolvedValue(true);
    tela = new StudyScreen('frases', {
      itens: ['A primeira frase.', 'A segunda frase.'],
      contextos: ['Um contexto para a primeira.', ''],
      escutaAtiva: true,
    });
    mountScreen(tela, raiz);
    tela.config.embaralhar = false;
    clicar('#btnIniciar');
    await vi.advanceTimersByTimeAsync(0);

    expect(tela.sessao.indice).toBe(0);
    expect(raiz.querySelector('#flashcardTexto').textContent).toContain('Ouça a frase');
    expect(raiz.querySelector('#btnProximo').disabled).toBe(true);
    clicar('#btnOuvir');
    await vi.advanceTimersByTimeAsync(0);
    expect(tela.sessao.indice).toBe(0);
    expect(raiz.querySelector('#btnRevelar').disabled).toBe(false);
    expect(raiz.querySelector('#flashcardTexto').textContent).not.toContain('A primeira frase');

    clicar('#btnRevelar');
    expect(raiz.querySelector('#flashcardTexto').textContent).toBe('A primeira frase.');
    clicar('[data-escuta="revisar"]');
    await vi.advanceTimersByTimeAsync(0);
    expect(raiz.querySelector('#flashcardTexto').textContent).toContain('Ouça a frase');

    clicar('#btnOuvir');
    await vi.advanceTimersByTimeAsync(0);
    clicar('#btnRevelar');
    clicar('[data-escuta="entendi"]');
    await vi.advanceTimersByTimeAsync(0);

    expect(raiz.querySelector('.resultado__titulo').textContent).toBe('Estudo concluído!');
    expect(raiz.textContent).toMatch(/Para revisar:\s*1/);
    expect(raiz.querySelector('input[name="pdfItens"][value="revisar"]').checked).toBe(true);
    expect(tela.itensMarcadosEscuta('revisar')).toEqual(['A primeira frase.']);
    expect(tela.itensMarcadosEscuta('entendi')).toEqual(['A segunda frase.']);
    raiz.querySelector('#pdfTitulo').value = '';
    clicar('#btnExportar');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledOnce());
    expect(mocks.exportPdfFromButton.mock.calls[0][1]).toMatchObject({
      titulo: 'Frases estudadas',
      itens: ['A primeira frase.'],
      contextos: ['Um contexto para a primeira.'],
    });

    raiz.querySelector('input[name="pdfItens"][value="entendi"]').click();
    clicar('#btnExportar');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledTimes(2));
    expect(mocks.exportPdfFromButton.mock.calls[1][1].itens).toEqual(['A segunda frase.']);

    raiz.querySelector('input[name="pdfItens"][value="todos"]').click();
    clicar('#btnExportar');
    await vi.waitFor(() => expect(mocks.exportPdfFromButton).toHaveBeenCalledTimes(3));
    expect(mocks.exportPdfFromButton.mock.calls[2][1].itens).toEqual([
      'A primeira frase.',
      'A segunda frase.',
    ]);

    // O EPUB usa os mesmos dados de exportação do PDF.
    clicar('#btnExportarEpub');
    await vi.waitFor(() => expect(mocks.exportEpubFromButton).toHaveBeenCalledOnce());
    const [botaoEpub, dadosEpub, opcoesEpub] = mocks.exportEpubFromButton.mock.calls[0];
    expect(botaoEpub.id).toBe('btnExportarEpub');
    expect(dadosEpub).toEqual(mocks.exportPdfFromButton.mock.calls[2][1]);
    expect(opcoesEpub.conhecidas).toBeInstanceOf(Map);

    // O kit EPUB + MP3 também recebe os mesmos dados.
    clicar('#btnKitEpub');
    expect(mocks.openEpubKit).toHaveBeenCalledOnce();
    const [dadosKit, opcoesKit] = mocks.openEpubKit.mock.calls[0];
    expect(dadosKit).toEqual(dadosEpub);
    expect(opcoesKit.conhecidas).toBeInstanceOf(Map);
    opcoesKit.aoGerarEpub(null);
    opcoesKit.aoGerarEpub({ pacote: { ...dadosKit, titulo: 'Novo título' } });
    expect(tela.titulo).toBe('Novo título');
  });
});

describe('Revisar arquivo', () => {
  test('a tela de revisão começa vazia', () => {
    tela = new ReviewScreen();
    mountScreen(tela, raiz);
    expect(raiz.textContent).toContain('PDFs com texto selecionável');
    expect(raiz.textContent).toContain(
      'PDFs digitalizados sem texto selecionável não são suportados'
    );
    expect(raiz.textContent).toContain('para estudar o conteúdo');
    expect(raiz.textContent).toContain('Nenhum arquivo aberto');
  });
});
