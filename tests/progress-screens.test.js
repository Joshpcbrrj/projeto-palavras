import { montarTela } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ baixarArquivo: vi.fn(), confirmarSaida: vi.fn() }));
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  baixarArquivo: mocks.baixarArquivo,
}));
vi.mock('../js/ui/dialog.js', async (importOriginal) => ({
  ...(await importOriginal()),
  confirmarSaidaSemSalvar: mocks.confirmarSaida,
}));

const { TIPOS } = await import('../js/config.js');
const { definirNavegador } = await import('../js/core/nav.js');
const { criarRouter } = await import('../js/core/router.js');
const { MenuScreen, abrirProgresso } = await import('../js/screens/MenuScreen.js');
const { StudyScreen } = await import('../js/screens/StudyScreen.js');
const { TextScreen } = await import('../js/screens/TextScreen.js');
const { settings } = await import('../js/services/settings.js');
const { MENSAGENS_PROGRESSO, criarProgresso, lerProgresso, serializarProgresso } =
  await import('../js/study/progress.js');
const { toast } = await import('../js/ui/toast.js');

const dadosFrases = {
  tipo: TIPOS.FRASES,
  titulo: 'Viagem',
  idioma: 'en-US',
  itens: ['Good morning.', 'Where is the station?', 'Thank you.'],
  preferenciasEstudo: { modo: 'flashcards', audioAutomatico: false, pausaEntreItensSegundos: 1 },
};
const dadosTexto = {
  tipo: TIPOS.TEXTO,
  titulo: 'Notícia',
  idioma: 'en-US',
  texto: 'The train left early. Everyone was surprised. Nobody complained.',
};

let raiz;
let navegacoes;

beforeEach(() => {
  localStorage.clear();
  settings._resetar();
  document.body.innerHTML = '<main id="app"></main>';
  raiz = document.getElementById('app');
  navegacoes = [];
  definirNavegador((rota, parametros) => navegacoes.push({ rota, parametros }));
  mocks.baixarArquivo.mockReset();
  mocks.confirmarSaida.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  location.hash = '';
});

async function arquivoBaixado() {
  expect(mocks.baixarArquivo).toHaveBeenCalledTimes(1);
  const [blob, nome] = mocks.baixarArquivo.mock.calls[0];
  return { nome, progresso: lerProgresso(await blob.text()) };
}

function escolherArquivo(conteudo) {
  const entrada = raiz.querySelector('#arquivoProgresso');
  Object.defineProperty(entrada, 'files', {
    configurable: true,
    value: [new File([conteudo], 'progresso.json', { type: 'application/json' })],
  });
  entrada.dispatchEvent(new Event('change'));
}

describe('abrir progresso na tela inicial', () => {
  test('o botão abre o seletor de arquivo', () => {
    montarTela(new MenuScreen(), raiz);
    const clique = vi.spyOn(raiz.querySelector('#arquivoProgresso'), 'click');
    raiz.querySelector('#btnAbrirProgresso').click();
    expect(clique).toHaveBeenCalled();
  });

  test('um progresso válido abre a tela do material com o estado salvo', async () => {
    const progresso = criarProgresso({
      dados: dadosFrases,
      sessao: { itens: dadosFrases.itens, indiceAtual: 1, vistos: [0, 1] },
    });
    montarTela(new MenuScreen(), raiz);
    escolherArquivo(serializarProgresso(progresso));
    await vi.waitFor(() => expect(navegacoes).toHaveLength(1));
    expect(navegacoes[0].rota).toBe('frases');
    expect(navegacoes[0].parametros.itens).toEqual(dadosFrases.itens);
    expect(navegacoes[0].parametros.retomada).toEqual(progresso.sessao);
  });

  test('um arquivo inválido é recusado sem trocar de tela', async () => {
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    montarTela(new MenuScreen(), raiz);
    escolherArquivo('{ quebrado');
    await vi.waitFor(() => expect(erro).toHaveBeenCalledWith(MENSAGENS_PROGRESSO.json));
    expect(navegacoes).toHaveLength(0);
  });

  test('falha de leitura sem mensagem: aviso genérico', async () => {
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    montarTela(new MenuScreen(), raiz);
    const entrada = raiz.querySelector('#arquivoProgresso');
    const arquivo = { name: 'p.json', size: 10, text: () => Promise.reject(new Error('')) };
    Object.defineProperty(entrada, 'files', { configurable: true, value: [arquivo] });
    entrada.dispatchEvent(new Event('change'));
    await vi.waitFor(() =>
      expect(erro).toHaveBeenCalledWith('Não foi possível abrir o progresso.')
    );
  });

  test('sem arquivo escolhido, nada acontece', () => {
    montarTela(new MenuScreen(), raiz);
    const entrada = raiz.querySelector('#arquivoProgresso');
    Object.defineProperty(entrada, 'files', { configurable: true, value: [] });
    entrada.dispatchEvent(new Event('change'));
    expect(navegacoes).toHaveLength(0);
  });

  test('progresso de texto e de palavras abrem as rotas certas', () => {
    const texto = criarProgresso({ dados: dadosTexto, sessao: { trechoAtual: 1 } });
    abrirProgresso(texto);
    const palavras = criarProgresso({ dados: { ...dadosFrases, tipo: TIPOS.PALAVRAS } });
    abrirProgresso(palavras);
    expect(navegacoes.map((n) => n.rota)).toEqual(['texto', 'palavras']);
    expect(navegacoes[0].parametros.retomada).toEqual({ trechoAtual: 1 });
  });
});

