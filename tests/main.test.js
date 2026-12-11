import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => {
  const state = {
    routerOptions: null,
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
vi.mock('../js/core/nav.js', () => ({
  ROUTES: {
    MENU: '',
    WORDS: 'palavras',
    SENTENCES: 'frases',
    TEXT: 'texto',
    REVISAR: 'revisar',
    MANAGE_PDF: 'gerenciar-pdf',
    MANAGE_EPUB: 'gerenciar-epub',
  },
  setNavigator: mocks.setNavigator,
}));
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
    expect(routes.revisar()).toBeInstanceOf(mocks.ReviewScreen);
    routes['gerenciar-pdf'](params);
    expect(mocks.ManagePdfScreen).toHaveBeenCalledWith(params);
    routes['gerenciar-epub'](params);
    expect(mocks.ManageEpubScreen).toHaveBeenCalledWith(params);

    mocks.routerOptions.onNavigate('texto');
    expect(document.title).toBe('Ler e ouvir · Aprendendo Palavras');
    expect(document.querySelector('[data-route="texto"]').getAttribute('aria-current')).toBe(
      'page'
    );
    mocks.routerOptions.onNavigate('revisar');
    expect(document.title).toBe('Abrir arquivos · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('gerenciar-pdf');
    expect(document.title).toBe('Gerenciar Caderno (PDF) · Aprendendo Palavras');
    mocks.routerOptions.onNavigate('gerenciar-epub');
    expect(document.title).toBe('Gerenciar Caderno (EPUB) · Aprendendo Palavras');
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

describe('apoio ao projeto', () => {
  function prepareButton() {
    document.body.insertAdjacentHTML(
      'beforeend',
      '<button id="btnCopyBitcoin" data-address="bc1qendereco-de-teste">Copiar endereço</button>'
    );
  }

  function setClipboard(value) {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: value });
  }

  afterEach(() => {
    delete navigator.clipboard;
  });

  test('copia o endereço de Bitcoin e confirma para quem doa', async () => {
    prepareButton();
    const writeText = vi.fn().mockResolvedValue();
    setClipboard({ writeText });

    await startApp();
    document.getElementById('btnCopyBitcoin').click();

    await vi.waitFor(() => expect(mocks.toast.sucesso).toHaveBeenCalledWith('Endereço copiado.'));
    expect(writeText).toHaveBeenCalledWith('bc1qendereco-de-teste');
  });

  test('explica como copiar à mão quando o navegador bloqueia a área de transferência', async () => {
    prepareButton();
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error('negado')) });

    await startApp();
    document.getElementById('btnCopyBitcoin').click();

    await vi.waitFor(() => expect(mocks.toast.erro).toHaveBeenCalledOnce());
    expect(mocks.toast.erro.mock.calls[0][0]).toContain('copie manualmente');
  });
});
