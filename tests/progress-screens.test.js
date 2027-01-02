import { mountScreen } from './helpers/screens.js';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ downloadFile: vi.fn(), confirmLeave: vi.fn() }));
vi.mock('../js/core/dom.js', async (importOriginal) => ({
  ...(await importOriginal()),
  downloadFile: mocks.downloadFile,
}));
vi.mock('../js/ui/dialog.js', async (importOriginal) => ({
  ...(await importOriginal()),
  confirmLeaveUnsaved: mocks.confirmLeave,
}));

const { TYPES } = await import('../js/config.js');
const { setNavigator } = await import('../js/core/nav.js');
const { createRouter } = await import('../js/core/router.js');
const { MenuScreen } = await import('../js/screens/MenuScreen.js');
const { openProgress } = await import('../js/ui/homeActions.js');
const { StudyScreen } = await import('../js/screens/StudyScreen.js');
const { TextScreen } = await import('../js/screens/TextScreen.js');
const { settings } = await import('../js/services/settings.js');
const { PROGRESS_MESSAGES, createProgress, parseProgress, serializeProgress } =
  await import('../js/study/progress.js');
const { toast } = await import('../js/ui/toast.js');

const sentencesData = {
  tipo: TYPES.SENTENCES,
  titulo: 'Viagem',
  idioma: 'en-US',
  itens: ['Good morning.', 'Where is the station?', 'Thank you.'],
  preferenciasEstudo: { modo: 'flashcards', audioAutomatico: false, pauseBetweenItemsSeconds: 1 },
};
const textData = {
  tipo: TYPES.TEXT,
  titulo: 'Notícia',
  idioma: 'en-US',
  texto: 'The train left early. Everyone was surprised. Nobody complained.',
};

let root;
let navigations;

beforeEach(() => {
  localStorage.clear();
  settings._reset();
  document.body.innerHTML = '<main id="app"></main>';
  root = document.getElementById('app');
  navigations = [];
  setNavigator((route, params) => navigations.push({ rota: route, params }));
  mocks.downloadFile.mockReset();
  mocks.confirmLeave.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  location.hash = '';
});

async function downloadedFile() {
  expect(mocks.downloadFile).toHaveBeenCalledTimes(1);
  const [blob, name] = mocks.downloadFile.mock.calls[0];
  return { nome: name, progresso: parseProgress(await blob.text()) };
}

function chooseFile(content) {
  const input = root.querySelector('#progressFile');
  Object.defineProperty(input, 'files', {
    configurable: true,
    value: [new File([content], 'progresso.json', { type: 'application/json' })],
  });
  input.dispatchEvent(new Event('change'));
}

describe('abrir progresso na tela inicial', () => {
  test('o botão abre o seletor de arquivo', () => {
    mountScreen(new MenuScreen(), root);
    const click = vi.spyOn(root.querySelector('#progressFile'), 'click');
    root.querySelector('#btnOpenProgress').click();
    expect(click).toHaveBeenCalled();
  });

  test('um progresso válido abre a tela do material com o estado salvo', async () => {
    const progress = createProgress({
      data: sentencesData,
      sessao: { itens: sentencesData.itens, indiceAtual: 1, vistos: [0, 1] },
    });
    mountScreen(new MenuScreen(), root);
    chooseFile(serializeProgress(progress));
    await vi.waitFor(() => expect(navigations).toHaveLength(1));
    expect(navigations[0].rota).toBe('frases');
    expect(navigations[0].params.itens).toEqual(sentencesData.itens);
    expect(navigations[0].params.resumeState).toEqual(progress.sessao);
  });

  test('um arquivo inválido é recusado sem trocar de tela', async () => {
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    mountScreen(new MenuScreen(), root);
    chooseFile('{ quebrado');
    await vi.waitFor(() => expect(error).toHaveBeenCalledWith(PROGRESS_MESSAGES.json));
    expect(navigations).toHaveLength(0);
  });

  test('falha de leitura sem mensagem: aviso genérico', async () => {
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    mountScreen(new MenuScreen(), root);
    const input = root.querySelector('#progressFile');
    const file = { name: 'p.json', size: 10, text: () => Promise.reject(new Error('')) };
    Object.defineProperty(input, 'files', { configurable: true, value: [file] });
    input.dispatchEvent(new Event('change'));
    await vi.waitFor(() =>
      expect(error).toHaveBeenCalledWith('Não foi possível abrir o Marcador.')
    );
  });

  test('sem arquivo escolhido, nada acontece', () => {
    mountScreen(new MenuScreen(), root);
    const input = root.querySelector('#progressFile');
    Object.defineProperty(input, 'files', { configurable: true, value: [] });
    input.dispatchEvent(new Event('change'));
    expect(navigations).toHaveLength(0);
  });

  test('progresso de texto e de palavras abrem as rotas certas', () => {
    const text = createProgress({ data: textData, sessao: { trechoAtual: 1 } });
    openProgress(text);
    const words = createProgress({ data: { ...sentencesData, tipo: TYPES.WORDS } });
    openProgress(words);
    expect(navigations.map((n) => n.rota)).toEqual(['texto', 'palavras']);
    expect(navigations[0].params.resumeState).toEqual({ trechoAtual: 1 });
    expect(navigations[0].params).not.toHaveProperty('unsaved');
  });

  test('o texto que ainda não está em nenhum arquivo avisa a tela de Textos', () => {
    openProgress({ ...createProgress({ data: textData }), unsaved: true });
    expect(navigations[0].params.unsaved).toBe(true);
  });
});

