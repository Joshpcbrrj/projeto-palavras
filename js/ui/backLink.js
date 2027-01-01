/**
 * Volta do Calendário de revisões, da Fila do dia, do Gerenciar Caderno e das telas de estudo à tela que
 * os abriu (Prompt 6): o link do topo leva à origem, e o foco volta ao botão usado, também pelo "voltar"
 * do navegador. A origem fica só na memória da visita. Pelo endereço direto, a volta é para o início ou,
 * em Textos, Frases e Palavras, para Idiomas.
 */

import { html } from '../core/dom.js';
import { REVIEW_AREAS, ROUTES, navigate } from '../core/nav.js';
import { translate } from '../services/i18n.js';

/** O card "Cadernos abertos", como origem. */
export const NOTEBOOKS_ORIGIN = `${ROUTES.REVISAR}?area=${REVIEW_AREAS.NOTEBOOKS}`;

const LABELS = Object.freeze({
  [ROUTES.MENU]: 'Voltar ao início',
  [NOTEBOOKS_ORIGIN]: 'Voltar aos Cadernos abertos',
  [ROUTES.CALENDAR]: 'Calendário de revisões',
  [ROUTES.QUEUE]: 'Voltar à Fila do dia',
  [ROUTES.REVISAR]: 'Voltar aos arquivos abertos',
  [ROUTES.LANGUAGES]: 'Voltar a Idiomas',
});

/** As telas de estudo, que moram em Idiomas. */
const STUDY = new Set([ROUTES.WORDS, ROUTES.SENTENCES, ROUTES.TEXT]);

/** Telas entre as quais a origem continua valendo: uma revisão aberta pela fila volta para ela. */
const KEEPS_ORIGIN = new Set([
  ROUTES.CALENDAR,
  ROUTES.QUEUE,
  ROUTES.ERRORS,
  ...STUDY,
  ROUTES.MANAGE_PDF,
  ROUTES.MANAGE_EPUB,
]);

const origins = new Map();
let lastRoute = ROUTES.MENU;

/**
 * Acha um botão pelos dados dele. Compara os valores, e não um seletor: o identificador de um conteúdo
 * vem do arquivo e pode ter qualquer caractere.
 * @param {Record<string, string>} data os valores esperados em `dataset`
 * @returns {(root: HTMLElement) => HTMLButtonElement | undefined}
 */
export const buttonWith = (data) => (root) =>
  [...root.querySelectorAll('button')].find((button) =>
    Object.entries(data).every(([key, value]) => button.dataset[key] === String(value))
  );

/** Dá o foco a quem abriu a tela, abrindo a parte recolhida em que ele está. */
function focusOpener(root, focus) {
  const opener = typeof focus === 'function' ? focus(root) : root.querySelector(focus);
  const panel = opener?.closest('details:not([open])');
  if (panel) panel.open = true;
  opener?.focus();
}

/**
 * Abre uma dessas telas, guardando de onde a pessoa veio.
 * @param {string} route o endereço dela (`ROUTES`)
 * @param {{from: string, focus: string | ((root: HTMLElement) => HTMLElement | undefined), params?: object}} options `from`, uma chave de `LABELS`;
 *   `focus`, o seletor de quem recebe o foco na volta, ou uma função que o acha (`buttonWith`)
 */
export function openFrom(route, { from, focus, params }) {
  origins.set(route, { from, focus });
  navigate(route, params);
}

/** De onde a tela foi aberta, ou `undefined` pelo endereço direto e por um link comum. */
export const backOrigin = (route) => origins.get(route)?.from;

/** Esquece a origem da tela atual: a tela de destino cuida do próprio foco. */
export const forgetOrigin = () => origins.delete(lastRoute);

/** O link de volta de uma tela, para a origem dela, para Idiomas ou para o início. */
export function backLinkHtml(route, language) {
  const from = backOrigin(route) ?? (STUDY.has(route) ? ROUTES.LANGUAGES : ROUTES.MENU);
  return html`<p class="back-link">
    <a href="#/${from}"><span aria-hidden="true">←</span> ${translate(LABELS[from], language)}</a>
  </p>`;
}

/** Depois de abrir uma tela: na volta à origem, devolve o foco a quem abriu a tela anterior. */
export function finishBack(route, root) {
  const origin = origins.get(lastRoute);
  if (origin && origin.from.split('?')[0] === route) {
    origins.delete(lastRoute);
    focusOpener(root, origin.focus);
  } else if (route === ROUTES.LANGUAGES && STUDY.has(lastRoute)) {
    root.querySelector(`a[href="#/${lastRoute}"]`)?.focus();
  }
  // Um estudo aberto depois por um link comum não herda a origem do anterior.
  if (STUDY.has(lastRoute) && route !== lastRoute) origins.delete(lastRoute);
  if (!KEEPS_ORIGIN.has(route)) origins.clear();
  lastRoute = route;
}
