/**
 * Ponto único de navegação entre telas (preenchido em main.js).
 * Evita dependências circulares entre as telas e o roteador.
 */

export const ROUTES = Object.freeze({
  MENU: '',
  PALAVRAS: 'palavras',
  FRASES: 'frases',
  TEXTO: 'texto',
  REVISAR: 'revisar',
});

let navegador = () => {};

export function setNavigator(fn) {
  navegador = fn;
}

/** @param {string} rota @param {object} [parametros] dados entregues à próxima tela */
export function navigate(rota, parametros) {
  navegador(rota, parametros);
}
