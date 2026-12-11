/**
 * Roteador simples baseado no hash da URL (#/palavras, #/texto...).
 *
 * Cada tela é um objeto com `montar(raiz)` e, opcionalmente, `desmontar()`
 * (para parar áudio e timers). O botão "voltar" do navegador funciona normalmente.
 *
 * Uma tela também pode ter `podeSair()`, que devolve (ou resolve) `false` para
 * impedir a saída por um link ou pelo botão "voltar" — por exemplo, quando há
 * progresso não salvo. A navegação feita pelo próprio app (`navegar`) não pergunta.
 */

export function createRouter({ raiz, rotas, aoNavegar = () => {} }) {
  let telaAtual = null;
  let rotaAtual = null;
  let rotaEmTroca = null;
  let parametrosPendentes = null;
  let ignorarProximo = false;
  let navegacaoInterna = false;
  let confirmandoSaida = false;

  function lerRota() {
    const rota = location.hash.replace(/^#\/?/, '').split('?')[0];
    // Só as rotas do próprio objeto: `#/constructor` ou `#/toString` não chamam o protótipo.
    return Object.hasOwn(rotas, rota) ? rota : '';
  }

  function trocar(rota) {
    rotaEmTroca = rota;
    telaAtual?.desmontar?.();
    const parametros = parametrosPendentes || {};
    parametrosPendentes = null;
    rotaAtual = rota;
    telaAtual = rotas[rota](parametros);
    raiz.replaceChildren();
    raiz.scrollIntoView?.({ block: 'start' });
    window.scrollTo?.({ top: 0 });
    telaAtual.montar(raiz);
    aoNavegar(rota);
    rotaEmTroca = null;
  }

  window.addEventListener('hashchange', async () => {
    if (ignorarProximo) {
      ignorarProximo = false;
      return;
    }
    // Ignora eventos repetidos para a rota já exibida ou que já está sendo aberta.
    const rota = lerRota();
    if (rota === rotaAtual || rota === rotaEmTroca) return;
    const interna = navegacaoInterna;
    navegacaoInterna = false;
    if (!interna && telaAtual?.podeSair) {
      if (confirmandoSaida) return;
      confirmandoSaida = true;
      let pode;
      try {
        pode = await telaAtual.podeSair();
      } finally {
        confirmandoSaida = false;
      }
      if (!pode) {
        // Volta o endereço para a tela atual, sem trocar de tela.
        ignorarProximo = true;
        location.hash = `#/${rotaAtual}`;
        return;
      }
    }
    const destino = lerRota();
    if (destino !== rotaAtual) trocar(destino);
  });

  return {
    iniciar() {
      return trocar(lerRota());
    },
    /** Navega para uma rota, opcionalmente passando dados para a próxima tela. */
    navegar(rota, parametros) {
      parametrosPendentes = parametros || null;
      const destino = `#/${rota}`;
      if (location.hash === destino || (rota === '' && !location.hash)) {
        trocar(rota);
      } else {
        navegacaoInterna = true;
        location.hash = destino;
      }
    },
    get rotaAtual() {
      return rotaAtual;
    },
  };
}
