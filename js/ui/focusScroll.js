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
