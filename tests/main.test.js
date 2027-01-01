import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { SCREEN_TITLE_EVENT } from '../js/core/nav.js';

const mocks = vi.hoisted(() => {
  const state = {
    routerOptions: null,
    hasNotebookInUse: vi.fn(() => false),
    router: { navigate: vi.fn(), iniciar: vi.fn() },
    speaker: { unlock: vi.fn() },
    voices: { carregar: vi.fn() },
    toast: { info: vi.fn(), sucesso: vi.fn(), erro: vi.fn() },
    createRouter: vi.fn(),
    setNavigator: vi.fn(),
    clearLegacyStorage: vi.fn(),
    initTheme: vi.fn(),
    initUiLanguage: vi.fn(),
    translate: vi.fn((text) => text),
    MenuScreen: vi.fn(function () {}),
    StudyScreen: vi.fn(function () {}),
    TextScreen: vi.fn(function () {}),
    ReviewScreen: vi.fn(function () {}),
    ManagePdfScreen: vi.fn(function () {}),
    ManageEpubScreen: vi.fn(function () {}),
    LanguagesScreen: vi.fn(function () {}),
    CalendarScreen: vi.fn(function () {}),
    FileViewerScreen: vi.fn(function () {}),
    DailyQueueScreen: vi.fn(function () {}),
    ErrorSessionScreen: vi.fn(function () {}),
    SupportScreen: vi.fn(function () {}),
    ContentEditorScreen: vi.fn(function () {}),
  };
  state.createRouter.mockImplementation((options) => {
    state.routerOptions = options;
    return state.router;
  });
  return state;
});

vi.mock('../js/config.js', () => ({
  APP: { nome: 'Aprendendo Palavras', versao: 'test-version' },
  TYPES: { WORDS: 'palavras', SENTENCES: 'frases' },
}));
vi.mock('../js/core/nav.js', async (original) => ({
  ...(await original()),
  setNavigator: mocks.setNavigator,
}));
vi.mock('../js/ui/openNotebooks.js', () => ({ hasNotebookInUse: mocks.hasNotebookInUse }));
vi.mock('../js/core/router.js', () => ({ createRouter: mocks.createRouter }));
vi.mock('../js/audio/index.js', () => ({
  speaker: mocks.speaker,
  voices: mocks.voices,
}));
vi.mock('../js/screens/MenuScreen.js', () => ({ MenuScreen: mocks.MenuScreen }));
vi.mock('../js/screens/StudyScreen.js', () => ({ StudyScreen: mocks.StudyScreen }));
vi.mock('../js/screens/TextScreen.js', () => ({ TextScreen: mocks.TextScreen }));
vi.mock('../js/screens/ReviewScreen.js', () => ({ ReviewScreen: mocks.ReviewScreen }));
vi.mock('../js/screens/ManagePdfScreen.js', () => ({ ManagePdfScreen: mocks.ManagePdfScreen }));
vi.mock('../js/screens/ManageEpubScreen.js', () => ({ ManageEpubScreen: mocks.ManageEpubScreen }));
vi.mock('../js/screens/LanguagesScreen.js', () => ({ LanguagesScreen: mocks.LanguagesScreen }));
vi.mock('../js/screens/CalendarScreen.js', () => ({ CalendarScreen: mocks.CalendarScreen }));
vi.mock('../js/screens/FileViewerScreen.js', () => ({ FileViewerScreen: mocks.FileViewerScreen }));
vi.mock('../js/screens/DailyQueueScreen.js', () => ({ DailyQueueScreen: mocks.DailyQueueScreen }));
vi.mock('../js/screens/ErrorSessionScreen.js', () => ({
  ErrorSessionScreen: mocks.ErrorSessionScreen,
}));
vi.mock('../js/screens/SupportScreen.js', () => ({ SupportScreen: mocks.SupportScreen }));
vi.mock('../js/screens/ContentEditorScreen.js', () => ({
  ContentEditorScreen: mocks.ContentEditorScreen,
}));
vi.mock('../js/study/content-editor.js', () => ({
  contentRoutes: () => ['conteudo/diario', 'conteudo/livre', 'conteudo/palavras'],
}));
vi.mock('../js/ui/theme.js', () => ({ initTheme: mocks.initTheme }));
vi.mock('../js/ui/toast.js', () => ({ toast: mocks.toast }));
vi.mock('../js/services/storage.js', () => ({
  clearLegacyStorage: mocks.clearLegacyStorage,
}));
vi.mock('../js/services/i18n.js', () => ({
  initUiLanguage: mocks.initUiLanguage,
  translate: mocks.translate,
}));

