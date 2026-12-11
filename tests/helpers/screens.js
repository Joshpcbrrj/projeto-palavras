/**
 * Monta uma tela e a registra para ser desmontada no fim do teste (`tests/setup.js`). Uma
 * tela esquecida montada continuaria ouvindo eventos globais, como `idioma-interface-alterado`.
 */
const built = new Set();

export function mountScreen(screen, root) {
  const unmount = screen.unmount?.bind(screen);
  screen.unmount = () => {
    if (!built.delete(screen)) return;
    unmount?.();
  };
  built.add(screen);
  screen.build(root);
  return screen;
}

/** Desmonta as telas que o teste deixou montadas. */
export function unmountScreens() {
  for (const screen of [...built]) screen.unmount();
}