describe('progresso nas telas de estudo', () => {
  test('frases: continua do item salvo e salva o estado de volta', async () => {
    vi.useFakeTimers();
    const saved = createProgress({
      data: sentencesData,
      sessao: {
        itens: ['Thank you.', 'Good morning.', 'Where is the station?'],
        indiceAtual: 1,
        vistos: [0],
        segundosAtivos: 30,
        concluida: false,
      },
    });
    const screen = new StudyScreen(TYPES.SENTENCES, {
      itens: saved.material.itens,
      material: saved.material,
      resumeState: saved.sessao,
    });
    mountScreen(screen, root);
    const resume = root.querySelector('#btnResume');
    expect(resume.textContent.replace(/\s+/g, ' ').trim()).toBe(
      '▶ Continuar de onde parou (2 de 3)'
    );
    resume.click();
    await vi.advanceTimersByTimeAsync(0);
    expect(root.querySelector('#flashcardText').textContent).toBe('Good morning.');
    expect(root.querySelector('#studyCounter').textContent).toBe('Frase 2 de 3');
    expect(screen.canLeave()).toBe(mocks.confirmLeave.mock.results[0]?.value);
    expect(mocks.confirmLeave).toHaveBeenCalledTimes(1);

    root.querySelector('#btnEnd').click();
    root.querySelector('#btnSaveProgress').click();
    const { nome: name, progresso: progress } = await downloadedFile();
    expect(name).toMatch(/^marcador_viagem_\d{4}-\d{2}-\d{2}_\d{2}h\d{2}\.json$/);
    expect(progress.material.itens).toEqual(sentencesData.itens);
    expect(progress.sessao).toMatchObject({
      itens: ['Thank you.', 'Good morning.', 'Where is the station?'],
      indiceAtual: 1,
      vistos: [0, 1],
      concluida: false,
    });
    expect(progress.sessao.segundosAtivos).toBeGreaterThanOrEqual(30);
    expect(screen.pendingChanges).toBe(false);
    expect(screen.canLeave()).toBe(true);
    screen.unmount();
  });

  test('frases com escuta ativa salvam as marcações', async () => {
    vi.useFakeTimers();
    const saved = createProgress({
      data: { ...sentencesData, preferenciasEstudo: { modo: 'escuta-ativa' } },
      sessao: {
        itens: sentencesData.itens,
        indiceAtual: 1,
        vistos: [0, 1],
        marcacoesEscuta: [{ indice: 0, marcacao: 'revisar' }],
      },
    });
    const screen = new StudyScreen(TYPES.SENTENCES, {
      itens: saved.material.itens,
      material: saved.material,
      resumeState: saved.sessao,
    });
    mountScreen(screen, root);
    root.querySelector('#btnResume').click();
    await vi.advanceTimersByTimeAsync(0);
    root.querySelector('#btnEnd').click();
    root.querySelector('#btnSaveProgress').click();
    const { progresso: progress } = await downloadedFile();
    expect(progress.sessao.marcacoesEscuta).toEqual([{ indice: 0, marcacao: 'revisar' }]);
    screen.unmount();
  });

  test('sessão concluída não oferece continuar', () => {
    const saved = createProgress({
      data: sentencesData,
      sessao: { itens: sentencesData.itens, indiceAtual: 2, concluida: true },
    });
    const screen = new StudyScreen(TYPES.SENTENCES, {
      itens: saved.material.itens,
      material: saved.material,
      resumeState: saved.sessao,
    });
    mountScreen(screen, root);
    expect(root.querySelector('#btnResume')).toBeNull();
    screen.unmount();
  });

  test('texto: volta ao trecho salvo, recupera as palavras capturadas e salva de novo', async () => {
    const saved = createProgress({
      data: textData,
      sessao: {
        trechoAtual: 2,
        palavrasCapturadas: [{ palavra: 'surprised', contexto: 'Everyone was surprised.' }],
      },
    });
    const screen = new TextScreen({ material: saved.material, resumeState: saved.sessao });
    mountScreen(screen, root);
    expect(root.querySelector('#readerPosition').textContent).toBe('Frase 3 de 3');
    expect(root.querySelector('#btnStudyCaptured').textContent).toContain('(1)');

    root.querySelector('#btnSaveProgress').click();
    const { progresso: progress } = await downloadedFile();
    expect(progress.material.texto).toBe(textData.texto);
    expect(progress.sessao).toEqual(saved.sessao);
    expect(screen.canLeave()).toBe(true);
    screen.unmount();
  });

  test('texto: no editor, salva sem o trecho atual e com a palavra sem contexto', async () => {
    const saved = createProgress({ data: textData });
    const screen = new TextScreen({ material: saved.material });
    mountScreen(screen, root);
    screen.changeMode('editar');
    screen.palavrasCapturadas = ['surprised'];
    screen.capturedContexts = [];
    root.querySelector('#btnSaveProgress').click();
    const { progresso: progress } = await downloadedFile();
    expect(progress.sessao.trechoAtual).toBeUndefined();
    expect(progress.sessao.palavrasCapturadas).toEqual([{ palavra: 'surprised', contexto: '' }]);
    expect(screen.canLeave()).toBe(true);
    screen.setPendingChanges(true);
    expect(screen.canLeave()).toBe(mocks.confirmLeave.mock.results.at(-1)?.value);
    screen.unmount();
  });

  test('texto vazio não salva progresso', () => {
    const notice = vi.spyOn(toast, 'aviso').mockImplementation(() => {});
    const screen = new TextScreen();
    mountScreen(screen, root);
    root.querySelector('#btnSaveProgress').click();
    expect(notice).toHaveBeenCalled();
    expect(mocks.downloadFile).not.toHaveBeenCalled();
    screen.unmount();
  });

  test('falha ao salvar mantém a sessão e avisa', () => {
    const error = vi.spyOn(toast, 'erro').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.downloadFile.mockImplementation(() => {
      throw new Error('sem espaço');
    });
    const saved = createProgress({ data: textData });
    const screen = new TextScreen({ material: saved.material });
    mountScreen(screen, root);
    screen.setPendingChanges(true);
    root.querySelector('#btnSaveProgress').click();
    expect(error).toHaveBeenCalledWith(expect.stringContaining('sem espaço'));
    expect(screen.pendingChanges).toBe(true);
    screen.unmount();
  });
});

