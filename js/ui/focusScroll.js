/**
 * Rolagem do foco pelo Tab (Prompt 4e): o Firefox não rola até um controle que já está em parte
 * visível, mesmo sob a barra de baixo do celular ou na borda de um diálogo. A folga vem do
 * `scroll-padding` do CSS.
 */

/** Só o Tab conta: clique, digitação e foco movido pelo app não mexem na rolagem. */
export function initFocusScroll() {
  let tabbing = false;
  document.addEventListener('keydown', (event) => (tabbing = event.key === 'Tab'), true);
  document.addEventListener('keyup', () => (tabbing = false), true);
  document.addEventListener('focusin', ({ target }) => {
    // Numa área de texto, o navegador rola até o cursor.
    if (tabbing && !target.matches('textarea')) target.scrollIntoView({ block: 'nearest' });
  });
}

/**
 * Faz uma mudança na página sem tirar do lugar o controle em foco: um aviso que entra acima dele
 * o empurraria para baixo da barra do celular. A rolagem automática do navegador não basta: o
 * Safari não tem, e os outros só às vezes compensam.
 * @param {() => void} change
 */
export function keepFocusInPlace(change) {
  const { activeElement } = document;
  const before = activeElement?.getBoundingClientRect().top;
  change();
  if (!activeElement?.isConnected) return;
  const moved = activeElement.getBoundingClientRect().top - before;
  if (moved) window.scrollBy({ top: moved, behavior: 'instant' });
}
