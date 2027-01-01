/**
 * Ponto de entrada do aplicativo.
 */

import { APP, TYPES } from './config.js';
import { ROUTES, SCREEN_TITLE_EVENT, setNavigator } from './core/nav.js';
import { createRouter } from './core/router.js';
import { speaker, voices } from './audio/index.js';
import { MenuScreen } from './screens/MenuScreen.js';
import { StudyScreen } from './screens/StudyScreen.js';
import { TextScreen } from './screens/TextScreen.js';
import { ReviewScreen } from './screens/ReviewScreen.js';
import { MANAGE_VIEWS, ManageNotebookScreen } from './screens/ManageNotebookScreen.js';
import { LanguagesScreen } from './screens/LanguagesScreen.js';
import { SupportScreen } from './screens/SupportScreen.js';
import { CalendarScreen } from './screens/CalendarScreen.js';
import { DailyQueueScreen } from './screens/DailyQueueScreen.js';
import { ErrorSessionScreen } from './screens/ErrorSessionScreen.js';
import { FileViewerScreen } from './screens/FileViewerScreen.js';
import { ContentEditorScreen } from './screens/ContentEditorScreen.js';
import { contentRoutes } from './study/content-editor.js';
import { finishReturn, withDraft } from './ui/fileViewerLink.js';
import { finishBack } from './ui/backLink.js';
import { initFocusScroll } from './ui/focusScroll.js';
import { hasNotebookInUse } from './ui/openNotebooks.js';
import { initTheme } from './ui/theme.js';
import { toast } from './ui/toast.js';
import { clearLegacyStorage } from './services/storage.js';
import { initUiLanguage, translate } from './services/i18n.js';

function start() {
  clearLegacyStorage();
  initTheme();
  initFocusScroll();
  initUiLanguage({ onFailure: (message) => toast.erro(message) });
  const version = document.getElementById('appVersion');
  if (version) version.textContent = `v${APP.versao}`;

  const root = document.getElementById('app');
  let shown = { route: ROUTES.MENU };
  const updateTitle = () => {
    const titleKey = shown.route && routeTitle(shown.route, shown.params);
    document.title = titleKey ? `${translate(titleKey)} · ${APP.nome}` : APP.nome;
  };
  document.addEventListener('idioma-interface-alterado', updateTitle);
  // O título da tela Revisar acompanha os Cadernos abertos e fechados nela.
  document.addEventListener(SCREEN_TITLE_EVENT, updateTitle);
  const router = createRouter({
    root,
    routes: {
      [ROUTES.MENU]: () => new MenuScreen(),
      [ROUTES.WORDS]: (p) => new StudyScreen(TYPES.WORDS, withDraft(ROUTES.WORDS, p)),
      [ROUTES.SENTENCES]: (p) => new StudyScreen(TYPES.SENTENCES, withDraft(ROUTES.SENTENCES, p)),
      [ROUTES.TEXT]: (p) => new TextScreen(withDraft(ROUTES.TEXT, p)),
      [ROUTES.REVISAR]: (p) => new ReviewScreen(p),
      [ROUTES.FILE]: (p) => new FileViewerScreen(p),
      [ROUTES.MANAGE_PDF]: (p) => new ManageNotebookScreen({ ...p, view: MANAGE_VIEWS.PDF }),
      [ROUTES.MANAGE_EPUB]: (p) => new ManageNotebookScreen({ ...p, view: MANAGE_VIEWS.EPUB }),
      [ROUTES.LANGUAGES]: () => new LanguagesScreen(),
      [ROUTES.SUPPORT]: () => new SupportScreen(),
      [ROUTES.CALENDAR]: (p) => new CalendarScreen(p),
      [ROUTES.QUEUE]: (p) => new DailyQueueScreen(p),
      [ROUTES.ERRORS]: (p) => new ErrorSessionScreen(p),
      // Uma rota por tipo do editor geral (D15), gerada do catálogo, e as de Idiomas (1b).
      ...Object.fromEntries(
        contentRoutes().map((route) => [
          route,
          (p) => new ContentEditorScreen(route.split('/')[1], p),
        ])
      ),
    },
    onNavigate: (route, params) => {
      finishReturn(route, root);
      finishBack(route, root);
      shown = { route, params };
      updateTitle();
      document.querySelectorAll('.nav-mobile [data-route]').forEach((link) => {
        const active = link.dataset.route === route;
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    },
  });
  setNavigator(router.navigate);

  // iOS/Safari só libera a voz após um gesto do usuário.
  const unlock = () => speaker.unlock();
  document.addEventListener('pointerdown', unlock, { once: true });
  document.addEventListener('keydown', unlock, { once: true });
  voices.carregar();

  router.iniciar();
  // Avisa o script do index.html que o app abriu (senão ele oferece "Atualizar o app").
  document.documentElement.dataset.appReady = '1';
  registerServiceWorker();
}

function routeTitle(route, params = {}) {
  if (route.startsWith(`${ROUTES.CONTENT}/`)) {
    if (params.edicao) return 'Editar conteúdo';
    return params.conteudo ? 'Conteúdo salvo' : 'Novo conteúdo';
  }
  return {
    [ROUTES.WORDS]: 'Estudar palavras',
    [ROUTES.SENTENCES]: 'Estudar frases',
    [ROUTES.TEXT]: 'Ler e ouvir',
    [ROUTES.REVISAR]: hasNotebookInUse() ? 'Cadernos abertos' : 'Abrir arquivo',
    [ROUTES.FILE]: 'Ver arquivo',
    [ROUTES.MANAGE_PDF]: 'Gerenciar Caderno',
    [ROUTES.MANAGE_EPUB]: 'Gerenciar Caderno',
    [ROUTES.LANGUAGES]: 'Idiomas',
    [ROUTES.SUPPORT]: 'Apoie o projeto',
    [ROUTES.CALENDAR]: 'Calendário de revisões',
    [ROUTES.QUEUE]: 'Fila do dia',
    [ROUTES.ERRORS]: 'Sessão de erros',
  }[route];
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  if (['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('sw'))
    return;
  navigator.serviceWorker
    .register('./sw.js')
    .then((registration) => {
      registration.addEventListener('updatefound', () => {
        const newOne = registration.installing;
        newOne?.addEventListener('statechange', () => {
          if (newOne.state === 'installed' && navigator.serviceWorker.controller) {
            toast.info('Nova versão disponível. Recarregue a página para atualizar.');
          }
        });
      });
    })
    .catch((error) => console.warn('Service worker não registrado:', error));
}

start();