async function startApp() {
  vi.resetModules();
  await import('../js/main.js');
}

let previousServiceWorker;

beforeEach(() => {
  for (const fn of [
    mocks.router.navigate,
    mocks.router.iniciar,
    mocks.speaker.unlock,
    mocks.voices.carregar,
    mocks.toast.info,
    mocks.toast.sucesso,
    mocks.toast.erro,
    mocks.createRouter,
    mocks.setNavigator,
    mocks.clearLegacyStorage,
    mocks.initTheme,
    mocks.initUiLanguage,
    mocks.translate,
    mocks.MenuScreen,
    mocks.StudyScreen,
    mocks.TextScreen,
    mocks.ReviewScreen,
    mocks.ManagePdfScreen,
    mocks.ManageEpubScreen,
    mocks.LanguagesScreen,
    mocks.CalendarScreen,
    mocks.DailyQueueScreen,
    mocks.ErrorSessionScreen,
    mocks.SupportScreen,
    mocks.ContentEditorScreen,
  ]) {
    fn.mockClear();
  }
  mocks.routerOptions = null;
  mocks.createRouter.mockImplementation((options) => {
    mocks.routerOptions = options;
    return mocks.router;
  });
  previousServiceWorker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
  document.body.innerHTML = `
    <span id="appVersion"></span>
    <main id="app"></main>
    <nav class="nav-mobile">
      <a data-route="texto"></a>
      <a data-route="revisar"></a>
    </nav>
  `;
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  if (previousServiceWorker) {
    Object.defineProperty(navigator, 'serviceWorker', previousServiceWorker);
  } else {
    delete navigator.serviceWorker;
  }
  window.history.replaceState(null, '', '/');
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('inicialização do aplicativo', () => {
  test('configura telas, navegação, versão e desbloqueia a fala por interação', async () => {
    await startApp();

    expect(mocks.clearLegacyStorage).toHaveBeenCalledOnce();
    expect(mocks.initTheme).toHaveBeenCalledOnce();
    expect(mocks.initUiLanguage).toHaveBeenCalledOnce();
    expect(document.getElementById('appVersion').textContent).toBe('vtest-version');
    expect(document.documentElement.dataset.appReady).toBe('1');
    expect(mocks.voices.carregar).toHaveBeenCalledOnce();
    expect(mocks.router.iniciar).toHaveBeenCalledOnce();
    expect(mocks.setNavigator).toHaveBeenCalledWith(mocks.router.navigate);

    const params = { material: { id: 'm1' } };
    const routes = mocks.routerOptions.routes;
    expect(routes['']()).toBeInstanceOf(mocks.MenuScreen);
    routes.palavras(params);
    expect(mocks.StudyScreen).toHaveBeenCalledWith('palavras', params);
    routes.frases(params);
    expect(mocks.StudyScreen).toHaveBeenLastCalledWith('frases', params);
    routes.texto(params);
    expect(mocks.TextScreen).toHaveBeenCalledWith(params);
    expect(routes.revisar(params)).toBeInstanceOf(mocks.ReviewScreen);
    expect(mocks.ReviewScreen).toHaveBeenCalledWith(params);
    expect(routes.idiomas()).toBeInstanceOf(mocks.LanguagesScreen);
    expect(routes.apoie()).toBeInstanceOf(mocks.SupportScreen);
    routes.calendario(params);
    expect(mocks.CalendarScreen).toHaveBeenCalledWith(params);
    routes.fila(params);
    expect(mocks.DailyQueueScreen).toHaveBeenCalledWith(params);
    routes.arquivo(params);
    expect(mocks.FileViewerScreen).toHaveBeenCalledWith(params);
    routes.erros(params);
    expect(mocks.ErrorSessionScreen).toHaveBeenCalledWith(params);
    routes['gerenciar-pdf'](params);
    expect(mocks.ManagePdfScreen).toHaveBeenCalledWith(params);
    routes['gerenciar-epub'](params);
    expect(mocks.ManageEpubScreen).toHaveBeenCalledWith(params);
    // Uma rota do editor geral por tipo do catálogo (D15).
    expect(routes['conteudo/diario'](params)).toBeInstanceOf(mocks.ContentEditorScreen);
    expect(mocks.ContentEditorScreen).toHaveBeenCalledWith('diario', params);
    routes['conteudo/livre'](params);
    expect(mocks.ContentEditorScreen).toHaveBeenLastCalledWith('livre', params);
    // E as de Idiomas, que só abrem com um arquivo (1b, D8).
    routes['conteudo/palavras'](params);
    expect(mocks.ContentEditorScreen).toHaveBeenLastCalledWith('palavras', params);

    mocks.routerOptions.onNavigate('texto');
    expect(document.title).toBe('Ler e ouvir · Aprendendo Palavras');
    expect(document.querySelector('[data-route="texto"]').getAttribute('aria-current')).toBe(
      'page'
    );
    mocks.routerOptions.onNavigate('revisar');
    expect(document.title).toBe('Abrir arquivo · Aprendendo Palavras');
    // Um Caderno aberto ou fechado na própria tela troca o título da aba.
    mocks.hasNotebookInUse.mockReturnValue(true);
    document.dispatchEvent(new Event(SCREEN_TITLE_EVENT));
    expect(document.title).toBe('Cadernos abertos · Aprendendo Palavras');
    mocks.hasNotebookInUse.mockReturnValue(false);
    document.dispatchEvent(new Event(SCREEN_TITLE_EVENT));
    expect(document.title).toBe('Abrir arquivo · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('gerenciar-pdf');
    expect(document.title).toBe('Gerenciar Caderno (PDF) · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('gerenciar-epub');
    expect(document.title).toBe('Gerenciar Caderno (EPUB) · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('idiomas');
    expect(document.title).toBe('Idiomas · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('apoie');
    expect(document.title).toBe('Apoie o projeto · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('calendario');
    expect(document.title).toBe('Calendário de revisões · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('fila');
    expect(document.title).toBe('Fila do dia · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('erros');
    expect(document.title).toBe('Sessão de erros · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('conteudo/diario');
    expect(document.title).toBe('Novo conteúdo · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('conteudo/diario', { edicao: {} });
    expect(document.title).toBe('Editar conteúdo · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('conteudo/diario', { conteudo: {} });
    expect(document.title).toBe('Conteúdo salvo · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('');
    expect(document.title).toBe('Aprendendo Palavras');
    expect(document.querySelector('[aria-current="page"]')).toBeNull();

    document.dispatchEvent(new Event('pointerdown'));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(mocks.speaker.unlock).toHaveBeenCalledTimes(2);
  });

  test('registra atualização do service worker e avisa quando há nova versão', async () => {
    window.history.replaceState(null, '', '/?sw');
    const listeners = {};
    const installingListeners = {};
    const installing = {
      state: 'installed',
      addEventListener: vi.fn((name, callback) => {
        installingListeners[name] = callback;
      }),
    };
    const registration = {
      installing,
      addEventListener: vi.fn((name, callback) => {
        listeners[name] = callback;
      }),
    };
    const serviceWorker = {
      controller: {},
      register: vi.fn().mockResolvedValue(registration),
    };
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: serviceWorker,
    });

    await startApp();
    await vi.waitFor(() => expect(serviceWorker.register).toHaveBeenCalledWith('./sw.js'));
    listeners.updatefound();
    installingListeners.statechange();
    expect(mocks.toast.info).toHaveBeenCalledWith(
      'Nova versão disponível. Recarregue a página para atualizar.'
    );
  });

  test('não registra service worker localmente sem a opção explícita', async () => {
    const serviceWorker = { register: vi.fn() };
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: serviceWorker,
    });

    await startApp();
    expect(serviceWorker.register).not.toHaveBeenCalled();
  });

  test('avisa explicitamente quando o registro do service worker falha', async () => {
    window.history.replaceState(null, '', '/?sw');
    const error = new Error('sem conexão');
    const serviceWorker = { register: vi.fn().mockRejectedValue(error) };
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: serviceWorker,
    });
    const notice = vi.spyOn(console, 'warn').mockImplementation(() => {});

    await startApp();
    await vi.waitFor(() =>
      expect(notice).toHaveBeenCalledWith('Service worker não registrado:', error)
    );
  });
});
