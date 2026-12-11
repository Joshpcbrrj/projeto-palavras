/**
 * Ponto único de navegação entre telas (preenchido em main.js).
 * Evita dependências circulares entre as telas e o roteador.
 */

export const ROUTES = Object.freeze({
  MENU: '',
  WORDS: 'palavras',
  SENTENCES: 'frases',
  TEXT: 'texto',
  REVISAR: 'revisar',
});

let browser = () => {};

export function setNavigator(fn) {
  browser = fn;
}

/** @param {string} rota @param {object} [parametros] dados entregues à próxima tela */
export function navigate(route, params) {
  browser(route, params);
}