describe('aviso ao sair com progresso não salvo', () => {
  let listeners;
  beforeEach(() => {
    listeners = vi.spyOn(window, 'addEventListener');
  });
  afterEach(() => {
    for (const [type, listener] of listeners.mock.calls) {
      if (type === 'hashchange') window.removeEventListener(type, listener);
    }
  });

  function buildRouter(screen) {
    const built = [];
    const router = createRouter({
      root,
      routes: {
        '': () => {
          built.push('menu');
          return { build() {} };
        },
        texto: () => screen,
      },
    });
    return { router, built };
  }

  const hashChange = (hash) => {
    location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  };

  test.each([true, false])('cancelar preserva a próxima saída (avançou: %s)', async (forward) => {
    const answer = Promise.withResolvers();
    const screen = { build() {}, canLeave: vi.fn(() => true).mockReturnValueOnce(answer.promise) };
    location.hash = '#/texto';
    const { router, built } = buildRouter(screen);
    router.iniciar();
    hashChange('#/');
    if (forward) hashChange('#/texto');
    answer.resolve(false);
    await Promise.resolve();
    expect(location.hash).toBe('#/texto');
    expect(built).toEqual([]);
    hashChange('#/');
    await Promise.resolve();
    expect(screen.canLeave).toHaveBeenCalledTimes(2);
    expect(built).toEqual(['menu']);
  });

  test('recusar a saída mantém a tela e volta o endereço', async () => {
    const screen = { build: vi.fn(), unmount: vi.fn(), canLeave: vi.fn(async () => false) };
    location.hash = '#/texto';
    const { router, built } = buildRouter(screen);
    router.iniciar();
    hashChange('#/');
    await vi.waitFor(() => expect(screen.canLeave).toHaveBeenCalled());
    await Promise.resolve();
    expect(screen.unmount).not.toHaveBeenCalled();
    expect(built).toEqual([]);
    expect(location.hash).toBe('#/texto');
  });

  test('uma confirmação basta e aceitar depois de Avançar mantém a tela atual', async () => {
    const answer = Promise.withResolvers();
    const screen = { build() {}, unmount: vi.fn(), canLeave: vi.fn(() => answer.promise) };
    location.hash = '#/texto';
    const { router, built } = buildRouter(screen);
    router.iniciar();
    hashChange('#/');
    hashChange('#/?area=cadernos');
    hashChange('#/texto');
    answer.resolve(true);
    await Promise.resolve();
    expect(screen.canLeave).toHaveBeenCalledOnce();
    expect(screen.unmount).not.toHaveBeenCalled();
    expect(built).toEqual([]);
  });

  test('aceitar a saída troca de tela', async () => {
    const screen = { build: vi.fn(), unmount: vi.fn(), canLeave: vi.fn(() => true) };
    location.hash = '#/texto';
    const { router, built } = buildRouter(screen);
    router.iniciar();
    hashChange('#/');
    await vi.waitFor(() => expect(built).toEqual(['menu']));
    expect(screen.unmount).toHaveBeenCalled();
  });

  test('a navegação feita pelo próprio app não pergunta', async () => {
    const screen = { build: vi.fn(), unmount: vi.fn(), canLeave: vi.fn(() => false) };
    location.hash = '#/texto';
    const { router, built } = buildRouter(screen);
    router.iniciar();
    router.navigate('');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await vi.waitFor(() => expect(built).toEqual(['menu']));
    expect(screen.canLeave).not.toHaveBeenCalled();
  });
});
