/**
 * Ponto de entrada do aplicativo.
 */

import { APP, TIPOS } from './config.js';
import { definirNavegador, ROTAS } from './core/nav.js';
import { criarRouter } from './core/router.js';
import { speaker, vozes } from './audio/index.js';
import { MenuScreen } from './screens/MenuScreen.js';
import { StudyScreen } from './screens/StudyScreen.js';
import { TextScreen } from './screens/TextScreen.js';
import { ReviewScreen } from './screens/ReviewScreen.js';
import { iniciarTema } from './ui/theme.js';
import { toast } from './ui/toast.js';
import { limparPersistenciaLegada } from './services/storage.js';
import { iniciarIdiomaInterface, traduzir } from './services/i18n.js';

function iniciar() {
  limparPersistenciaLegada();
  iniciarTema();
  iniciarIdiomaInterface();
  const versao = document.getElementById('versaoApp');
  if (versao) versao.textContent = `v${APP.versao}`;

  const raiz = document.getElementById('app');
  let rotaAtual = '';
  const atualizarTitulo = (rota) => {
    const nome = rota ? tituloDaRota(rota) : APP.nome;
    document.title = rota ? `${traduzir(nome)} · ${APP.nome}` : APP.nome;
  };
  document.addEventListener('idioma-interface-alterado', () => atualizarTitulo(rotaAtual));
  const router = criarRouter({
    raiz,
    rotas: {
      [ROTAS.MENU]: () => new MenuScreen(),
      [ROTAS.PALAVRAS]: (p) => new StudyScreen(TIPOS.PALAVRAS, p),
      [ROTAS.FRASES]: (p) => new StudyScreen(TIPOS.FRASES, p),
      [ROTAS.TEXTO]: (p) => new TextScreen(p),
      [ROTAS.REVISAR]: () => new ReviewScreen(),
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
  definirNavegador(router.navegar);

  // iOS/Safari só libera a voz após um gesto do usuário.
  const desbloquear = () => speaker.desbloquear();
  document.addEventListener('pointerdown', desbloquear, { once: true });
  document.addEventListener('keydown', desbloquear, { once: true });
  vozes.carregar();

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
      toast.sucesso(traduzir('Endereço copiado.'));
    } catch {
      toast.erro(traduzir('Não foi possível copiar. Selecione o endereço e copie manualmente.'));
    }
  });
}

function tituloDaRota(rota) {
  return {
    [ROTAS.PALAVRAS]: 'Estudar palavras',
    [ROTAS.FRASES]: 'Estudar frases',
    [ROTAS.TEXTO]: 'Ler e ouvir',
    [ROTAS.REVISAR]: 'Abrir arquivos',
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