describe('progresso nas telas de estudo', () => {
  test('frases: continua do item salvo e salva o estado de volta', async () => {
    vi.useFakeTimers();
    const salvo = criarProgresso({
      dados: dadosFrases,
      sessao: {
        itens: ['Thank you.', 'Good morning.', 'Where is the station?'],
        indiceAtual: 1,
        vistos: [0],
        segundosAtivos: 30,
        concluida: false,
      },
    });
    const tela = new StudyScreen(TIPOS.FRASES, {
      itens: salvo.material.itens,
      material: salvo.material,
      retomada: salvo.sessao,
    });
    montarTela(tela, raiz);
    const retomar = raiz.querySelector('#btnRetomar');
    expect(retomar.textContent.replace(/\s+/g, ' ').trim()).toBe(
      '▶ Continuar de onde parou (2 de 3)'
    );
    retomar.click();
    await vi.advanceTimersByTimeAsync(0);
    expect(raiz.querySelector('#flashcardTexto').textContent).toBe('Good morning.');
    expect(raiz.querySelector('#estudoContador').textContent).toBe('Frase 2 de 3');
    expect(tela.podeSair()).toBe(mocks.confirmarSaida.mock.results[0]?.value);
    expect(mocks.confirmarSaida).toHaveBeenCalledTimes(1);

    raiz.querySelector('#btnEncerrar').click();
    raiz.querySelector('#btnSalvarProgresso').click();
    const { nome, progresso } = await arquivoBaixado();
    expect(nome).toMatch(/^progresso_viagem_\d{4}-\d{2}-\d{2}_\d{2}h\d{2}\.json$/);
    expect(progresso.material.itens).toEqual(dadosFrases.itens);
    expect(progresso.sessao).toMatchObject({
      itens: ['Thank you.', 'Good morning.', 'Where is the station?'],
      indiceAtual: 1,
      vistos: [0, 1],
      concluida: false,
    });
    expect(progresso.sessao.segundosAtivos).toBeGreaterThanOrEqual(30);
    expect(tela.alteracoesPendentes).toBe(false);
    expect(tela.podeSair()).toBe(true);
    tela.desmontar();
  });

  test('frases com escuta ativa salvam as marcações', async () => {
    vi.useFakeTimers();
    const salvo = criarProgresso({
      dados: { ...dadosFrases, preferenciasEstudo: { modo: 'escuta-ativa' } },
      sessao: {
        itens: dadosFrases.itens,
        indiceAtual: 1,
        vistos: [0, 1],
        marcacoesEscuta: [{ indice: 0, marcacao: 'revisar' }],
      },
    });
    const tela = new StudyScreen(TIPOS.FRASES, {
      itens: salvo.material.itens,
      material: salvo.material,
      retomada: salvo.sessao,
    });
    montarTela(tela, raiz);
    raiz.querySelector('#btnRetomar').click();
    await vi.advanceTimersByTimeAsync(0);
    raiz.querySelector('#btnEncerrar').click();
    raiz.querySelector('#btnSalvarProgresso').click();
    const { progresso } = await arquivoBaixado();
    expect(progresso.sessao.marcacoesEscuta).toEqual([{ indice: 0, marcacao: 'revisar' }]);
    tela.desmontar();
  });

  test('sessão concluída não oferece continuar', () => {
    const salvo = criarProgresso({
      dados: dadosFrases,
      sessao: { itens: dadosFrases.itens, indiceAtual: 2, concluida: true },
    });
    const tela = new StudyScreen(TIPOS.FRASES, {
      itens: salvo.material.itens,
      material: salvo.material,
      retomada: salvo.sessao,
    });
    montarTela(tela, raiz);
    expect(raiz.querySelector('#btnRetomar')).toBeNull();
    tela.desmontar();
  });

  test('texto: volta ao trecho salvo, recupera as palavras capturadas e salva de novo', async () => {
    const salvo = criarProgresso({
      dados: dadosTexto,
      sessao: {
        trechoAtual: 2,
        palavrasCapturadas: [{ palavra: 'surprised', contexto: 'Everyone was surprised.' }],
      },
    });
    const tela = new TextScreen({ material: salvo.material, retomada: salvo.sessao });
    montarTela(tela, raiz);
    expect(raiz.querySelector('#leitorPosicao').textContent).toBe('Frase 3 de 3');
    expect(raiz.querySelector('#btnEstudarCapturadas').textContent).toContain('(1)');

    raiz.querySelector('#btnSalvarProgresso').click();
    const { progresso } = await arquivoBaixado();
    expect(progresso.material.texto).toBe(dadosTexto.texto);
    expect(progresso.sessao).toEqual(salvo.sessao);
    expect(tela.podeSair()).toBe(true);
    tela.desmontar();
  });

  test('texto: no editor, salva sem o trecho atual e com a palavra sem contexto', async () => {
    const salvo = criarProgresso({ dados: dadosTexto });
    const tela = new TextScreen({ material: salvo.material });
    montarTela(tela, raiz);
    tela.trocarModo('editar');
    tela.palavrasCapturadas = ['surprised'];
    tela.contextosCapturados = [];
    raiz.querySelector('#btnSalvarProgresso').click();
    const { progresso } = await arquivoBaixado();
    expect(progresso.sessao.trechoAtual).toBeUndefined();
    expect(progresso.sessao.palavrasCapturadas).toEqual([{ palavra: 'surprised', contexto: '' }]);
    expect(tela.podeSair()).toBe(true);
    tela.definirAlteracoesPendentes(true);
    expect(tela.podeSair()).toBe(mocks.confirmarSaida.mock.results.at(-1)?.value);
    tela.desmontar();
  });

  test('texto vazio não salva progresso', () => {
    const aviso = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const tela = new TextScreen();
    montarTela(tela, raiz);
    raiz.querySelector('#btnSalvarProgresso').click();
    expect(aviso).toHaveBeenCalled();
    expect(mocks.baixarArquivo).not.toHaveBeenCalled();
    tela.desmontar();
  });

  test('falha ao salvar mantém a sessão e avisa', () => {
    const erro = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.baixarArquivo.mockImplementation(() => {
      throw new Error('sem espaço');
    });
    const salvo = criarProgresso({ dados: dadosTexto });
    const tela = new TextScreen({ material: salvo.material });
    montarTela(tela, raiz);
    tela.definirAlteracoesPendentes(true);
    raiz.querySelector('#btnSalvarProgresso').click();
    expect(erro).toHaveBeenCalledWith(expect.stringContaining('sem espaço'));
    expect(tela.alteracoesPendentes).toBe(true);
    tela.desmontar();
  });
});

