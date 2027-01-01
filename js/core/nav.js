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
  MANAGE_PDF: 'gerenciar-pdf',
  MANAGE_EPUB: 'gerenciar-epub',
  /** Visualizador de um arquivo de fora do app (Prompt 5, Decisão 74f). */
  FILE: 'arquivo',
  /** Subpágina com os três modos de estudo de idiomas (E13, Decisão 74). */
  LANGUAGES: 'idiomas',
  /** Página "Apoie o projeto", aberta pela linha do rodapé (E13). */
  SUPPORT: 'apoie',
  /** Calendário de revisões dos Cadernos abertos (Prompt 4, Decisão 74b). */
  CALENDAR: 'calendario',
  /** Fila do dia dos Cadernos abertos (Prompt 4b, Decisão 107). */
  QUEUE: 'fila',
  /** Sessão de erros dos Cadernos abertos (Prompt 4b, Decisão 108). */
  ERRORS: 'erros',
  /**
   * Editor geral do conteúdo (Prompt 3, Decisão 80e): `conteudo/<tipo>`, uma rota por tipo do
   * catálogo (`contentRoute`, em `study/content-editor.js`).
   */
  CONTENT: 'conteudo',
});

/** Avisa que o título da tela atual mudou sem trocar de tela (a aba do navegador acompanha). */
export const SCREEN_TITLE_EVENT = 'screen-title-changed';

/**
 * Endereços da tela Revisar (`#/revisar?area=…`). Os de PDF e de EPUB levam à mesma área de
 * arquivos desde o Prompt 6, e os antigos continuam abrindo.
 */
export const REVIEW_AREAS = Object.freeze({
  PDF: 'pdf',
  EPUB: 'epub',
  NOTEBOOKS_PDF: 'cadernos-pdf',
  NOTEBOOKS_EPUB: 'cadernos-epub',
  /** O card "Cadernos abertos", sem formato: o Caderno criado na tela inicial (E11). */
  NOTEBOOKS: 'cadernos',
});

/**
 * Parâmetros depois do `?` no endereço da tela (`#/revisar?area=epub`). O roteador ignora
 * essa parte ao escolher a tela; as entradas do menu a usam para levar a uma área da tela.
 */
export const routeQuery = () => new URLSearchParams(location.hash.split('?')[1] || '');

let browser = () => {};

export function setNavigator(fn) {
  browser = fn;
}

/** @param {string} route @param {object} [params] dados entregues à próxima tela */
export function navigate(route, params) {
  browser(route, params);
}
