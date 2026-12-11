/**
 * Ponto de entrada do aplicativo.
 */

import { APP, TYPES } from './config.js';
import { setNavigator, ROUTES } from './core/nav.js';
import { createRouter } from './core/router.js';
import { speaker, voices } from './audio/index.js';
import { MenuScreen } from './screens/MenuScreen.js';
import { StudyScreen } from './screens/StudyScreen.js';
import { TextScreen } from './screens/TextScreen.js';
import { ReviewScreen } from './screens/ReviewScreen.js';
import { initTheme } from './ui/theme.js';
import { toast } from './ui/toast.js';
import { clearLegacyStorage } from './services/storage.js';
import { initUiLanguage, translate } from './services/i18n.js';

function iniciar() {
  clearLegacyStorage();
  initTheme();
  initUiLanguage();
  const versao = document.getElementById('versaoApp');
  if (versao) versao.textContent = `v${APP.versao}`;

  const raiz = document.getElementById('app');
  let rotaAtual = '';
  const atualizarTitulo = (rota) => {
    const nome = rota ? tituloDaRota(rota) : APP.nome;
    document.title = rota ? `${translate(nome)} · ${APP.nome}` : APP.nome;
  };
  document.addEventListener('idioma-interface-alterado', () => atualizarTitulo(rotaAtual));
  const router = createRouter({
    raiz,
    rotas: {
      [ROUTES.MENU]: () => new MenuScreen(),
      [ROUTES.PALAVRAS]: (p) => new StudyScreen(TYPES.PALAVRAS, p),
      [ROUTES.FRASES]: (p) => new StudyScreen(TYPES.FRASES, p),
      [ROUTES.TEXTO]: (p) => new TextScreen(p),
      [ROUTES.REVISAR]: () => new ReviewScreen(),
    },
    aoNavegar: (rota) => {
      rotaAtual = rota;
      atualizarTitulo(rota);
      document.querySelectorAll('.nav-mobile [data-rota]').forEach((link) => {
        const ativa = link.dataset.rota === rota;
        if (ativa) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
    },
  });
  setNavigator(router.navegar);

  // iOS/Safari só libera a voz após um gesto do usuário.
  const desbloquear = () => speaker.desbloquear();
  document.addEventListener('pointerdown', desbloquear, { once: true });
  document.addEventListener('keydown', desbloquear, { once: true });
  voices.carregar();

  ligarApoio();
  router.iniciar();
  // Avisa o script do index.html que o app abriu (senão ele oferece "Atualizar o app").
  document.documentElement.dataset.appPronto = '1';
  registrarServiceWorker();
}

/** Bloco "Apoie o projeto": copia o endereço de Bitcoin para a área de transferência. */
function ligarApoio() {
  const botao = document.getElementById('btnCopiarBitcoin');
  botao?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(botao.dataset.endereco);
      toast.sucesso(translate('Endereço copiado.'));
    } catch {
      toast.erro(translate('Não foi possível copiar. Selecione o endereço e copie manualmente.'));
    }
  });
}

function tituloDaRota(rota) {
  return {
    [ROUTES.PALAVRAS]: 'Estudar palavras',
    [ROUTES.FRASES]: 'Estudar frases',
    [ROUTES.TEXTO]: 'Ler e ouvir',
    [ROUTES.REVISAR]: 'Abrir arquivos',
  }[rota];
}

function registrarServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  if (['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('sw'))
    return;
  navigator.serviceWorker
    .register('./sw.js')
    .then((registro) => {
      registro.addEventListener('updatefound', () => {
        const novo = registro.installing;
        novo?.addEventListener('statechange', () => {
          if (novo.state === 'installed' && navigator.serviceWorker.controller) {
            toast.info('Nova versão disponível. Recarregue a página para atualizar.');
          }
        });
      });
    })
    .catch((erro) => console.warn('Service worker não registrado:', erro));
}

iniciar();
