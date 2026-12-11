/**
 * Monta uma tela e a registra para ser desmontada no fim do teste (`tests/setup.js`). Uma
 * tela esquecida montada continuaria ouvindo eventos globais, como `idioma-interface-alterado`.
 */
const montadas = new Set();

export function mountScreen(tela, raiz) {
  const desmontar = tela.desmontar?.bind(tela);
  tela.desmontar = () => {
    if (!montadas.delete(tela)) return;
    desmontar?.();
  };
  montadas.add(tela);
  tela.montar(raiz);
  return tela;
}

/** Desmonta as telas que o teste deixou montadas. */
export function unmountScreens() {
  for (const tela of [...montadas]) tela.desmontar();
}
