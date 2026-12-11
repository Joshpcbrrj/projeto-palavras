/**
 * Roteador simples baseado no hash da URL (#/palavras, #/texto...).
 *
 * Cada tela é um objeto com `montar(raiz)` e, opcionalmente, `desmontar()`
 * (para parar áudio e timers). O botão "voltar" do navegador funciona normalmente.
 *
 * Uma tela também pode ter `canLeave()`, que devolve (ou resolve) `false` para
 * impedir a saída por um link ou pelo botão "voltar" — por exemplo, quando há
 * progresso não salvo. A navegação feita pelo próprio app (`navegar`) não pergunta.
 */

export function createRouter({ root, routes, onNavigate = () => {} }) {
  let currentScreen = null;
  let currentRoute = null;
  let routeChanging = null;
  let pendingParams = null;
  let ignoreNext = false;
  let internalNavigation = false;
  let confirmingLeave = false;

  function readRoute() {
    const route = location.hash.replace(/^#\/?/, '').split('?')[0];
    // Só as rotas do próprio objeto: `#/constructor` ou `#/toString` não chamam o protótipo.
    return Object.hasOwn(routes, route) ? route : '';
  }

  function change(route) {
    routeChanging = route;
    currentScreen?.unmount?.();
    const params = pendingParams || {};
    pendingParams = null;
    currentRoute = route;
    currentScreen = routes[route](params);
    root.replaceChildren();
    root.scrollIntoView?.({ block: 'start' });
    window.scrollTo?.({ top: 0 });
    currentScreen.build(root);
    onNavigate(route);
    routeChanging = null;
  }

  window.addEventListener('hashchange', async () => {
    if (ignoreNext) {
      ignoreNext = false;
      return;
    }
    // Ignora eventos repetidos para a rota já exibida ou que já está sendo aberta.
    const route = readRoute();
    if (route === currentRoute || route === routeChanging) return;
    const internal = internalNavigation;
    internalNavigation = false;
    if (!internal && currentScreen?.canLeave) {
      if (confirmingLeave) return;
      confirmingLeave = true;
      let can;
      try {
        can = await currentScreen.canLeave();
      } finally {
        confirmingLeave = false;
      }
      if (!can) {
        // Volta o endereço para a tela atual, sem trocar de tela.
        ignoreNext = true;
        location.hash = `#/${currentRoute}`;
        return;
      }
    }
    const target = readRoute();
    if (target !== currentRoute) change(target);
  });

  return {
    iniciar() {
      return change(readRoute());
    },
    /** Navega para uma rota, opcionalmente passando dados para a próxima tela. */
    navigate(route, params) {
      pendingParams = params || null;
      const target = `#/${route}`;
      if (location.hash === target || (route === '' && !location.hash)) {
        change(route);
      } else {
        internalNavigation = true;
        location.hash = target;
      }
    },
    get currentRoute() {
      return currentRoute;
    },
  };
}