describe('aviso ao sair com progresso não salvo', () => {
  function montarRouter(tela) {
    const montadas = [];
    const router = criarRouter({
      raiz,
      rotas: {
        '': () => {
          montadas.push('menu');
          return { montar() {} };
        },
        texto: () => tela,
      },
    });
    return { router, montadas };
  }

  const trocaDeHash = (hash) => {
    location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };

  test('recusar a saída mantém a tela e volta o endereço', async () => {
    const tela = { montar: vi.fn(), desmontar: vi.fn(), podeSair: vi.fn(async () => false) };
    location.hash = '#/texto';
    const { router, montadas } = montarRouter(tela);
    router.iniciar();
    trocaDeHash('#/');
    await vi.waitFor(() => expect(tela.podeSair).toHaveBeenCalled());
    await Promise.resolve();
    expect(tela.desmontar).not.toHaveBeenCalled();
    expect(montadas).toEqual([]);
    expect(location.hash).toBe('#/texto');
  });

  test('aceitar a saída troca de tela', async () => {
    const tela = { montar: vi.fn(), desmontar: vi.fn(), podeSair: vi.fn(() => true) };
    location.hash = '#/texto';
    const { router, montadas } = montarRouter(tela);
    router.iniciar();
    trocaDeHash('#/');
    await vi.waitFor(() => expect(montadas).toEqual(['menu']));
    expect(tela.desmontar).toHaveBeenCalled();
  });

  test('a navegação feita pelo próprio app não pergunta', async () => {
    const tela = { montar: vi.fn(), desmontar: vi.fn(), podeSair: vi.fn(() => false) };
    location.hash = '#/texto';
    const { router, montadas } = montarRouter(tela);
    router.iniciar();
    router.navegar('');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await vi.waitFor(() => expect(montadas).toEqual(['menu']));
    expect(tela.podeSair).not.toHaveBeenCalled();
  });
});
