/**
 * Volta do Calendário de revisões, da Fila do dia e do Gerenciar Caderno à tela que os abriu (Prompt
 * 6): o link do topo leva à origem, e o foco volta ao botão usado, também pelo "voltar" do navegador. A
 * origem fica só na memória da visita. Pelo endereço direto, a volta é para o início.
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
});

/** Telas entre as quais a origem continua valendo: uma revisão aberta pela fila volta para ela. */
const KEEPS_ORIGIN = new Set([
  ROUTES.CALENDAR,
  ROUTES.QUEUE,
  ROUTES.ERRORS,
  ROUTES.WORDS,
  ROUTES.SENTENCES,
  ROUTES.TEXT,
  ROUTES.MANAGE_PDF,
  ROUTES.MANAGE_EPUB,
]);

const origins = new Map();
let lastRoute = ROUTES.MENU;

/**
 * Abre uma dessas telas, guardando de onde a pessoa veio.
 * @param {string} route o endereço dela (`ROUTES`)
 * @param {{from: string, focus: string, params?: object}} options `from`, uma chave de `LABELS`;
 *   `focus`, o seletor de quem recebe o foco na volta
 */
export function openFrom(route, { from, focus, params }) {
  origins.set(route, { from, focus });
  navigate(route, params);
}

/** O link de volta de uma tela, para a origem dela ou para o início. */
export function backLinkHtml(route, language) {
  const from = origins.get(route)?.from ?? ROUTES.MENU;
  return html`<p class="back-link">
    <a href="#/${from}"><span aria-hidden="true">←</span> ${translate(LABELS[from], language)}</a>
  </p>`;
}

/** Depois de abrir uma tela: na volta à origem, devolve o foco a quem abriu a tela anterior. */
export function finishBack(route, root) {
  const origin = origins.get(lastRoute);
  if (origin && origin.from.split('?')[0] === route) {
    origins.delete(lastRoute);
    root.querySelector(origin.focus)?.focus();
  }
  if (!KEEPS_ORIGIN.has(route)) origins.clear();
  lastRoute = route;
}
